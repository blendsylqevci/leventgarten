import type { MetadataRoute } from 'next'
import { canIndex, siteURL } from '@/lib/content'
export const dynamic = 'force-dynamic'
export default async function robots(): Promise<MetadataRoute.Robots> { return await canIndex() ? { rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api'] }, sitemap: new URL('/sitemap.xml', siteURL).href } : { rules: { userAgent: '*', disallow: '/' } } }
