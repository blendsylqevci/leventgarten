import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CollectionConfig, PayloadRequest } from 'payload'
import { BlobNotFoundError, del, get, head, put } from '@vercel/blob'
import { getStorageFilePath } from '@payloadcms/plugin-cloud-storage/utilities'
import { privateBlobAdapter } from '../../src/cms/private-blob-storage'

vi.mock('@vercel/blob', () => ({
  BlobNotFoundError: class extends Error {}, del: vi.fn(), get: vi.fn(), head: vi.fn(), put: vi.fn(),
}))
vi.mock('@payloadcms/plugin-cloud-storage/utilities', () => ({ getStorageFilePath: vi.fn() }))

const collection = { slug: 'project-videos', upload: {} } as CollectionConfig
const adapter = privateBlobAdapter({ token: 'test-token' })({ collection, prefix: 'project-videos' })
const key = 'project-videos/object-key/clip.mp4'
const metadata = {
  size: 10, contentType: 'video/mp4', etag: '"version-1"', uploadedAt: new Date('2026-12-07T10:00:00Z'),
  pathname: key, url: 'https://private.example.invalid/clip.mp4', downloadUrl: '', contentDisposition: '', cacheControl: '',
}

function request(headers: HeadersInit = {}, method = 'GET') {
  return {
    method, headers: new Headers(headers), signal: new AbortController().signal,
    payload: { find: vi.fn().mockResolvedValue({ docs: [] }), logger: { error: vi.fn() } },
  } as unknown as PayloadRequest
}

function source(body: string, contentRange?: string) {
  return {
    statusCode: 200 as const, stream: new Response(body).body!,
    headers: new Headers(contentRange ? { 'Content-Range': contentRange } : {}),
    blob: { ...metadata, size: body.length },
  }
}

const handlerArgs = { doc: { id: 1 }, params: { collection: 'project-videos', filename: 'clip.mp4' } }

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getStorageFilePath).mockResolvedValue(key)
  vi.mocked(head).mockResolvedValue(metadata)
  vi.mocked(get).mockResolvedValue(source('0123456789'))
})

