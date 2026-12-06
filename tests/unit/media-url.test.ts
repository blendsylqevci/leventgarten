import { describe, expect, it } from 'vitest'
import { localMediaURL } from '../../src/lib/media-url'

describe('same-site CMS image URLs', () => {
  it('uses a local path for configured-origin uploads, including query strings', () => {
    expect(localMediaURL('http://127.0.0.1:3000/api/media/file/photo.webp?v=1', 'http://127.0.0.1:3000')).toBe('/api/media/file/photo.webp?v=1')
    expect(localMediaURL('https://example.com/api/media/file/photo.webp', 'https://example.com')).toBe('/api/media/file/photo.webp')
  })
  it('preserves external hosts, different ports and private paths', () => {
    for (const url of ['https://other.example/api/media/file/photo.webp', 'https://example.com:8443/api/media/file/photo.webp', 'https://example.com/api/customer-files/photo.webp', '/images/garden.webp']) {
      expect(localMediaURL(url, 'https://example.com')).toBe(url)
    }
  })
})
