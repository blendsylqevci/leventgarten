import type { MetadataRoute } from 'next'
import { canIndex, siteURL, getServices, getPublished } from '@/lib/content'
export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!await canIndex()) return []
  const entries: MetadataRoute.Sitemap = ['/', '/leistungen', '/ueber-uns', '/kontakt', '/angebot-anfragen', '/einsatzgebiete'].map(p => ({ url: siteURL + p }))
  for (const s of await getServices()) if (s._status === 'published' && s.verified) entries.push({ url: `${siteURL}/leistungen/${s.slug}`, lastModified: new Date(s.updatedAt) })
  for (const [collection, prefix] of [['pages', ''], ['projects', '/referenzen'], ['articles', '/ratgeber'], ['areas', '/einsatzgebiete'], ['legal-pages', '']] as const) {
    const docs = await getPublished(collection)
    if (docs.length && prefix && !entries.some(e => e.url === siteURL + prefix)) entries.push({ url: siteURL + prefix })
    for (const d of docs) entries.push({ url: `${siteURL}${prefix}/${d.slug}`, lastModified: new Date(d.updatedAt) })
  }
  if ((await getPublished('comparisons')).length) entries.push({ url: `${siteURL}/vorher-nachher` })
  return entries
}