describe('private project media storage', () => {
  it('keeps downloads behind the Payload URL and streams private content', async () => {
    const response = await adapter.staticHandler(request(), handlerArgs)
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('video/mp4')
    expect(response.headers.get('Cache-Control')).toBe('private, no-store')
    expect(response.headers.get('Accept-Ranges')).toBe('bytes')
    expect(response.headers.get('Location')).toBeNull()
    expect(response.headers.get('Content-Length')).toBe('10')
    expect(await response.text()).toBe('0123456789')
    expect(get).toHaveBeenCalledWith(key, expect.objectContaining({ access: 'private', token: 'test-token' }))
    expect(JSON.stringify([...response.headers])).not.toContain('test-token')
    expect(adapter.generateURL).toBeUndefined()
  })

  it.each([
    ['bytes=2-5', '2345', 'bytes 2-5/10', 'bytes=2-5'],
    ['bytes=-3', '789', 'bytes 7-9/10', 'bytes=7-9'],
    ['bytes=8-', '89', 'bytes 8-9/10', 'bytes=8-9'],
    ['bytes=8-999', '89', 'bytes 8-9/10', 'bytes=8-9'],
  ])('serves seeking range %s', async (range, body, contentRange, normalizedRange) => {
    vi.mocked(get).mockResolvedValue(source(body, contentRange))
    const response = await adapter.staticHandler(request({ Range: range }), handlerArgs)
    expect(response.status).toBe(206)
    expect(response.headers.get('Content-Range')).toBe(contentRange)
    expect(response.headers.get('Content-Length')).toBe(String(body.length))
    expect(await response.text()).toBe(body)
    expect(get).toHaveBeenCalledWith(key, expect.objectContaining({ headers: { Range: normalizedRange } }))
  })

  it.each(['bytes=10-', 'bytes=5-2', 'invalid', 'items=0-2'])('rejects unsatisfiable range %s', async range => {
    const response = await adapter.staticHandler(request({ Range: range }), handlerArgs)
    expect(response.status).toBe(416)
    expect(response.headers.get('Content-Range')).toBe('bytes */10')
    expect(get).not.toHaveBeenCalled()
  })

  it('serves HEAD metadata without fetching the body', async () => {
    const response = await adapter.staticHandler(request({}, 'HEAD'), handlerArgs)
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Length')).toBe('10')
    expect(await response.text()).toBe('')
    expect(get).not.toHaveBeenCalled()
  })

  it('supports conditional requests and falls back to full content for a changed If-Range', async () => {
    const unchanged = await adapter.staticHandler(request({ 'If-None-Match': 'W/"version-1"' }), handlerArgs)
    expect(unchanged.status).toBe(304)
    expect(get).not.toHaveBeenCalled()
    const changed = await adapter.staticHandler(request({ Range: 'bytes=2-5', 'If-Range': '"old-version"' }), handlerArgs)
    expect(changed.status).toBe(200)
    expect(await changed.text()).toBe('0123456789')
    expect(get).toHaveBeenCalledWith(key, expect.objectContaining({ headers: undefined }))
  })

  it('checks Payload read access when no preauthorized document is supplied', async () => {
    const req = request()
    const response = await adapter.staticHandler(req, { params: handlerArgs.params })
    expect(response.status).toBe(404)
    expect(req.payload.find).toHaveBeenCalledWith(expect.objectContaining({ overrideAccess: false, draft: false, req }))
    expect(head).not.toHaveBeenCalled()
    expect(getStorageFilePath).not.toHaveBeenCalled()
  })

  it('uses only the authorized document storage path, never the request prefix', async () => {
    const req = request()
    vi.mocked(req.payload.find).mockResolvedValue({ docs: [{ id: 1 }] } as never)
    const response = await adapter.staticHandler(req, { params: { ...handlerArgs.params, prefix: 'customer-files' } })
    expect(response.status).toBe(200)
    expect(head).toHaveBeenCalledWith(key, expect.anything())
    expect(getStorageFilePath).toHaveBeenCalledWith(expect.objectContaining({ doc: { id: 1 }, collectionPrefix: 'project-videos' }))
  })

  it.each(['../secret', '%2e%2e%2fsecret', 'https://other.invalid/file', 'folder/secret', 'file?token=x'])('rejects unsafe filename %s', async filename => {
    const response = await adapter.staticHandler(request(), { ...handlerArgs, params: { ...handlerArgs.params, filename } })
    expect(response.status).toBe(404)
    expect(head).not.toHaveBeenCalled()
  })

  it('refuses a resolved key outside this collection', async () => {
    vi.mocked(getStorageFilePath).mockResolvedValue('customer-files/private.jpg')
    const response = await adapter.staticHandler(request(), handlerArgs)
    expect(response.status).toBe(502)
    expect(head).not.toHaveBeenCalled()
  })

  it('fails safely if the provider ignores a range instead of sending a corrupt response', async () => {
    const remote = source('0123456789')
    const cancel = vi.spyOn(remote.stream, 'cancel')
    vi.mocked(get).mockResolvedValue(remote)
    const response = await adapter.staticHandler(request({ Range: 'bytes=2-5' }), handlerArgs)
    expect(response.status).toBe(502)
    expect(response.headers.get('Content-Length')).toBeNull()
    expect(cancel).toHaveBeenCalledOnce()
  })

  it.each([null, new BlobNotFoundError()])('returns 404 without stale length for an object removed during a download', async result => {
    if (result === null) vi.mocked(get).mockResolvedValue(null)
    else vi.mocked(get).mockRejectedValue(result)
    const response = await adapter.staticHandler(request(), handlerArgs)
    expect(response.status).toBe(404)
    expect(response.headers.get('Content-Length')).toBeNull()
  })

  it('never allows the customer submission collection', () => {
    expect(() => privateBlobAdapter()({ collection: { slug: 'customer-files' } as CollectionConfig })).toThrow()
  })

  it('uploads scoped private files without overwrites or returning Blob URLs', async () => {
    vi.mocked(put).mockResolvedValue({ url: 'https://private.example.invalid' } as never)
    const args = {
      collection, data: {}, req: request(), storageFilePath: key, clientUploadContext: undefined,
      file: { buffer: Buffer.from('video'), filesize: 5, filename: 'clip.mp4', mimeType: 'video/mp4' },
    }
    expect(await adapter.handleUpload(args)).toBeUndefined()
    expect(put).toHaveBeenCalledWith(key, Buffer.from('video'), expect.objectContaining({
      access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'video/mp4',
    }))
    vi.mocked(put).mockClear()
    await expect(adapter.handleUpload({ ...args, storageFilePath: 'project-videos/../secret' })).rejects.toThrow()
    await expect(adapter.handleUpload({ ...args, file: { ...args.file, buffer: Buffer.alloc(8 * 1024 * 1024 + 1), filesize: 8 * 1024 * 1024 + 1 } })).rejects.toThrow()
    expect(put).not.toHaveBeenCalled()
  })

  it('accepts valid video bytes when Payload omits the processed filesize', async () => {
    const args = {
      collection, data: {}, req: request(), storageFilePath: key, clientUploadContext: undefined,
      file: { buffer: Buffer.from('video'), filename: 'clip.mp4', mimeType: 'video/mp4' },
    } as Parameters<typeof adapter.handleUpload>[0]
    await adapter.handleUpload(args)
    expect(put).toHaveBeenCalledWith(key, Buffer.from('video'), expect.objectContaining({ access: 'private' }))
  })

  it('limits deletion to the collection storage prefix', async () => {
    const args = { collection, req: request(), doc: { id: 1 }, filename: 'clip.mp4', storageFilePath: key } as Parameters<typeof adapter.handleDelete>[0]
    await adapter.handleDelete(args)
    expect(del).toHaveBeenCalledWith(key, { token: 'test-token' })
    vi.mocked(del).mockClear()
    await expect(adapter.handleDelete({ ...args, storageFilePath: 'media/other.jpg' })).rejects.toThrow()
    await expect(adapter.handleDelete({ ...args, storageFilePath: 'https://other.invalid/private' })).rejects.toThrow()
    expect(del).not.toHaveBeenCalled()
  })
})
