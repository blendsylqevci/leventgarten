import type { Media, ProjectVideo } from '@/payload-types'
import { localMediaURL } from './media-url'

export function originalPhoto(value: unknown): Media | undefined {
  if (!value || typeof value !== 'object') return undefined
  const photo = value as Media
  return photo.conceptual === false && photo.url ? { ...photo, url: localMediaURL(photo.url) } : undefined
}

export function publishedVideo(value: unknown): value is ProjectVideo {
  if (!value || typeof value !== 'object') return false
  const video = value as ProjectVideo
  return Boolean(video._status === 'published' && video.verified && video.realProjectConfirmed && video.rightsConfirmed && video.url && originalPhoto(video.poster))
}
