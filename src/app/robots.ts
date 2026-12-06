import type { MetadataRoute } from 'next'
import { canIndex, siteURL } from '@/lib/content'
export const dynamic = 'force-dynamic'
export default async function robots(): Promise<MetadataRoute.Robots> { return await canIndex() ? { rules: { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] }, sitemap: `${siteURL}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } } }
