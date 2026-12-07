import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  indexable: true,
  collections: {} as Record<string, Record<string, unknown>[]>,
  services: [] as Record<string, unknown>[],
}))
const content = vi.hoisted(() => ({
  siteURL: 'https://www.leventgarten.de',
  canIndex: vi.fn(async () => state.indexable),
  getPublished: vi.fn(async (collection: string) => state.collections[collection] || []),
  getServices: vi.fn(async () => state.services),
}))
vi.mock('@/lib/content', () => content)
vi.mock('../../src/lib/content', () => content)
vi.mock('@/lib/seo', async () => import('../../src/lib/seo'))
vi.mock('@/lib/portfolio-visibility', async () => import('../../src/lib/portfolio-visibility'))
vi.mock('@/lib/project-photos', async () => import('../../src/lib/project-photos'))
import sitemap from '../../src/app/sitemap'
import robots from '../../src/app/robots'

beforeEach(() => {
  state.indexable = true
  state.collections = {}
  state.services = []
  vi.clearAllMocks()
})

describe('crawl routes', () => {
  it('keeps unpublished sites out of the sitemap and blocks crawling', async () => {
    state.indexable = false
    expect(await sitemap()).toEqual([])
    expect(content.getPublished).not.toHaveBeenCalled()
    expect(content.getServices).not.toHaveBeenCalled()
    expect(await robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } })
  })

  it('allows public photos while excluding exact admin and API roots', async () => {
    expect(await robots()).toEqual({
      rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api'] },
      sitemap: 'https://www.leventgarten.de/sitemap.xml',
    })
  })

  it('omits empty noindex overview pages', async () => {
    const urls = (await sitemap()).map(entry => new URL(entry.url).pathname)
    expect(urls).toEqual(['/', '/ueber-uns', '/kontakt', '/angebot-anfragen', '/einsatzgebiete'])
  })

  it('includes the photo gallery only when original project photos are published', async () => {
    state.collections.projects = [{ id: 1, slug: 'fotos', title: 'Fotos', _status: 'draft', verified: true, imageRightsConfirmed: true, media: { id: 2, conceptual: false, url: '/api/media/file/photo.webp', alt: 'Originalaufnahme' } }]
    expect((await sitemap()).map(entry => new URL(entry.url).pathname)).not.toContain('/galerie')
    state.collections.projects[0]._status = 'published'
    expect((await sitemap()).map(entry => new URL(entry.url).pathname)).toContain('/galerie')
    state.collections.projects[0].imageRightsConfirmed = false
    expect((await sitemap()).map(entry => new URL(entry.url).pathname)).not.toContain('/galerie')
  })

  it('includes only eligible services, portfolio entries and reviewed legal pages', async () => {
    const published = { _status: 'published', verified: true }
    state.services = [
      { ...published, slug: 'gartenpflege', capabilityConfirmed: true, updatedAt: '2026-12-06T12:00:00Z' },
      { ...published, slug: 'baumfaellung', capabilityConfirmed: false },
    ]
    state.collections = {
      pages: [{ slug: 'kontakt' }, { slug: 'beratung', updatedAt: 'invalid-date' }],
      projects: [{ ...published, slug: 'garten', imageRightsConfirmed: true }, { ...published, slug: 'unfreigegeben', imageRightsConfirmed: false }],
      articles: [{ ...published, slug: 'pflege' }],
      areas: [{ ...published, slug: 'ahrensburg' }],
      'legal-pages': [{ ...published, slug: 'impressum', ownerReviewed: true, professionalReviewed: true }, { ...published, slug: 'datenschutz', ownerReviewed: true, professionalReviewed: false }],
      comparisons: [{ ...published, slug: 'vergleich', imageRightsConfirmed: false }],
    }
    const entries = await sitemap()
    const paths = entries.map(entry => new URL(entry.url).pathname)
    expect(paths).toEqual(expect.arrayContaining(['/leistungen', '/leistungen/gartenpflege', '/beratung', '/referenzen', '/referenzen/garten', '/ratgeber', '/ratgeber/pflege', '/einsatzgebiete/ahrensburg', '/impressum']))
    for (const path of ['/leistungen/baumfaellung', '/referenzen/unfreigegeben', '/datenschutz', '/vorher-nachher']) expect(paths).not.toContain(path)
    expect(paths.filter(path => path === '/kontakt')).toHaveLength(1)
    expect(entries.find(entry => entry.url.endsWith('/beratung'))).not.toHaveProperty('lastModified')
    expect(entries.find(entry => entry.url.endsWith('/leistungen/gartenpflege'))?.lastModified).toEqual(new Date('2026-12-06T12:00:00Z'))
    state.collections.comparisons[0].imageRightsConfirmed = true
    expect((await sitemap()).map(entry => new URL(entry.url).pathname)).toContain('/vorher-nachher')
  })
})
