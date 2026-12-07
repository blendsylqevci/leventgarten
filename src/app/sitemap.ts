import type { MetadataRoute } from 'next'
import { canIndex, getServices, getPublished } from '@/lib/content'
import { publishedComparison, publishedProject } from '@/lib/portfolio-visibility'
import { projectPhotos } from '@/lib/project-photos'
import { canonicalURL } from '@/lib/seo'
export const dynamic = 'force-dynamic'

const reservedPages = new Set(['leistungen', 'ueber-uns', 'kontakt', 'angebot-anfragen', 'einsatzgebiete', 'referenzen', 'galerie', 'vorher-nachher', 'ratgeber', 'impressum', 'datenschutz', 'admin', 'api'])

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!await canIndex()) return []
  const [services, pages, projects, articles, areas, legalPages, comparisons] = await Promise.all([
    getServices(), getPublished('pages'), getPublished('projects'), getPublished('articles'), getPublished('areas'), getPublished('legal-pages'), getPublished('comparisons'),
  ])
  const entries = new Map<string, MetadataRoute.Sitemap[number]>()
  function add(path: string, updatedAt?: string) {
    const url = canonicalURL(path)
    const date = updatedAt ? new Date(updatedAt) : undefined
    entries.set(url, { url, ...(date && !Number.isNaN(date.getTime()) ? { lastModified: date } : {}) })
  }
  for (const path of ['/', '/ueber-uns', '/kontakt', '/angebot-anfragen', '/einsatzgebiete']) add(path)
  const publishedServices = services.filter(s => s._status === 'published' && s.verified && s.capabilityConfirmed)
  if (publishedServices.length) add('/leistungen')
  for (const service of publishedServices) add(`/leistungen/${service.slug}`, service.updatedAt)
  for (const page of pages) if (!reservedPages.has(page.slug)) add(`/${page.slug}`, page.updatedAt)
  const visibleProjects = projects.filter(publishedProject)
  if (visibleProjects.length) add('/referenzen')
  if (projectPhotos(visibleProjects).length) add('/galerie')
  for (const project of visibleProjects) add(`/referenzen/${project.slug}`, project.updatedAt)
  if (articles.length) add('/ratgeber')
  for (const article of articles) add(`/ratgeber/${article.slug}`, article.updatedAt)
  for (const area of areas) add(`/einsatzgebiete/${area.slug}`, area.updatedAt)
  for (const page of legalPages) if (['impressum', 'datenschutz'].includes(page.slug) && page.ownerReviewed && page.professionalReviewed) add(`/${page.slug}`, page.updatedAt)
  if (comparisons.some(publishedComparison)) add('/vorher-nachher')
  return [...entries.values()]
}
