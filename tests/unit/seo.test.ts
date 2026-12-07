import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Company } from '../../src/payload-types'

const content = vi.hoisted(() => ({ siteURL: 'https://www.leventgarten.de', canIndex: vi.fn(async () => true) }))
vi.mock('../../src/lib/content', () => content)
import { businessStructuredData, canonicalURL, jsonLD, mediaSocialImage, pageMetadata } from '../../src/lib/seo'

beforeEach(() => { content.canIndex.mockReset().mockResolvedValue(true) })

describe('page metadata', () => {
  it('uses one brand suffix and a clean absolute canonical for shared previews', async () => {
    const metadata = await pageMetadata('Gartenpflege', 'Persönliche Gartenpflege in Ahrensburg.', '/leistungen/gartenpflege?ref=mail#anfrage')
    expect(metadata.title).toEqual({ absolute: 'Gartenpflege | Levent Garten' })
    expect(metadata.alternates?.canonical).toBe('https://www.leventgarten.de/leistungen/gartenpflege')
    expect(metadata.openGraph).toMatchObject({ url: metadata.alternates?.canonical, siteName: 'Levent Garten', locale: 'de_DE' })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [{ url: 'https://www.leventgarten.de/images/hero.webp', alt: expect.stringContaining('Konzeptbild') }] })
    expect((await pageMetadata('Über Levent Garten', 'Über uns.', '/ueber-uns')).title).toEqual({ absolute: 'Über Levent Garten' })
    expect(canonicalURL('/kontakt?utm_source=test#formular')).toBe('https://www.leventgarten.de/kontakt')
  })

  it('requires both publication and page eligibility before indexing', async () => {
    expect((await pageMetadata('Leistung', 'Beschreibung', '/leistung')).robots).toMatchObject({ index: true, googleBot: { index: true, 'max-image-preview': 'large' } })
    content.canIndex.mockResolvedValue(false)
    expect((await pageMetadata('Leistung', 'Beschreibung', '/leistung')).robots).toMatchObject({ index: false, follow: false, googleBot: { index: false } })
    content.canIndex.mockResolvedValue(true)
    expect((await pageMetadata('Entwurf', 'Beschreibung', '/entwurf', false)).robots).toMatchObject({ index: false, follow: false, googleBot: { index: false } })
  })

  it('uses reviewed original photos without inventing a concept label', async () => {
    const image = mediaSocialImage({ url: '/api/media/file/garten.webp', alt: 'Gepflegter Garten', conceptual: false, width: 1200, height: 800 })
    const metadata = await pageMetadata('Gartenpflege', 'Beschreibung', '/leistungen/gartenpflege', true, image)
    expect(metadata.openGraph).toMatchObject({ images: [{ url: 'https://www.leventgarten.de/api/media/file/garten.webp', alt: 'Gepflegter Garten', width: 1200, height: 800 }] })
  })

  it('discloses concept and unclassified imagery, including fallback images', () => {
    expect(mediaSocialImage({ url: '/concept.webp', alt: 'Gartenidee', conceptual: true })?.alt).toBe('Konzeptbild: Gartenidee')
    expect(mediaSocialImage({ url: '/concept.webp', alt: 'Konzeptbild: Gartenidee' })?.alt).toBe('Konzeptbild: Gartenidee')
    expect(mediaSocialImage(12, { url: '/fallback.webp', alt: 'Gartenidee' })?.alt).toBe('Konzeptbild: Gartenidee')
    expect(mediaSocialImage(undefined)).toBeUndefined()
  })
})

describe('structured data', () => {
  const company = { id: 1, name: 'Levent Garten', street: 'Stormarnstraße 45', postalCode: '22926', city: 'Ahrensburg' } as Company

  it('connects website and business identities without inventing optional facts', () => {
    const data = businessStructuredData(company)
    expect(data['@graph'][0]).toMatchObject({ '@id': 'https://www.leventgarten.de/#unternehmen', name: 'Levent Garten' })
    expect(data['@graph'][1]).toMatchObject({ '@type': 'WebSite', inLanguage: 'de-DE', publisher: { '@id': 'https://www.leventgarten.de/#unternehmen' } })
    for (const key of ['email', 'legalName', 'telephone', 'logo', 'aggregateRating', 'openingHours', 'areaServed']) expect(data['@graph'][0]).not.toHaveProperty(key)
  })

  it('includes supplied company contact and logo data', () => {
    const data = businessStructuredData({ ...company, legalName: 'Testanbieter', email: 'test@example.invalid', phone: '+49 000 000', logo: { url: '/api/media/file/logo.png' } } as Company)
    expect(data['@graph'][0]).toMatchObject({ legalName: 'Testanbieter', email: 'test@example.invalid', telephone: '+49 000 000', logo: 'https://www.leventgarten.de/api/media/file/logo.png' })
  })

  it('escapes script markup while preserving parseable JSON', () => {
    const data = { name: '</script><script>alert(1)</script>' }
    const serialized = jsonLD(data)
    expect(serialized).not.toContain('<')
    expect(JSON.parse(serialized)).toEqual(data)
  })
})
