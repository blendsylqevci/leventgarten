import { cache } from 'react'
import { getPayload, type CollectionSlug } from 'payload'
import config from '@payload-config'
import type { Service } from '@/payload-types'
import { localMediaURL } from './media-url'

export const siteURL = process.env.SITE_URL || 'http://localhost:3000'
export const isPreview = process.env.LOCAL_PREVIEW === 'true' && ['localhost', '127.0.0.1'].includes(new URL(siteURL).hostname) && !process.env.VERCEL
export const getCMS = cache(() => getPayload({ config }))
export const getCompany = cache(async () => (await getCMS()).findGlobal({ slug: 'company', depth: 1, draft: isPreview }))
export const canIndex = cache(async () => {
  const c = await getCompany()
  return process.env.SITE_LIVE === 'true' && !isPreview && Boolean(c.launchApproved && c.legalApproved)
})
export const getServices = cache(async (): Promise<Service[]> => {
  const payload = await getCMS()
  const result = await payload.find({ collection: 'services', sort: 'order', limit: 100, depth: 1, draft: isPreview, overrideAccess: isPreview, where: isPreview ? undefined : { _status: { equals: 'published' }, verified: { equals: true }, capabilityConfirmed: { equals: true } } })
  return result.docs
})
export const getPublished = cache(async <T extends CollectionSlug>(collection: T, preview = false) => {
  const payload = await getCMS()
  return (await payload.find({ collection, sort: collection === 'faqs' ? 'order' : 'createdAt', limit: 100, depth: 2, draft: preview && isPreview, overrideAccess: preview && isPreview, where: preview && isPreview ? undefined : { _status: { equals: 'published' }, verified: { equals: true } } })).docs
})
export function mediaURL(value: unknown, fallback = '/images/garden-day.webp'): string {
  if (value && typeof value === 'object' && 'url' in value && typeof value.url === 'string') return localMediaURL(value.url)
  return fallback.startsWith('/') ? fallback : '/images/garden-day.webp'
}
export function safeExternalURL(url: string): string | undefined {
  try { const u = new URL(url); return ['https:', 'http:'].includes(u.protocol) ? u.href : undefined } catch { return undefined }
}
