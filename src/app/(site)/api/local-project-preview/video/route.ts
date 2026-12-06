import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { isPreview } from '@/lib/content'

export const runtime = 'nodejs'

const previewFile = path.resolve('Levent Punimet - Web/videos/garten-rundgang-720p.mp4')
const localHosts = new Set(['localhost', '127.0.0.1'])
const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
}

function localRequest(request: Request): boolean {
  if (!isPreview || process.env.SITE_LIVE === 'true') return false
  const url = new URL(request.url)
  if (!localHosts.has(url.hostname) || url.search) return false
  for (const header of ['host', 'x-forwarded-host', 'origin']) {
    const value = request.headers.get(header)
    if (!value) continue
    try {
      if (!localHosts.has(new URL(header === 'origin' ? value : `http://${value}`).hostname)) return false
    } catch { return false }
  }
  return request.headers.get('sec-fetch-site') !== 'cross-site'
}

async function serve(request: Request, head = false): Promise<Response> {
  if (!localRequest(request)) return new Response(null, { status: 404, headers: privateHeaders })
  let bytes: Buffer
  try { bytes = await readFile(previewFile) } catch { return new Response(null, { status: 404, headers: privateHeaders }) }
  const headers = new Headers({ ...privateHeaders, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' })
  const range = request.headers.get('range')
  let start = 0
  let end = bytes.length - 1
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    let valid = Boolean(match && (match[1] || match[2]))
    if (valid && match) {
      if (!match[1]) {
        const suffix = Number(match[2])
        valid = Number.isSafeInteger(suffix) && suffix > 0
        start = Math.max(0, bytes.length - suffix)
      } else {
        start = Number(match[1])
        const requestedEnd = match[2] ? Number(match[2]) : end
        valid = Number.isSafeInteger(start) && Number.isSafeInteger(requestedEnd) && start <= requestedEnd
        end = Math.min(requestedEnd, end)
      }
    }
    if (!valid || start >= bytes.length || start > end) {
      headers.set('Content-Range', `bytes */${bytes.length}`)
      return new Response(null, { status: 416, headers })
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${bytes.length}`)
  }
  headers.set('Content-Length', String(end - start + 1))
  return new Response(head ? null : new Uint8Array(bytes.subarray(start, end + 1)), { status: range ? 206 : 200, headers })
}

export function GET(request: Request) { return serve(request) }
export function HEAD(request: Request) { return serve(request, true) }
