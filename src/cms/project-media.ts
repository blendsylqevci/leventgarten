import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, PayloadRequest } from 'payload'

type Relation = number | string | { id: number | string } | null | undefined
const relationID = (value: Relation) => typeof value === 'object' && value ? value.id : value

async function requireOriginalPhoto(value: Relation, req: PayloadRequest) {
  const id = relationID(value)
  if (!id) throw new Error('Bitte ein Originalfoto des realen Projekts auswählen.')
  const photo = await req.payload.findByID({ collection: 'media', id, depth: 0, req })
  if (photo.conceptual !== false || !photo.provenance?.trim()) throw new Error('Projektbilder müssen Originalfotos mit dokumentierten Nutzungsrechten sein. Konzeptbilder sind nicht zulässig.')
}

/** Original imagery and video approval are checked again at project publication. */
export const verifyProjectMedia: CollectionBeforeChangeHook = async ({ data, originalDoc, req, collection }) => {
  const doc = { ...originalDoc, ...data }
  if (doc._status !== 'published') return data
  if (collection.slug === 'projects') {
    await requireOriginalPhoto(doc.media, req)
    for (const item of doc.gallery || []) await requireOriginalPhoto(item.photo, req)
    for (const relation of doc.videos || []) {
      const id = relationID(relation)
      if (!id) continue
      const video = await req.payload.findByID({ collection: 'project-videos', id, depth: 0, req })
      if (video._status !== 'published' || !video.verified || !video.realProjectConfirmed || !video.rightsConfirmed) throw new Error('Projektvideos müssen vor der Projektveröffentlichung geprüft und veröffentlicht sein.')
    }
  }
  if (collection.slug === 'comparisons') {
    await requireOriginalPhoto(doc.before, req)
    await requireOriginalPhoto(doc.after, req)
  }
  if (collection.slug === 'project-videos') {
    if (!doc.realProjectConfirmed || !doc.rightsConfirmed) throw new Error('Bitte reales eigenes Projekt und Nutzungsrechte am Video bestätigen.')
    await requireOriginalPhoto(doc.poster, req)
    if (!doc.transcript?.trim()) throw new Error('Bitte eine verständliche Textbeschreibung des Videoablaufs ergänzen.')
    if (doc.containsSpeech && !validCaptions(doc.captionsVtt)) throw new Error('Videos mit Sprache benötigen deutsche Untertitel im WebVTT-Format.')
  }
  return data
}

export function validCaptions(value: unknown): boolean {
  return typeof value === 'string' && /^WEBVTT(?:\r?\n|$)/.test(value.trimStart()) && /\d{2}:\d{2}(?::\d{2})?\.\d{3}\s+-->\s+\d{2}:\d{2}(?::\d{2})?\.\d{3}/.test(value)
}

export const validateVideoUpload: CollectionBeforeValidateHook = ({ data, req }) => {
  if (req.file) {
    const file = req.file
    const mp4 = file.mimetype === 'video/mp4' && file.data.subarray(4, 8).toString('ascii') === 'ftyp'
    const webm = file.mimetype === 'video/webm' && file.data.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))
    if (!mp4 && !webm) throw new Error('Bitte eine gültige MP4- oder WebM-Videodatei hochladen.')
    if (file.size > 8 * 1024 * 1024) throw new Error('Bitte das Projektvideo für das Web auf höchstens 8 MB optimieren.')
  }
  if (data?.captionsVtt && !validCaptions(data.captionsVtt)) throw new Error('Untertitel müssen gültigen WebVTT-Kopf und Zeitmarken enthalten.')
  return data
}
