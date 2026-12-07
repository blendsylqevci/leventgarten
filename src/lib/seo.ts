import type { Metadata } from 'next'
import type { Company } from '@/payload-types'
import { canIndex, siteURL } from './content'

export type SocialImage = { url: string; alt: string; width?: number; height?: number }
const defaultSocialImage: SocialImage = { url: '/images/hero.webp', width: 1672, height: 941, alt: 'Garteninspiration von Levent Garten · Konzeptbild, kein ausgeführtes Kundenprojekt' }

export function canonicalURL(path: string): string {
  const url = new URL(path, siteURL)
  url.search = ''
  url.hash = ''
  return url.href
}

export function mediaSocialImage(value: unknown, fallback?: SocialImage): SocialImage | undefined {
  const conceptFallback = fallback && { ...fallback, alt: /konzeptbild/i.test(fallback.alt) ? fallback.alt : `Konzeptbild: ${fallback.alt}` }
  if (!value || typeof value !== 'object') return conceptFallback
  const media = value as { url?: unknown; alt?: unknown; conceptual?: unknown; width?: unknown; height?: unknown }
  if (typeof media.url !== 'string' || !media.url) return conceptFallback
  const alt = typeof media.alt === 'string' && media.alt.trim() ? media.alt.trim() : 'Bild von Levent Garten'
  return {
    url: media.url,
    alt: media.conceptual === false || /konzeptbild/i.test(alt) ? alt : `Konzeptbild: ${alt}`,
    ...(typeof media.width === 'number' && media.width > 0 ? { width: media.width } : {}),
    ...(typeof media.height === 'number' && media.height > 0 ? { height: media.height } : {}),
  }
}

export async function pageMetadata(title: string, description: string, path: string, eligible = true, socialImage = defaultSocialImage): Promise<Metadata> {
  const index = eligible && await canIndex()
  const brandedTitle = title.includes('Levent Garten') ? title : `${title} | Levent Garten`
  const url = canonicalURL(path)
  const image = { ...socialImage, url: new URL(socialImage.url, siteURL).href }
  return {
    title: { absolute: brandedTitle },
    description,
    alternates: { canonical: url },
    robots: { index, follow: index, googleBot: { index, follow: index, ...(index ? { 'max-image-preview': 'large' as const, 'max-snippet': -1, 'max-video-preview': -1 } : {}) } },
    openGraph: { title: brandedTitle, description, url, siteName: 'Levent Garten', locale: 'de_DE', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title: brandedTitle, description, images: [{ url: image.url, alt: image.alt }] },
  }
}
export function jsonLD(data: unknown) { return JSON.stringify(data).replace(/</g, '\\u003c') }
export function breadcrumbData(items: { label: string; href: string }[]) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.label, item: new URL(item.href, siteURL).href })) }
}

export function businessStructuredData(company: Company) {
  const url = canonicalURL('/')
  const businessID = `${url}#unternehmen`
  const logo = company.logo && typeof company.logo === 'object' && company.logo.url ? new URL(company.logo.url, siteURL).href : undefined
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['LocalBusiness', 'Organization'], '@id': businessID, name: company.name, url,
        ...(company.legalName ? { legalName: company.legalName } : {}),
        ...(company.phone ? { telephone: company.phone } : {}),
        ...(company.email ? { email: company.email } : {}),
        ...(logo ? { logo } : {}),
        address: { '@type': 'PostalAddress', streetAddress: company.street, postalCode: company.postalCode, addressLocality: company.city, addressCountry: 'DE' },
      },
      { '@type': 'WebSite', '@id': `${url}#website`, url, name: company.name, inLanguage: 'de-DE', publisher: { '@id': businessID } },
    ],
  }
}
