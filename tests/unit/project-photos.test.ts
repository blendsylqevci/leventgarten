import { describe, expect, it } from 'vitest'
import type { Media, Project, ProjectVideo } from '../../src/payload-types'
import { projectPhotos } from '../../src/lib/project-photos'
import { imagePresentation } from '../../src/lib/image-presentation'

const timestamps = { createdAt: '2026-12-07T12:00:00.000Z', updatedAt: '2026-12-07T12:00:00.000Z' }
const photo: Media = { id: 1, alt: 'Pflasterweg nach der Reinigung', provenance: 'Eigene Aufnahme, Veröffentlichung bestätigt', conceptual: false, filename: 'weg.webp', url: '/api/media/file/weg.webp?prefix=media', width: 1200, height: 1600, ...timestamps }
const second: Media = { ...photo, id: 2, filename: 'terrasse.webp', url: '/api/media/file/terrasse.webp?prefix=media', alt: 'Terrasse' }
const poster: Media = { ...photo, id: 3, filename: 'poster.webp', url: '/api/media/file/poster.webp?prefix=media', alt: 'Gartenrundgang – Standbild der Originalaufnahme' }
const video: ProjectVideo = { id: 4, title: 'Rundgang', slug: 'rundgang', description: 'Originalvideo', transcript: 'Der Rundgang zeigt einen Garten.', poster, provenance: 'Eigene Aufnahme', _status: 'published', verified: true, realProjectConfirmed: true, rightsConfirmed: true, url: '/api/project-videos/file/rundgang.mp4', ...timestamps }
const project: Project = { id: 5, title: 'Reinigung des Pflasterwegs', slug: 'pflasterweg', description: 'Originalfotos', _status: 'published', verified: true, imageRightsConfirmed: true, media: photo, gallery: [{ photo, caption: 'Gereinigter Pflasterweg' }, { photo: second }], ...timestamps }

describe('public project photo selection', () => {
  it('requires all project publication gates even in local preview', () => {
    expect(projectPhotos([project])).toHaveLength(2)
    for (const change of [{ _status: 'draft' as const }, { verified: false }, { imageRightsConfirmed: false }]) {
      expect(projectPhotos([{ ...project, ...change }])).toEqual([])
    }
  })

  it('excludes concepts, unresolved media relations and missing files', () => {
    expect(projectPhotos([{ ...project, media: photo.id, gallery: [
      { photo: photo.id }, { photo: { ...photo, conceptual: true } }, { photo: { ...photo, url: null } },
    ] }])).toEqual([])
  })

  it('deduplicates cover and gallery media across projects while preserving captions and source dimensions', () => {
    const result = projectPhotos([project, { ...project, id: 6, slug: 'duplicate', media: { ...photo, id: 7 }, gallery: [{ photo: { ...second, id: 8 } }] }])
    expect(result).toHaveLength(2)
    expect(result[0]).toEqual({ id: '1', source: photo, caption: 'Gereinigter Pflasterweg', projectHref: '/referenzen/pflasterweg', projectTitle: project.title, projectSlug: 'pflasterweg' })
    expect(result[1].caption).toBe('Terrasse')
  })

  it('includes a distinct original cover but never a video-only poster cover', () => {
    expect(projectPhotos([{ ...project, media: second, gallery: [{ photo }] }]).map(item => item.id)).toEqual(['1', '2'])
    expect(projectPhotos([{ ...project, media: poster, gallery: [], videos: [video] }])).toEqual([])
    expect(projectPhotos([{ ...project, media: poster, gallery: [], videos: [video.id] }])).toEqual([])
    expect(projectPhotos([{ ...project, media: poster, gallery: [{ photo }], videos: [video] }]).map(item => item.id)).toEqual(['1'])
  })
})

describe('original and concept image disclosures', () => {
  it('uses original media alt text and distinguishes video stills', () => {
    expect(imagePresentation(photo, '/images/hero.webp', 'Alter Konzepttext')).toMatchObject({ src: photo.url, alt: photo.alt, original: true, note: 'Originalaufnahme · Levent Garten' })
    expect(imagePresentation(poster)).toMatchObject({ alt: poster.alt, note: 'Videostandbild · Levent Garten', original: true })
  })

  it('labels concept and fallback imagery visibly and in alternative text', () => {
    expect(imagePresentation({ ...photo, conceptual: true })).toMatchObject({ alt: `Konzeptbild: ${photo.alt}`, note: 'Garteninspiration · Konzeptbild', original: false })
    expect(imagePresentation({ ...photo, url: null }, '/images/hero.webp', 'Garten mit Terrasse')).toMatchObject({ src: '/images/hero.webp', alt: 'Konzeptbild: Garten mit Terrasse', note: 'Garteninspiration · Konzeptbild', original: false })
    expect(imagePresentation(photo.id, '/images/hero.webp', 'Konzeptbild: Garten')).toMatchObject({ alt: 'Konzeptbild: Garten', original: false })
  })
})
