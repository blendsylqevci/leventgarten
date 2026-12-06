import type { Comparison, Project, ProjectVideo } from '@/payload-types'
import { originalPhoto, publishedVideo } from './project-media'

// These owner-supplied imports may be reviewed locally without publishing CMS drafts.
export const LOCAL_PORTFOLIO_PROJECT_SLUGS = [
  'aussenreinigung-steinstreifen',
  'aussenreinigung-pflasterweg',
  'aussenreinigung-terrasse',
  'aussenreinigung-fassade',
  'gartenrundgang-baum-hecke',
] as const
export const LOCAL_PORTFOLIO_COMPARISON_SLUGS = [
  'aussenreinigung-steinstreifen-vergleich',
  'aussenreinigung-pflasterweg-vergleich',
] as const
export const LOCAL_PORTFOLIO_VIDEO_SLUG = 'gartenrundgang-baum-hecke-video'
export const LOCAL_PORTFOLIO_VIDEO_URL = '/api/local-project-preview/video'

export function publishedProject(project: Project): boolean {
  return project._status === 'published' && project.verified === true && project.imageRightsConfirmed === true
}

export function publishedComparison(value: unknown): value is Comparison {
  if (!value || typeof value !== 'object') return false
  const comparison = value as Comparison
  return comparison._status === 'published' && comparison.verified === true && comparison.imageRightsConfirmed === true
}

export function isLocalPortfolioProject(project: Project, localPreview: boolean): boolean {
  return localPreview && !publishedProject(project) && LOCAL_PORTFOLIO_PROJECT_SLUGS.some(slug => slug === project.slug)
}

export function isLocalPortfolioComparison(value: unknown, localPreview: boolean): value is Comparison {
  if (!localPreview || !value || typeof value !== 'object' || publishedComparison(value)) return false
  const comparison = value as Comparison
  return LOCAL_PORTFOLIO_COMPARISON_SLUGS.some(slug => slug === comparison.slug)
}

export function isLocalPortfolioVideo(value: unknown, localPreview: boolean): value is ProjectVideo {
  if (!localPreview || !value || typeof value !== 'object' || publishedVideo(value)) return false
  const video = value as ProjectVideo
  return video.slug === LOCAL_PORTFOLIO_VIDEO_SLUG && Boolean(originalPhoto(video.poster))
}

export function portfolioVideos(project: Project, localPreview: boolean): ProjectVideo[] {
  const allowLocalVideo = localPreview && project.slug === 'gartenrundgang-baum-hecke'
    && (publishedProject(project) || isLocalPortfolioProject(project, localPreview))
  return project.videos?.filter((video): video is ProjectVideo => publishedVideo(video) || isLocalPortfolioVideo(video, allowLocalVideo)) || []
}

export function portfolioHasPhotos(project: Project, localPreview: boolean): boolean {
  if (project.gallery?.some(item => originalPhoto(item.photo))) return true
  const cover = originalPhoto(project.media)
  if (!cover) return false
  // A video poster is a cover, not an additional photographic project.
  return !portfolioVideos(project, localPreview).some(video => originalPhoto(video.poster)?.id === cover.id)
}
