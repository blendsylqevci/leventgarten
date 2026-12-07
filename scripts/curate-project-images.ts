import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

// The owner authorized these four category images. Change only media and imageAlt.
const args = process.argv.slice(2)
if (args.some(arg => !['--production', '--confirmed-rights'].includes(arg))) throw new Error('Unbekannte Bildauswahloption.')
if (!args.includes('--confirmed-rights')) throw new Error('Die Freigabe der Originalaufnahmen muss ausdrücklich bestätigt sein.')
const production = args.includes('--production')
const origin = production ? 'https://www.leventgarten.de' : 'http://127.0.0.1:3000'
const reportPath = path.resolve(`.local/real-photo-curation-${production ? 'production' : 'local'}.json`)
const marker = 'levent-real-photo-curation-2026-12-07'
type Doc = Record<string, unknown> & { id: number }
type Selection = { slug: string; imageAlt: string; filename?: string; videoSlug?: string }
type ImageFields = { media: number | null; imageAlt: string | null }
type Entry = {
  slug: string; serviceID: number; before: ImageFields; after: ImageFields;
  preservedFingerprint: string; preservedApprovals: Record<string, unknown>;
  source: { mediaID: number; filename: string; videoID?: number; videoSlug?: string };
  verified: boolean;
}
type Report = { version: 1; curationID: string; origin: string; records: Entry[]; completed: boolean }
const selections: Selection[] = [
  { slug: 'aussenreinigung', filename: 'levent-real-img-0590.webp', imageAlt: 'Gepflasterter Weg zwischen Hecken und Zäunen mit sichtbaren Schläuchen und Reinigungsgeräten.' },
  { slug: 'gartenpflege', videoSlug: 'levent-reel-haus-garten-rundgang', imageAlt: 'Standbild aus einer Originalaufnahme: Garten mit Hecken, Bäumen und gepflastertem Sitzbereich.' },
  { slug: 'baum-und-heckenpflege', videoSlug: 'levent-reel-haus-garten-kurz', imageAlt: 'Standbild aus einer Originalaufnahme: Hecken und Bäume in einem Garten.' },
  { slug: 'objektpflege', videoSlug: 'levent-reel-objekt-aussenbereiche', imageAlt: 'Standbild aus einer Originalaufnahme: Rasenfläche, Pflasterweg und Sitzbereich neben einem Gebäude.' },
]
function assert(condition: unknown, message: string): asserts condition { if (!condition) throw new Error(message) }
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(',')}}`
  return JSON.stringify(value) ?? 'null'
}
function relationID(value: unknown): number | null {
  const id = value && typeof value === 'object' && 'id' in value ? value.id : value
  assert(id == null || typeof id === 'number' && Number.isSafeInteger(id) && id > 0, 'Ungültige Medienverknüpfung.')
  return id == null ? null : id
}
function imageFields(doc: Doc): ImageFields {
  assert(doc.imageAlt == null || typeof doc.imageAlt === 'string', 'Unerwarteter Alternativtext.')
  return { media: relationID(doc.media), imageAlt: doc.imageAlt == null ? null : doc.imageAlt }
}
function preservedFingerprint(doc: Doc) {
  // The timestamp may change; every other field, including status and all gates, must remain identical.
  const unchanged = Object.fromEntries(Object.entries(doc).filter(([key]) => !['media', 'imageAlt', 'updatedAt'].includes(key)))
  return createHash('sha256').update(canonical(unchanged)).digest('hex')
}
function approvals(doc: Doc) {
  return Object.fromEntries(['_status', 'verified', 'capabilityConfirmed', 'qualificationsConfirmed', 'equipmentConfirmed', 'legalConditionsConfirmed'].map(key => [key, doc[key] ?? null]))
}
function originalMedia(doc: Doc) {
  assert(Number.isSafeInteger(doc.id) && doc.id > 0 && doc.conceptual === false && typeof doc.provenance === 'string' && doc.provenance.trim() && typeof doc.alt === 'string' && doc.alt.trim(), 'Ein ausgewähltes Medium ist kein dokumentiertes Originalfoto.')
  assert(typeof doc.filename === 'string' && doc.filename.endsWith('.webp') && doc.mimeType === 'image/webp', 'Eine ausgewählte Webfassung fehlt.')
  assert(typeof doc.width === 'number' && doc.width > 0 && typeof doc.height === 'number' && doc.height > 0, 'Gespeicherte Bildabmessungen fehlen.')
}
function approvedVideo(doc: Doc) {
  assert(doc._status === 'published' && doc.verified === true && doc.realProjectConfirmed === true && doc.rightsConfirmed === true && typeof doc.provenance === 'string' && doc.provenance.trim() && typeof doc.url === 'string' && doc.url, 'Das ausgewählte Originalvideo ist noch nicht geprüft und veröffentlicht.')
}
const credentials: Record<string, string> = production ? {} : { ADMIN_EMAIL: process.env.ADMIN_EMAIL || '', ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '' }
if (production) {
  for (const line of (await readFile('output/vercel-production.env', 'utf8')).split('\n')) {
    const match = /^(ADMIN_EMAIL|ADMIN_PASSWORD)=(.*)$/.exec(line)
    if (match) credentials[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2')
  }
}
assert(credentials.ADMIN_EMAIL && credentials.ADMIN_PASSWORD, 'CMS-Zugangsdaten fehlen.')
let token = ''
async function api(route: string, method = 'GET', data?: Record<string, unknown>) {
  const response = await fetch(`${origin}/api/${route}`, {
    method, redirect: 'error', headers: { Origin: origin, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(data ? { 'Content-Type': 'application/json' } : {}) },
    body: data ? JSON.stringify(data) : undefined,
  })
  assert(response.ok, `CMS ${method} ${route.split('?')[0]}: HTTP ${response.status}`)
  return response.json()
}
async function unique(collection: 'services' | 'project-videos' | 'media', field: 'slug' | 'filename', value: string) {
  const result = await api(`${collection}?where[${field}][equals]=${encodeURIComponent(value)}&depth=0&limit=2${collection === 'media' ? '' : '&draft=true'}`)
  assert(result.docs.length === 1, `Datensatz fehlt oder ist mehrdeutig: ${value}`)
  return result.docs[0] as Doc
}
async function verifyImageFile(doc: Doc) {
  let url: URL
  try { url = new URL(String(doc.url), origin) } catch { throw new Error('Ungültiger Medienpfad.') }
  assert(url.origin === origin && url.pathname.startsWith('/api/media/file/'), 'Unerwarteter Medienpfad; Zugangsdaten wurden nicht weitergegeben.')
  const response = await fetch(url, { redirect: 'error', headers: { Authorization: `Bearer ${token}` } })
  assert(response.ok && response.headers.get('content-type')?.startsWith('image/webp'), 'Ausgewähltes Bild ist nicht abrufbar.')
  const stored = Buffer.from(await response.arrayBuffer())
  assert(stored.length > 0 && stored.length === doc.filesize && stored.length < 4_300_000, 'Gespeicherte Bildgröße ist ungültig.')
  const metadata = await sharp(stored).metadata()
  const decoded = await sharp(stored).raw().toBuffer({ resolveWithObject: true })
  assert(metadata.format === 'webp' && (metadata.pages ?? 1) === 1 && !metadata.exif && !metadata.xmp && !metadata.iptc && !metadata.orientation && metadata.width === doc.width && metadata.height === doc.height && decoded.info.width === doc.width && decoded.info.height === doc.height, 'Ausgewähltes Bild besteht die Dekodierprüfung nicht.')
}
let report: Report = { version: 1, curationID: marker, origin, records: [], completed: false }
try {
  const previous = JSON.parse(await readFile(reportPath, 'utf8')) as Report
  assert(previous.version === 1 && previous.curationID === marker && previous.origin === origin && Array.isArray(previous.records), 'Bildauswahlbericht passt nicht zum Ziel.')
  assert(previous.records.length <= selections.length && new Set(previous.records.map(record => record.slug)).size === previous.records.length && previous.records.every(record => selections.some(selection => selection.slug === record.slug)), 'Bildauswahlbericht enthält unerwartete Datensätze.')
  report = { ...previous, completed: false }
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
}
async function saveReport() {
  await mkdir(path.dirname(reportPath), { recursive: true })
  const temporary = `${reportPath}.tmp`
  await writeFile(temporary, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 })
  await rename(temporary, reportPath)
}
const plans: { selection: Selection; service: Doc; media: Doc; video?: Doc; entry: Entry }[] = []
try {
  const login = await api('users/login', 'POST', { email: credentials.ADMIN_EMAIL, password: credentials.ADMIN_PASSWORD })
  token = login.token
  assert(token && login.user?.role === 'admin', 'Für diese freigegebene Bildauswahl ist ein CMS-Administratorkonto erforderlich.')
  // Resolve and validate all four destinations and their original images before any CMS write.
  for (const selection of selections) {
    const service = await unique('services', 'slug', selection.slug)
    assert(service._status === 'draft' || service._status === 'published', 'Unerwarteter Veröffentlichungsstand der Leistung.')
    if (production) assert(service._status === 'published' && service.verified === true && service.capabilityConfirmed === true, `Leistung ist noch nicht veröffentlicht und freigegeben: ${selection.slug}`)
    let video: Doc | undefined
    let media: Doc
    if (selection.videoSlug) {
      video = await unique('project-videos', 'slug', selection.videoSlug)
      approvedVideo(video)
      const posterID = relationID(video.poster)
      assert(posterID, 'Vorschaubild des Originalvideos fehlt.')
      media = await api(`media/${posterID}?depth=0`) as Doc
      assert(media.id === posterID, 'Vorschaubild verweist auf eine andere Medien-ID.')
    } else {
      assert(selection.filename, 'Ausgewählte Bilddatei fehlt.')
      media = await unique('media', 'filename', selection.filename)
    }
    originalMedia(media)
    if (selection.filename) assert(media.provenance && String(media.provenance).startsWith('levent-real-photos-2026-12-07.'), 'Das ausgewählte Foto stammt nicht aus dem bestätigten Import.')
    else assert(media.filename === `${selection.videoSlug}.webp` && String(media.provenance).startsWith('Levent-Reels-Import 2026-12-07.'), 'Das ausgewählte Standbild stammt nicht aus dem bestätigten Videoimport.')
    await verifyImageFile(media)
    const before = imageFields(service)
    const after = { media: media.id, imageAlt: selection.imageAlt }
    const source = { mediaID: media.id, filename: String(media.filename), ...(video ? { videoID: video.id, videoSlug: selection.videoSlug } : {}) }
    let entry = report.records.find(record => record.slug === selection.slug)
    if (entry) {
      assert(entry.serviceID === service.id && canonical(entry.after) === canonical(after) && canonical(entry.source) === canonical(source), `Ziel oder ausgewähltes Original wurde verändert: ${selection.slug}`)
      assert(entry.preservedFingerprint === preservedFingerprint(service) && canonical(entry.preservedApprovals) === canonical(approvals(service)), `Andere Leistungsinhalte wurden zwischenzeitlich geändert: ${selection.slug}`)
      assert(canonical(before) === canonical(entry.before) || canonical(before) === canonical(entry.after), `Die Bildauswahl wurde zwischenzeitlich redaktionell verändert: ${selection.slug}`)
    } else {
      entry = { slug: selection.slug, serviceID: service.id, before, after, source, preservedFingerprint: preservedFingerprint(service), preservedApprovals: approvals(service), verified: false }
      report.records.push(entry)
    }
    plans.push({ selection, service, media, video, entry })
  }
  assert(plans.length === 4 && report.records.length === 4, 'Bildauswahl ist unvollständig.')
  // Retain the original before values permanently, including after an interrupted run.
  await saveReport()
  for (const { selection, service, media, video, entry } of plans) {
    const current = await api(`services/${service.id}?depth=0&draft=true`) as Doc
    assert(current.id === service.id && preservedFingerprint(current) === entry.preservedFingerprint && (canonical(imageFields(current)) === canonical(entry.before) || canonical(imageFields(current)) === canonical(entry.after)), `Leistung wurde seit der Vorprüfung geändert: ${selection.slug}`)
    const savedMedia = await api(`media/${media.id}?depth=0`) as Doc
    assert(canonical(savedMedia) === canonical(media), 'Ausgewähltes Original wurde seit der Vorprüfung geändert.')
    if (video) {
      const savedVideo = await api(`project-videos/${video.id}?depth=0&draft=true`) as Doc
      approvedVideo(savedVideo)
      assert(canonical(savedVideo) === canonical(video), 'Video wurde seit der Vorprüfung geändert.')
    }
    entry.verified = false
    await saveReport()
    if (canonical(imageFields(current)) !== canonical(entry.after)) {
      // Preserve draft status locally. No status or approval field is submitted in this patch.
      const draft = service._status === 'draft'
      const response = await api(`services/${service.id}?depth=0&draft=${draft}&overrideLock=false`, 'PATCH', { media: entry.after.media, imageAlt: entry.after.imageAlt })
      assert(response.doc?.id === service.id && canonical(imageFields(response.doc)) === canonical(entry.after) && preservedFingerprint(response.doc) === entry.preservedFingerprint, `Speicherantwort weicht von der freigegebenen Bildänderung ab: ${selection.slug}`)
    }
    const persisted = await api(`services/${service.id}?depth=0&draft=true`) as Doc
    assert(persisted.id === service.id && canonical(imageFields(persisted)) === canonical(entry.after) && preservedFingerprint(persisted) === entry.preservedFingerprint && canonical(approvals(persisted)) === canonical(entry.preservedApprovals), `Gespeicherte Leistung oder Freigaben stimmen nicht überein: ${selection.slug}`)
    if (production) {
      const published = await api(`services/${service.id}?depth=0`) as Doc
      assert(published._status === 'published' && canonical(imageFields(published)) === canonical(entry.after) && preservedFingerprint(published) === entry.preservedFingerprint, `Veröffentlichtes Kategoriebild stimmt nicht überein: ${selection.slug}`)
    }
    entry.verified = true
    await saveReport()
    console.log(JSON.stringify({ service: selection.slug, mediaID: media.id, savedAndVerified: true, approvalsPreserved: true }))
  }
  report.completed = report.records.every(entry => entry.verified)
  assert(report.completed, 'Die Bildauswahl wurde nicht vollständig geprüft.')
  await saveReport()
  console.log(JSON.stringify({ completed: true, origin, services: report.records.length }))
} finally {
  if (token) await api('users/logout', 'POST', {}).catch(() => undefined)
}
