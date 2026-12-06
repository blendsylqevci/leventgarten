import type { Metadata } from 'next'
import { canIndex, siteURL } from './content'
export async function pageMetadata(title: string, description: string, path: string, eligible = true): Promise<Metadata> {
  const index = eligible && await canIndex()
  return { title, description, alternates: { canonical: path }, robots: { index, follow: index }, openGraph: { title: `${title} | Levent Garten`, description, url: path, locale: 'de_DE', type: 'website', images: [{ url: '/images/hero.webp', width: 1672, height: 941, alt: 'Garteninspiration von Levent Garten' }] } }
}
export function jsonLD(data: unknown) { return JSON.stringify(data).replace(/</g, '\\u003c') }
export function breadcrumbData(items: { label: string; href: string }[]) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.label, item: new URL(item.href, siteURL).href })) }
}
