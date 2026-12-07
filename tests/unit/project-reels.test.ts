import { describe, expect, it } from 'vitest'
import type { Media, Project, ProjectVideo, Service } from '../../src/payload-types'
import { projectReels } from '../../src/lib/project-reels'

const timestamps = { createdAt: '2026-12-07T10:00:00.000Z', updatedAt: '2026-12-07T10:00:00.000Z' }
const poster: Media = { id: 1, alt: 'Test-Vorschaubild', provenance: 'Nur Unit-Test', conceptual: false, width: 720, height: 1280, url: '/api/media/file/test-poster.webp', ...timestamps }
const service: Service = { id: 2, title: 'Gartenpflege', shortTitle: 'Gartenpflege', slug: 'gartenpflege', headline: 'Test', description: 'Nur Unit-Test', _status: 'published', verified: true, capabilityConfirmed: true, ...timestamps }
const video: ProjectVideo = {
  id: 3, title: 'Test-Rundgang', slug: 'test-rundgang', description: 'Nur Unit-Test', poster,
  provenance: 'Nur Unit-Test', transcript: 'Eine Testbeschreibung.\n\nEin weiterer Absatz.',
  _status: 'published', verified: true, rightsConfirmed: true, realProjectConfirmed: true,
  url: '/api/project-videos/file/test-rundgang.mp4', mimeType: 'video/mp4', ...timestamps,
}
const project: Project = {
  id: 4, title: 'Testprojekt', slug: 'testprojekt', description: 'Nur Unit-Test', media: poster,
  _status: 'published', verified: true, imageRightsConfirmed: true, videos: [video], services: [service], ...timestamps,
}
const withVideo = (change: Partial<ProjectVideo>) => ({ ...project, videos: [{ ...video, ...change }] })

describe('homepage reels publication boundaries', () => {
  it('renders no items without approved projects', () => {
    expect(projectReels([])).toEqual([])
    for (const change of [{ _status: 'draft' as const }, { verified: false }, { imageRightsConfirmed: false }]) {
      expect(projectReels([{ ...project, ...change }])).toEqual([])
    }
  })

  it('requires every video approval and a resolved video file', () => {
    for (const change of [{ _status: 'draft' as const }, { verified: false }, { rightsConfirmed: false }, { realProjectConfirmed: false }, { url: null }]) {
      expect(projectReels([withVideo(change)])).toEqual([])
    }
    expect(projectReels([{ ...project, videos: [video.id] }])).toEqual([])
  })

  it('rejects concept posters, unresolved posters and missing poster files', () => {
    for (const value of [poster.id, { ...poster, conceptual: true }, { ...poster, url: null }]) {
      expect(projectReels([withVideo({ poster: value })])).toEqual([])
    }
  })

  it('selects portrait footage using video dimensions before the poster fallback', () => {
    expect(projectReels([project])[0]).toMatchObject({ width: 720, height: 1280 })
    expect(projectReels([withVideo({ width: 1280, height: 720 })])).toEqual([])
    expect(projectReels([withVideo({ width: 720, height: 720 })])).toEqual([])
    expect(projectReels([withVideo({ poster: { ...poster, width: 1280, height: 720 } })])).toEqual([])
    expect(projectReels([withVideo({ width: 720, height: 1280, poster: { ...poster, width: 1280, height: 720 } })])).toHaveLength(1)
    expect(projectReels([withVideo({ poster: { ...poster, width: null, height: null } })])).toEqual([])
  })

  it('uses one portrait clip per project and never repeats the same video ID', () => {
    const second = { ...video, id: 5, slug: 'second-edit' }
    const third = { ...video, id: 6, slug: 'another-project-video' }
    const projects: Project[] = [
      { ...project, videos: [video, second] },
      { ...project, id: 7, slug: 'another-project', videos: [video, third] },
      { ...project, id: 8, slug: 'duplicate-project', videos: [video] },
    ]
    expect(projectReels(projects).map(item => [item.id, item.projectHref])).toEqual([
      ['3', '/referenzen/testprojekt'], ['6', '/referenzen/another-project'],
    ])
  })

  it('skips ineligible clips without hiding a later approved portrait clip', () => {
    const landscape = { ...video, id: 10, width: 1280, height: 720 }
    const draft = { ...video, id: 11, _status: 'draft' as const }
    expect(projectReels([{ ...project, videos: [landscape, draft, video] }]).map(item => item.id)).toEqual(['3'])
  })

  it('maps the approved URLs, description, transcript, category and caption endpoint', () => {
    const captionsVtt = 'WEBVTT\n\n00:00.000 --> 00:03.000\nTestbeschreibung.'
    expect(projectReels([withVideo({ captionsVtt })])[0]).toEqual({
      id: '3', title: video.title, description: video.description, url: video.url,
      mimeType: 'video/mp4', poster: poster.url, width: 720, height: 1280,
      transcript: video.transcript, captionsURL: '/api/project-video-captions/3',
      projectHref: '/referenzen/testprojekt', category: 'Gartenpflege',
    })
  })

  it('does not invent captions, category labels or duration for incomplete optional metadata', () => {
    const result = projectReels([{ ...withVideo({ mimeType: null }), services: [service.id] }])[0]
    expect(result.mimeType).toBe('video/mp4')
    expect(result.captionsURL).toBeUndefined()
    expect(result.category).toBeUndefined()
    expect(result.durationSeconds).toBeUndefined()
  })
})
