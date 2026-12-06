import { afterEach, describe, expect, it, vi } from 'vitest'

const preview = vi.hoisted(() => ({ enabled: true }))
vi.mock('@/lib/content', () => ({ get isPreview() { return preview.enabled } }))
vi.mock('node:fs/promises', () => ({ readFile: vi.fn(async () => Buffer.from('0123456789')) }))

import { GET, HEAD } from '../../src/app/(site)/api/local-project-preview/video/route'

const url = 'http://127.0.0.1:3000/api/local-project-preview/video'
afterEach(() => { vi.unstubAllEnvs(); preview.enabled = true })

describe('local supplied-video preview', () => {
  it('serves the fixed video privately and supports HEAD', async () => {
    const response = await GET(new Request(url))
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(response.headers.get('content-type')).toBe('video/mp4')
    expect(await response.text()).toBe('0123456789')
    const head = await HEAD(new Request(url))
    expect(head.headers.get('content-length')).toBe('10')
    expect(await head.text()).toBe('')
  })

  it.each([
    ['bytes=2-5', '2345', 'bytes 2-5/10'],
    ['bytes=7-', '789', 'bytes 7-9/10'],
    ['bytes=-3', '789', 'bytes 7-9/10'],
    ['bytes=8-99', '89', 'bytes 8-9/10'],
  ])('supports seeking with %s', async (range, body, contentRange) => {
    const response = await GET(new Request(url, { headers: { range } }))
    expect(response.status).toBe(206)
    expect(response.headers.get('content-range')).toBe(contentRange)
    expect(await response.text()).toBe(body)
  })

  it.each(['bytes=10-', 'bytes=5-2', 'bytes=-0', 'bytes=-', 'bytes=0-1,3-4', 'bytes=9007199254740992-'])('rejects invalid range %s', async range => {
    const response = await GET(new Request(url, { headers: { range } }))
    expect(response.status).toBe(416)
    expect(response.headers.get('content-range')).toBe('bytes */10')
  })

  it('blocks public, forwarded, cross-site and arbitrary-file requests', async () => {
    for (const request of [
      new Request(url.replace('127.0.0.1:3000', 'example.com')),
      new Request(url, { headers: { host: 'example.com' } }),
      new Request(url, { headers: { 'x-forwarded-host': 'example.com' } }),
      new Request(url, { headers: { origin: 'https://example.com' } }),
      new Request(url, { headers: { 'sec-fetch-site': 'cross-site' } }),
      new Request(`${url}?file=customer-photo.jpg`),
    ]) expect((await GET(request)).status).toBe(404)
  })

  it('is disabled when the site is live', async () => {
    vi.stubEnv('SITE_LIVE', 'true')
    expect((await GET(new Request(url))).status).toBe(404)
  })

  it('is disabled outside local preview even on a loopback request', async () => {
    preview.enabled = false
    expect((await GET(new Request(url))).status).toBe(404)
  })
})
