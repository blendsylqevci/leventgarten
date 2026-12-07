import { describe, expect, it, vi } from 'vitest'
import type { Endpoint, PayloadRequest, SanitizedConfig } from 'payload'
import { withPrivateMediaHeadEndpoints } from '../../src/cms/private-media-head'

function collection(slug: string, adapter = 'levent-private-vercel-blob', extra: Endpoint[] = []) {
  return { slug, upload: { adapter }, endpoints: [
    { method: 'get', path: '/file/:filename', handler: vi.fn(async () => new Response(null, { headers: { 'Content-Length': '100' } })) },
    ...extra,
  ] }
}

describe('private media HEAD routing', () => {
  it('routes HEAD through the existing Payload file access handler without converting it to GET', async () => {
    const video = collection('project-videos')
    const config = { collections: [video] } as unknown as SanitizedConfig
    expect(withPrivateMediaHeadEndpoints(config)).toBe(config)
    const endpoint = video.endpoints.find(item => item.method === 'head')!
    expect(endpoint.handler).toBe(video.endpoints[0].handler)
    const req = { method: 'HEAD', headers: new Headers({ Authorization: 'Bearer test-token' }) } as PayloadRequest
    const response = await endpoint.handler(req)
    expect(video.endpoints[0].handler).toHaveBeenCalledWith(req)
    expect(req.method).toBe('HEAD')
    expect(response.body).toBeNull()
    expect(response.headers.get('Content-Length')).toBe('100')
    withPrivateMediaHeadEndpoints(config)
    expect(video.endpoints.filter(item => item.method === 'head')).toHaveLength(1)
  })

  it('preserves file access failures from the existing Payload handler', async () => {
    const video = collection('project-videos')
    const forbidden = new Error('Forbidden')
    vi.mocked(video.endpoints[0].handler).mockRejectedValue(forbidden)
    withPrivateMediaHeadEndpoints({ collections: [video] } as unknown as SanitizedConfig)
    await expect(video.endpoints.find(item => item.method === 'head')!.handler({ method: 'HEAD' } as PayloadRequest)).rejects.toBe(forbidden)
  })

  it('only enables the two private project media collections', () => {
    const collections = [collection('media'), collection('project-videos'), collection('customer-files'), collection('media', 's3'), collection('project-videos', '')]
    withPrivateMediaHeadEndpoints({ collections } as unknown as SanitizedConfig)
    expect(collections.map(item => item.endpoints.some(endpoint => endpoint.method === 'head'))).toEqual([true, true, false, false, false])
  })

  it('does not replace an explicit existing HEAD endpoint', () => {
    const handler = vi.fn(async () => new Response(null))
    const video = collection('project-videos', undefined, [{ method: 'head', path: '/file/:filename', handler }])
    withPrivateMediaHeadEndpoints({ collections: [video] } as unknown as SanitizedConfig)
    expect(video.endpoints.filter(item => item.method === 'head')).toEqual([{ method: 'head', path: '/file/:filename', handler }])
  })
})
