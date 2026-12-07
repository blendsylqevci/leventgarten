import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { BlobNotFoundError, del, get, head, put } from '@vercel/blob'
import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'
import { getStorageFilePath } from '@payloadcms/plugin-cloud-storage/utilities'
import { getRangeRequestInfo } from 'payload/internal'

const maximumBytes = 8 * 1024 * 1024
const allowedCollections = new Set(['media', 'project-videos'])

function safePath(value: string): boolean {
  return Boolean(value && !/[\\%?#:]/.test(value) && !Array.from(value).some(char => char.charCodeAt(0) < 32)
    && value.split('/').every(part => part !== '' && part !== '.' && part !== '..'))
}

function checkedKey(key: string, prefix: string): string {
  if (!safePath(key) || !safePath(prefix) || !key.startsWith(`${prefix}/`)) {
    throw new Error('Ungültiger Speicherpfad für Projektmedien.')
  }
  return key
}

function emptyError(status: number, originalHeaders?: Headers): Response {
  const headers = new Headers(originalHeaders)
  for (const name of ['Content-Length', 'Content-Range', 'Content-Type', 'ETag', 'Last-Modified']) headers.delete(name)
  return new Response(null, { status, headers })
}

/** The Blob origin stays private. Payload authorizes every download before this adapter runs. */
export const privateBlobAdapter = (credentials: { token?: string; storeId?: string } = {}): Adapter => ({ collection, prefix = collection.slug }) => {
  if (!allowedCollections.has(collection.slug) || !safePath(prefix)) throw new Error('Privater Medienspeicher ist nur für Projektmedien vorgesehen.')
  return {
    name: 'levent-private-vercel-blob',
    handleUpload: async ({ file, storageFilePath }) => {
      const key = checkedKey(storageFilePath, prefix)
      const bytes = file.tempFilePath ? (await stat(file.tempFilePath)).size : file.buffer.length
      // Payload can leave filesize unset after processing non-image buffers. The actual
      // buffer (or temp file) is authoritative, including after image transformations.
      if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > maximumBytes) {
        throw new Error('Projektmedien dürfen höchstens 8 MB groß sein.')
      }
      await put(key, file.tempFilePath ? createReadStream(file.tempFilePath) : file.buffer, {
        ...credentials, access: 'private', addRandomSuffix: false, allowOverwrite: false,
        contentType: file.mimeType, cacheControlMaxAge: 60,
      })
    },
    handleDelete: async ({ storageFilePath }) => {
      await del(checkedKey(storageFilePath, prefix), credentials)
    },
    staticHandler: async (req, { doc, headers: incomingHeaders, params }) => {
      const headers = new Headers(incomingHeaders)
      headers.set('Cache-Control', 'private, no-store')
      headers.set('X-Content-Type-Options', 'nosniff')
      headers.set('X-Robots-Tag', 'noindex, nofollow')
      if (!['GET', 'HEAD'].includes(req.method || 'GET')) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
      if (!safePath(params.filename) || params.filename.includes('/') || params.clientUploadContext) return emptyError(404, headers)
      try {
        // Public image collections can skip Payload's initial document lookup. Resolve it with
        // access control here too; never serve a guessed orphan path from the private store.
        let authorizedDoc = doc
        if (!authorizedDoc) {
          const sizes = typeof collection.upload === 'object' ? collection.upload.imageSizes || [] : []
          const result = await req.payload.find({
            collection: collection.slug as 'media' | 'project-videos', depth: 0, limit: 1,
            overrideAccess: false, req, draft: false,
            where: { or: [
              { filename: { equals: params.filename } },
              ...sizes.map(size => ({ [`sizes.${size.name}.filename`]: { equals: params.filename } })),
            ] },
          })
          authorizedDoc = result.docs[0]
        }
        if (!authorizedDoc) return emptyError(404, headers)
        const key = checkedKey(await getStorageFilePath({
          collection, collectionPrefix: prefix, doc: authorizedDoc, filename: params.filename, req,
        }), prefix)
        const metadata = await head(key, { ...credentials, abortSignal: req.signal })
        if (!Number.isSafeInteger(metadata.size) || metadata.size <= 0 || metadata.size > maximumBytes) return emptyError(404, headers)
        headers.set('Content-Type', metadata.contentType)
        headers.set('ETag', metadata.etag)
        headers.set('Last-Modified', metadata.uploadedAt.toUTCString())
        const etags = req.headers.get('if-none-match')?.split(',').map(value => value.trim().replace(/^W\//, ''))
        if (etags?.some(value => value === '*' || value === metadata.etag.replace(/^W\//, ''))) {
          return new Response(null, { status: 304, headers })
        }
        const ifRange = req.headers.get('if-range')
        const dateMatches = ifRange && !ifRange.startsWith('W/') && Number.isFinite(Date.parse(ifRange))
          && Math.floor(metadata.uploadedAt.getTime() / 1000) <= Math.floor(Date.parse(ifRange) / 1000)
        const rangeHeader = !ifRange || ifRange === metadata.etag || dateMatches ? req.headers.get('range') : null
        const range = getRangeRequestInfo({ fileSize: metadata.size, rangeHeader })
        for (const [key, value] of Object.entries(range.headers)) headers.set(key, value)
        if (range.type === 'invalid' || req.method === 'HEAD') return new Response(null, { status: range.status, headers })
        const source = await get(key, {
          ...credentials, access: 'private', abortSignal: req.signal,
          headers: range.type === 'partial' ? { Range: `bytes=${range.rangeStart}-${range.rangeEnd}` } : undefined,
        })
        if (!source) return emptyError(404, headers)
        if (source.statusCode !== 200) return emptyError(502, headers)
        // SDK get normalizes a successful 206 to statusCode=200; validate the raw headers.
        if (source.blob.size !== Number(range.headers['Content-Length'])
          || (range.type === 'partial' && source.headers.get('content-range') !== headers.get('Content-Range'))) {
          await source.stream.cancel()
          return emptyError(502, headers)
        }
        return new Response(source.stream, { status: range.status, headers })
      } catch (error) {
        if (error instanceof BlobNotFoundError || (error && typeof error === 'object' && 'status' in error && [401, 403, 404].includes(Number(error.status)))) return emptyError(404, headers)
        req.payload.logger.error({ msg: 'Privates Projektmedium konnte nicht geladen werden.', collection: collection.slug })
        return emptyError(502, headers)
      }
    },
  }
}
