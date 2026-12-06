import { describe, expect, it } from 'vitest'
import type { Comparison, Media, Project, ProjectVideo } from '../../src/payload-types'
import {
  isLocalPortfolioComparison,
  isLocalPortfolioProject,
  isLocalPortfolioVideo,
  portfolioHasPhotos,
  portfolioVideos,
  publishedComparison,
  publishedProject,
} from '../../src/lib/portfolio-visibility'

const timestamps = { createdAt: '2026-12-06T12:00:00.000Z', updatedAt: '2026-12-06T12:00:00.000Z' }
const photo: Media = { id: 1, alt: 'Lokale Testaufnahme', provenance: 'Nur Unit-Test', conceptual: false, url: '/api/media/file/test.webp', ...timestamps }
const poster: Media = { ...photo, id: 2, alt: 'Lokales Test-Vorschaubild', url: '/api/media/file/poster.webp' }
const video: ProjectVideo = {
  id: 3, title: 'Lokaler Testclip', slug: 'gartenrundgang-baum-hecke-video', description: 'Nur Unit-Test',
  poster, provenance: 'Nur Unit-Test', transcript: 'Lokale Testbeschreibung',
  _status: 'draft', verified: false, rightsConfirmed: false, realProjectConfirmed: false,
  url: '/api/project-videos/file/test.mp4', ...timestamps,
}
const project: Project = {
  id: 4, title: 'Lokales Testprojekt', slug: 'gartenrundgang-baum-hecke', description: 'Nur Unit-Test',
  _status: 'draft', verified: false, imageRightsConfirmed: false, media: poster, videos: [video], ...timestamps,
}
const comparison: Comparison = {
  id: 5, title: 'Lokaler Testvergleich', slug: 'aussenreinigung-steinstreifen-vergleich', description: 'Nur Unit-Test',
  before: photo, after: poster, _status: 'draft', verified: false, imageRightsConfirmed: false, ...timestamps,
}

describe('local portfolio visibility boundaries', () => {
  it('keeps the supplied drafts invisible when local preview is disabled', () => {
    expect(isLocalPortfolioProject(project, false)).toBe(false)
    expect(isLocalPortfolioComparison(comparison, false)).toBe(false)
    expect(isLocalPortfolioVideo(video, false)).toBe(false)
    expect(portfolioVideos(project, false)).toEqual([])
    expect(publishedProject(project)).toBe(false)
    expect(publishedComparison(comparison)).toBe(false)
  })

  it('only allows the exact supplied slugs in local preview', () => {
    expect(isLocalPortfolioProject(project, true)).toBe(true)
    expect(isLocalPortfolioComparison(comparison, true)).toBe(true)
    expect(isLocalPortfolioVideo(video, true)).toBe(true)
    expect(isLocalPortfolioProject({ ...project, slug: 'unrelated-draft' }, true)).toBe(false)
    expect(isLocalPortfolioComparison({ ...comparison, slug: 'unrelated-draft' }, true)).toBe(false)
    expect(isLocalPortfolioVideo({ ...video, slug: 'unrelated-draft' }, true)).toBe(false)
  })

  it('requires a populated original poster for the supplied draft video', () => {
    expect(isLocalPortfolioVideo({ ...video, poster: poster.id }, true)).toBe(false)
    expect(isLocalPortfolioVideo({ ...video, poster: { ...poster, conceptual: true } }, true)).toBe(false)
    expect(isLocalPortfolioVideo({ ...video, poster: { ...poster, url: null } }, true)).toBe(false)
    expect(isLocalPortfolioVideo(video.id, true)).toBe(false)
    expect(isLocalPortfolioComparison(comparison.id, true)).toBe(false)
  })

  it('does not display the local tree-and-hedge video on a cleaning or unrelated project', () => {
    expect(portfolioVideos(project, true)).toEqual([video])
    expect(portfolioVideos({ ...project, slug: 'aussenreinigung-terrasse' }, true)).toEqual([])
    expect(portfolioVideos({ ...project, slug: 'unrelated-draft' }, true)).toEqual([])
    expect(portfolioVideos({ ...project, videos: [{ ...video, slug: 'unrelated-video' }, video.id] }, true)).toEqual([])
  })

  it('retains all three publication gates for projects and comparisons', () => {
    const approvedProject: Project = { ...project, _status: 'published', verified: true, imageRightsConfirmed: true }
    const approvedComparison: Comparison = { ...comparison, _status: 'published', verified: true, imageRightsConfirmed: true }
    expect(publishedProject(approvedProject)).toBe(true)
    expect(publishedComparison(approvedComparison)).toBe(true)
    expect(isLocalPortfolioProject(approvedProject, true)).toBe(false)
    expect(isLocalPortfolioComparison(approvedComparison, true)).toBe(false)
    for (const change of [{ _status: 'draft' as const }, { verified: false }, { imageRightsConfirmed: false }]) {
      expect(publishedProject({ ...approvedProject, ...change })).toBe(false)
      expect(publishedComparison({ ...approvedComparison, ...change })).toBe(false)
    }
  })

  it('keeps approved published videos available independently of the local whitelist', () => {
    const approved: ProjectVideo = { ...video, slug: 'approved-public-video', _status: 'published', verified: true, rightsConfirmed: true, realProjectConfirmed: true }
    const publicProject: Project = { ...project, slug: 'approved-public-project', _status: 'published', verified: true, imageRightsConfirmed: true, videos: [approved, video] }
    expect(portfolioVideos(publicProject, false)).toEqual([approved])
    expect(portfolioVideos(publicProject, true)).toEqual([approved])
    expect(isLocalPortfolioVideo(approved, true)).toBe(false)
  })
})

describe('photo and video filter classification', () => {
  it('does not count the video poster as a separate photograph', () => {
    expect(portfolioHasPhotos(project, true)).toBe(false)
    expect(portfolioHasPhotos({ ...project, gallery: [] }, true)).toBe(false)
  })

  it('counts a distinct original cover or an original gallery photograph', () => {
    expect(portfolioHasPhotos({ ...project, media: photo }, true)).toBe(true)
    expect(portfolioHasPhotos({ ...project, gallery: [{ photo }] }, true)).toBe(true)
    expect(portfolioHasPhotos({ ...project, slug: 'aussenreinigung-terrasse', media: photo, videos: [] }, true)).toBe(true)
  })

  it('does not count concept art or unresolved photo relations as photographs', () => {
    expect(portfolioHasPhotos({ ...project, media: { ...photo, conceptual: true }, videos: [] }, true)).toBe(false)
    expect(portfolioHasPhotos({ ...project, media: photo.id, gallery: [{ photo: photo.id }], videos: [] }, true)).toBe(false)
    expect(portfolioHasPhotos({ ...project, media: null, gallery: [{ photo: { ...photo, conceptual: true } }], videos: [] }, true)).toBe(false)
  })
})
