import { describe, expect, it, vi } from 'vitest'
import { validateVideoUpload, validCaptions, verifyProjectMedia } from '../../src/cms/project-media'
import { originalPhoto, publishedVideo } from '../../src/lib/project-media'

type HookArgs = Parameters<typeof verifyProjectMedia>[0]
const original = { id: 1, conceptual: false, provenance: 'Originalaufnahme mit Einwilligung', url: '/api/media/file/original.jpg' }
const captionText = 'WEBVTT\n\n00:00.000 --> 00:04.000\nEine gereinigte Terrasse.'
const video = { id: 2, _status: 'published', verified: true, realProjectConfirmed: true, rightsConfirmed: true, poster: original, transcript: 'Die Kamera zeigt den gereinigten Gartenweg.', url: '/api/project-videos/file/garden.mp4' }
const hook = (collection: string, data: Record<string, unknown>, findByID = vi.fn().mockResolvedValue(original)) => verifyProjectMedia({ collection: { slug: collection }, data, req: { payload: { findByID } } } as unknown as HookArgs)

describe('original project media publication', () => {
  it('allows unreviewed work to remain in draft', async () => {
    const lookup = vi.fn()
    await expect(hook('projects', { _status: 'draft' }, lookup)).resolves.toEqual({ _status: 'draft' })
    expect(lookup).not.toHaveBeenCalled()
  })
  it('rejects generated project cover and before/after photographs', async () => {
    const lookup = vi.fn().mockResolvedValue({ ...original, conceptual: true })
    await expect(hook('projects', { _status: 'published', media: 1 }, lookup)).rejects.toThrow(/Konzeptbilder/)
    await expect(hook('comparisons', { _status: 'published', before: 1, after: 1 }, lookup)).rejects.toThrow(/Konzeptbilder/)
  })
  it('requires real-project and rights confirmation for video publication', async () => {
    await expect(hook('project-videos', { ...video, rightsConfirmed: false })).rejects.toThrow(/Nutzungsrechte/)
    await expect(hook('project-videos', { ...video, poster: 1 })).resolves.toBeDefined()
  })
  it('requires captions when a video contains speech', async () => {
    await expect(hook('project-videos', { ...video, poster: 1, containsSpeech: true })).rejects.toThrow(/Untertitel/)
    await expect(hook('project-videos', { ...video, poster: 1, containsSpeech: true, captionsVtt: captionText })).resolves.toBeDefined()
  })
  it('rejects unapproved videos linked to a published project', async () => {
    const lookup = vi.fn().mockImplementation(async ({ collection }) => collection === 'media' ? original : { ...video, _status: 'draft' })
    await expect(hook('projects', { _status: 'published', media: 1, videos: [2] }, lookup)).rejects.toThrow(/Projektvideos/)
  })
  it('requires an accessible description of the video sequence', async () => {
    await expect(hook('project-videos', { ...video, poster: 1, transcript: ' ' })).rejects.toThrow(/Textbeschreibung/)
  })
})

describe('public project media rendering', () => {
  it('never substitutes a concept image for an original photograph', () => {
    expect(originalPhoto(original)).toEqual(original)
    expect(originalPhoto({ ...original, conceptual: true })).toBeUndefined()
    expect(originalPhoto(1)).toBeUndefined()
  })
  it('only renders published approved videos with an original poster', () => {
    expect(publishedVideo(video)).toBe(true)
    expect(publishedVideo({ ...video, _status: 'draft' })).toBe(false)
    expect(publishedVideo({ ...video, poster: { ...original, conceptual: true } })).toBe(false)
    expect(publishedVideo({ ...video, rightsConfirmed: false })).toBe(false)
  })
})

describe('video file and captions validation', () => {
  const upload = (mimetype: string, data: Buffer, size = data.length) => validateVideoUpload({ data: {}, req: { file: { data, mimetype, size, name: 'test.mp4' } } } as unknown as Parameters<typeof validateVideoUpload>[0])
  it('rejects an HTML file labelled as a video', () => {
    expect(() => upload('video/mp4', Buffer.from('<html>not a video</html>'))).toThrow(/Videodatei/)
  })
  it('recognizes supported container headers and enforces the upload limit', () => {
    const mp4 = Buffer.from([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d])
    expect(() => upload('video/mp4', mp4)).not.toThrow()
    expect(() => upload('video/webm', Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0]))).not.toThrow()
    expect(() => upload('video/mp4', mp4, 8 * 1024 * 1024 + 1)).toThrow(/8 MB/)
  })
  it('requires a WebVTT header and actual caption timings', () => {
    expect(validCaptions(captionText)).toBe(true)
    expect(validCaptions('WEBVTT\nA description without timings')).toBe(false)
    expect(validCaptions('<script>not captions</script>')).toBe(false)
  })
})
