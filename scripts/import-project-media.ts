import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { mkdir, readFile, realpath, rename, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import sharp from 'sharp'

/** Creates local drafts only. Never updates/deletes a CMS record or grants an approval. */
const importID = 'levent-original-project-media-v1'
const root = process.cwd()
const sourceDir = path.resolve(root, 'Levent Punimet')
const webDir = path.resolve(root, 'Levent Punimet - Web')
const reportPath = path.resolve(root, '.local/project-media-import.json')
const photoIDs = ['0539', '0540', '0564', '0590', '0630', '0631', '0632', '0633', '0634', '0635'] as const
type PhotoID = typeof photoIDs[number]
type Collection = 'media' | 'project-videos' | 'comparisons' | 'projects'
type Data = Record<string, unknown>
type Asset = { filename: string; buffer: Buffer; sha256: string; source: string; sourceSha256: string; alt: string; service: string }
type Upload = { data: Buffer; name: string; mimetype: string; size: number }
type StoredFile = { filename: string; bytes: number; sha256: string; mimeType: string; width?: number; height?: number }
type RecordEntry = { collection: Collection; key: string; id: number; data: Data; fingerprint: string; fileSha256?: string; storedFile?: StoredFile; verification: 'pending' | 'verified'; service: string; source: string[] }
type Report = {
  importID: string; version: 1; startedAt: string; updatedAt: string; completed: boolean
  manifests: { photos: string; video: string; photoCount: number; videoCount: number; posterSha256: string }
  services: Record<string, number>; records: RecordEntry[]
  counts?: Record<string, number>; lastRun?: { created: number; reused: number }; error?: string
}
type PhotoManifest = { files: Array<{
  source: string; sourceBytes: number; sourceSha256: string
  comparisonRole?: string; comparisonPartner?: string; pairingConfirmedByUser?: boolean
  variants: Array<{ file: string; bytes: number; sha256: string; format: string; exifRemoved: boolean }>
}> }
type VideoManifest = { source: string; sourceBytes: number; sourceSha256: string; output: string; bytes: number; sha256: string; poster: string; posterBytes: number; posterFrameSeconds: number; trimmed: boolean; sourceUnchanged: boolean }

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function assertLocalTarget() {
  const site = new URL(process.env.SITE_URL || 'http://invalid.invalid')
  const database = new URL(process.env.DATABASE_URL || 'postgres://invalid.invalid/invalid')
  const loopback = (hostname: string) => ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
  assert(process.env.LOCAL_PREVIEW === 'true' && loopback(site.hostname) && ['http:', 'https:'].includes(site.protocol), 'Nur die ausdrücklich aktivierte lokale Vorschau ist zulässig.')
  assert(!process.env.VERCEL && process.env.SITE_LIVE !== 'true', 'Veröffentlichte oder Vercel-Umgebungen sind ausgeschlossen.')
  assert(['postgres:', 'postgresql:'].includes(database.protocol) && loopback(database.hostname) && database.port === '55432' && database.pathname === '/levent_garten', 'Der Import ist ausschließlich für die lokale Datenbank auf Port 55432 bestimmt.')
  assert(![...database.searchParams.keys()].some(key => ['host', 'hostaddr', 'port', 'dbname'].includes(key.toLowerCase())), 'Datenbank-Parameter dürfen das lokale Ziel nicht überschreiben.')
  assert(process.env.NODE_ENV === 'production', 'Mit NODE_ENV=production ausführen, damit Payload keine automatische Schemaänderung startet.')
  assert(!process.env.S3_BUCKET, 'Externer Dateispeicher ist bei diesem lokalen Import ausgeschlossen.')
}

const hash = (value: Buffer | string) => createHash('sha256').update(value).digest('hex')
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(',')}}`
  return JSON.stringify(value) ?? 'null'
}
function projection(actual: unknown, expected: unknown): unknown {
  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length ? expected.map((item, i) => projection(actual[i], item)) : actual
  if (expected && typeof expected === 'object') return Object.fromEntries(Object.entries(expected).map(([key, value]) => [key, projection((actual as Data | undefined)?.[key], value)]))
  return actual
}
async function checkedFile(directory: string, relative: string, bytes: number, sha256?: string): Promise<string> {
  assert(Number.isSafeInteger(bytes) && bytes > 0, `Ungültige Dateigröße: ${relative}`)
  if (sha256) assert(/^[a-f0-9]{64}$/.test(sha256), `Ungültige Prüfsumme: ${relative}`)
  const base = await realpath(directory)
  const filename = await realpath(path.resolve(directory, relative))
  assert(filename.startsWith(`${base}${path.sep}`), `Datei liegt außerhalb des vorgesehenen Ordners: ${relative}`)
  const info = await stat(filename)
  assert(info.isFile() && info.size === bytes, `Dateigröße weicht vom Manifest ab: ${relative}`)
  if (sha256) {
    const digest = createHash('sha256')
    for await (const chunk of createReadStream(filename)) digest.update(chunk)
    assert(digest.digest('hex') === sha256, `Prüfsumme weicht vom Manifest ab: ${relative}`)
  }
  return filename
}
async function saveReport(report: Report) {
  report.updatedAt = new Date().toISOString()
  const temporary = `${reportPath}.${process.pid}.tmp`
  await mkdir(path.dirname(reportPath), { recursive: true })
  await writeFile(temporary, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 })
  await rename(temporary, reportPath)
}

async function verifyStoredUpload(doc: Data, file: Upload, collection: Collection, previous?: StoredFile): Promise<StoredFile> {
  assert(doc.filename === file.name && typeof doc.filesize === 'number' && doc.filesize > 0 && doc.filesize <= 8 * 1024 * 1024, `Ungültiger gespeicherter Dateiname oder Dateiumfang: ${file.name}`)
  assert(doc.mimeType === file.mimetype, `Gespeicherter Medientyp wurde verändert: ${file.name}`)
  const filename = await checkedFile(path.resolve(root, collection === 'media' ? '.local/media' : '.local/project-videos'), file.name, doc.filesize, previous?.sha256)
  const buffer = await readFile(filename)
  const stored: StoredFile = { filename: file.name, bytes: buffer.length, sha256: hash(buffer), mimeType: file.mimetype }
  if (collection === 'media') {
    // Payload re-encodes even static WebP uploads through its animated-image path.
    // Verify the resulting image without requiring lossy encodings to be byte-identical.
    const [input, output] = await Promise.all([sharp(file.data).metadata(), sharp(buffer).metadata()])
    assert(input.format === 'webp' && output.format === 'webp' && (output.pages ?? 1) === 1, `Gespeichertes Bild muss ein statisches WebP sein: ${file.name}`)
    assert(output.width === input.width && output.height === input.height && doc.width === output.width && doc.height === output.height, `Bildabmessungen wurden beim Speichern verändert: ${file.name}`)
    assert(!output.exif && !output.xmp && !output.iptc && !output.orientation, `Das gespeicherte Bild enthält unerwartete Metadaten: ${file.name}`)
    const decoded = await sharp(buffer).raw().toBuffer({ resolveWithObject: true })
    assert(decoded.info.width === input.width && decoded.info.height === input.height, `Das gespeicherte Bild lässt sich nicht vollständig dekodieren: ${file.name}`)
    stored.width = output.width
    stored.height = output.height
  } else {
    assert(buffer.length === file.size && stored.sha256 === hash(file.data), `Die Videodatei wurde beim Speichern verändert: ${file.name}`)
  }
  if (previous) assert(canonical(stored) === canonical(previous), `Die gespeicherte Datei wurde seit dem Import verändert: ${file.name}`)
  return stored
}

const photoAlt: Record<PhotoID, string> = {
  '0539': 'Heller Steinstreifen am Gebäude nach der Reinigung; zugehörige Nachher-Aufnahme zu IMG_0540.',
  '0540': 'Steinstreifen am Gebäude vor der Reinigung; zugehörige Vorher-Aufnahme zu IMG_0539.',
  '0564': 'Gepflasterter Weg vor der Reinigung; zugehörige Vorher-Aufnahme zu IMG_0590.',
  '0590': 'Gepflasterter Weg nach der Reinigung; zugehörige Nachher-Aufnahme zu IMG_0564.',
  '0630': 'Terrasse mit grauen Bodenplatten, Holzbank, Sonnenschirm und Pflanzkübeln; im Original als „BEFORE“ beschriftet.',
  '0631': 'Terrassenplatten mit hellen und dunklen Bereichen neben Holzbank und Sonnenschirm; im Original als „in PROGRES“ beschriftet.',
  '0632': 'Übersicht einer Terrasse mit hellen Bodenplatten, Pflanzkübeln und weißen Kugelleuchten; im Original als „The END“ beschriftet.',
  '0633': 'Graue Fassade mit waagerechter Verkleidung, sichtbaren Belägen und angelehnter Aluminiumleiter.',
  '0634': 'Fensterbereich und graue Fassadenverkleidung mit aufgetragenem Reinigungsschaum über einem Kiesstreifen.',
  '0635': 'Graue Fassade mit hellerer linker Fläche, dunklen Belägen rechts, Fensterreihe und angelehnter Leiter.',
}
const pairs = [
  { slug: 'aussenreinigung-steinstreifen', title: 'Steinstreifen am Gebäude', before: '0540', after: '0539' },
  { slug: 'aussenreinigung-pflasterweg', title: 'Gepflasterter Weg', before: '0564', after: '0590' },
] as const
const projectSlugs = [...pairs.map(pair => pair.slug), 'aussenreinigung-terrasse', 'aussenreinigung-fassade', 'gartenrundgang-baum-hecke']
const videoSlug = 'gartenrundgang-baum-hecke-video'
const provenance = (asset: Asset) => [
  `Vom Auftraggeber für die lokale Website-Vorschau bereitgestellte Originaldatei: ${asset.source}.`,
  `Original-SHA-256: ${asset.sourceSha256}. Webdatei-SHA-256: ${asset.sha256}.`,
  'Nur weboptimiert; vorhandene Schriftzüge und Logos wurden nicht verändert. Die öffentliche Verwendung, Nutzungsrechte und erforderlichen Einwilligungen sind noch nicht geprüft oder freigegeben.',
  `Importkennung: ${importID}.`,
].join('\n')

assertLocalTarget()
const photoManifestBuffer = await readFile(path.join(webDir, 'fotos/photo-manifest.json'))
const videoManifestBuffer = await readFile(path.join(webDir, 'video-manifest.json'))
const photoManifest = JSON.parse(photoManifestBuffer.toString()) as PhotoManifest
const videoManifest = JSON.parse(videoManifestBuffer.toString()) as VideoManifest
assert(Array.isArray(photoManifest.files) && photoManifest.files.length === photoIDs.length, 'Das Fotomanifest muss genau die zehn vorgesehenen Originalfotos enthalten.')
const assets = new Map<PhotoID, Asset>()
const sourceNames = new Set<string>()
for (const id of photoIDs) {
  const expectedSource = `IMG_${id}${Number(id) >= 630 ? ' ' : ''}(Außenrenigung).jpeg`
  const matches = photoManifest.files.filter(entry => entry.source === expectedSource)
  assert(matches.length === 1, `Originaldatei fehlt oder ist doppelt im Manifest: ${expectedSource}`)
  const entry = matches[0]
  sourceNames.add(entry.source)
  await checkedFile(sourceDir, entry.source, entry.sourceBytes, entry.sourceSha256)
  assert(Array.isArray(entry.variants) && entry.variants.length === 3, `Drei optimierte Varianten erwartet: ${entry.source}`)
  assert(new Set(entry.variants.map(variant => variant.file)).size === entry.variants.length, `Doppelte Varianten: ${entry.source}`)
  for (const variant of entry.variants) {
    assert([`aussenreinigung-img-${id}-1600.webp`, `aussenreinigung-img-${id}-800.webp`, `aussenreinigung-img-${id}-1600.avif`].includes(variant.file), `Unerwartete Variante: ${variant.file}`)
    assert(variant.exifRemoved === true, `Entfernung der Metadaten nicht bestätigt: ${variant.file}`)
    await checkedFile(path.join(webDir, 'fotos'), variant.file, variant.bytes, variant.sha256)
  }
  const variant = entry.variants.find(item => item.file === `aussenreinigung-img-${id}-1600.webp`)
  assert(variant?.format === 'webp' && variant.bytes <= 8 * 1024 * 1024, `Optimierte WebP-Datei fehlt oder ist zu groß: ${entry.source}`)
  const buffer = await readFile(path.join(webDir, 'fotos', variant.file))
  assert(buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP', `Ungültiges WebP: ${variant.file}`)
  assets.set(id, { filename: variant.file, buffer, sha256: variant.sha256, source: entry.source, sourceSha256: entry.sourceSha256, alt: photoAlt[id], service: 'aussenreinigung' })
}
assert(sourceNames.size === photoManifest.files.length, 'Das Manifest enthält unerwartete Originalfotos.')
for (const pair of pairs) {
  for (const role of ['before', 'after'] as const) {
    const entry = photoManifest.files.find(item => item.source === assets.get(pair[role])?.source)
    assert(entry?.pairingConfirmedByUser === true && entry.comparisonRole === role && entry.comparisonPartner === assets.get(pair[role === 'before' ? 'after' : 'before'])?.source, `Die bestätigte Vorher-/Nachher-Zuordnung fehlt: ${pair.slug}`)
  }
}
assert(videoManifest.source === 'Levent Punimet/levent oborri punuar ( Bau & hecek).mp4' && videoManifest.output === 'videos/garten-rundgang-720p.mp4' && videoManifest.poster === 'vorschaubilder/garten-rundgang-poster.webp', 'Das Videomanifest verweist auf andere Quelldateien.')
assert(videoManifest.sourceUnchanged === true && videoManifest.trimmed === false && videoManifest.posterFrameSeconds === 20, 'Videoherkunft oder Vorschaubild stimmen nicht mit dem vorgesehenen Import überein.')
await checkedFile(root, videoManifest.source, videoManifest.sourceBytes, videoManifest.sourceSha256)
const videoPath = await checkedFile(webDir, videoManifest.output, videoManifest.bytes, videoManifest.sha256)
const posterPath = await checkedFile(webDir, videoManifest.poster, videoManifest.posterBytes)
const videoBuffer = await readFile(videoPath)
const posterBuffer = await readFile(posterPath)
assert(videoBuffer.length <= 8 * 1024 * 1024 && videoBuffer.subarray(4, 8).toString() === 'ftyp', 'Das optimierte Video muss eine MP4-Datei unter 8 MiB sein.')
assert(posterBuffer.subarray(0, 4).toString() === 'RIFF' && posterBuffer.subarray(8, 12).toString() === 'WEBP', 'Das Videovorschaubild ist keine WebP-Datei.')
const poster: Asset = { filename: path.basename(videoManifest.poster), buffer: posterBuffer, sha256: hash(posterBuffer), source: `${videoManifest.source} (Videostandbild bei 20 Sekunden)`, sourceSha256: videoManifest.sourceSha256, alt: 'Videostandbild mit Rasen, rund geschnittenen Sträuchern, Hecken und Sitzplätzen im Garten.', service: 'baum-und-heckenpflege' }
const uploadFiles = new Map<string, Upload>([...assets.values(), poster].map(asset => [asset.filename, { data: asset.buffer, name: asset.filename, mimetype: 'image/webp', size: asset.buffer.length }]))
uploadFiles.set(path.basename(videoManifest.output), { data: videoBuffer, name: path.basename(videoManifest.output), mimetype: 'video/mp4', size: videoBuffer.length })
const manifests: Report['manifests'] = { photos: hash(photoManifestBuffer), video: hash(videoManifestBuffer), photoCount: assets.size, videoCount: 1, posterSha256: poster.sha256 }
let report: Report
try {
  report = JSON.parse(await readFile(reportPath, 'utf8')) as Report
  assert(report.importID === importID && report.version === 1 && Array.isArray(report.records), 'Ein fremder oder ungültiger Importbericht darf nicht überschrieben werden.')
  assert(canonical(report.manifests) === canonical(manifests), 'Die Quelldateien oder Manifeste haben sich seit dem letzten Import verändert. Zuerst manuell prüfen.')
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  report = { importID, version: 1, startedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), completed: false, manifests, services: {}, records: [] }
}

const { default: config } = await import('../src/payload.config')
const cms: Payload = await getPayload({ config })
let created = 0
let reused = 0
const identity = (collection: Collection, key: string) => `${collection}:${key}`
const existing = new Map<string, Data>()
function assertUnapproved(doc: Data, collection: Collection) {
  if (collection === 'media') return
  assert(doc._status === 'draft' && !doc.verified && !doc.imageRightsConfirmed && !doc.rightsConfirmed && !doc.realProjectConfirmed, 'Ein Datensatz ist bereits freigegeben oder veröffentlicht. Er bleibt unverändert; Import abgebrochen.')
}

async function ensure<C extends Collection>(collection: C, key: string, data: RequiredDataFromCollectionSlug<C>, service: string, source: string[], file?: Upload) {
  assertLocalTarget()
  const serialized = data as Data
  const fingerprint = hash(canonical(serialized))
  const current = existing.get(identity(collection, key))
  if (current) {
    const entry = report.records.find(item => item.collection === collection && item.key === key)
    assert(entry && entry.verification === 'verified' && entry.fingerprint === fingerprint && entry.fileSha256 === (file ? hash(file.data) : undefined), `Der geplante Import weicht vom gespeicherten Datensatz ab: ${key}`)
    reused++
    return entry.id
  }
  // Recheck immediately before create; this script never updates an existing record.
  const duplicates = await cms.find({ collection, depth: 0, draft: collection !== 'media', overrideAccess: true, where: { [collection === 'media' ? 'filename' : 'slug']: { equals: key } }, limit: 1 })
  assert(duplicates.totalDocs === 0, `Zwischenzeitlich angelegter Datensatz: ${key}`)
  const options = { file, depth: 0, overrideAccess: true }
  const result = collection === 'media'
    ? await cms.create({ ...options, collection: 'media', data: data as RequiredDataFromCollectionSlug<'media'> })
    : collection === 'project-videos'
      ? await cms.create({ ...options, collection: 'project-videos', data: data as RequiredDataFromCollectionSlug<'project-videos'>, draft: true })
      : collection === 'comparisons'
        ? await cms.create({ ...options, collection: 'comparisons', data: data as RequiredDataFromCollectionSlug<'comparisons'>, draft: true })
        : await cms.create({ ...options, collection: 'projects', data: data as RequiredDataFromCollectionSlug<'projects'>, draft: true })
  assert(typeof result.id === 'number', `Ungültige gespeicherte ID: ${key}`)
  // Persist ownership immediately: subsequent validation failures can be resumed
  // without treating this script's successfully created record as a foreign collision.
  const entry: RecordEntry = { collection, key, id: result.id, data: serialized, fingerprint, fileSha256: file ? hash(file.data) : undefined, verification: 'pending', service, source }
  report.records.push(entry)
  created++
  await saveReport(report)
  const saved = await cms.findByID({ collection, id: result.id, depth: 0, draft: collection !== 'media', overrideAccess: true })
  assert(canonical(projection(saved, serialized)) === canonical(serialized), `Gespeicherte Inhalte weichen vom Import ab: ${key}`)
  assertUnapproved(saved as unknown as Data, collection)
  if (file) entry.storedFile = await verifyStoredUpload(saved as unknown as Data, file, collection)
  entry.verification = 'verified'
  await saveReport(report)
  console.log(`Entwurf gespeichert: ${collection} / ${key}`)
  return result.id
}

try {
  for (const slug of ['aussenreinigung', 'baum-und-heckenpflege']) {
    const result = await cms.find({ collection: 'services', draft: true, depth: 0, overrideAccess: true, where: { slug: { equals: slug } }, limit: 2 })
    assert(result.totalDocs === 1, `Leistung fehlt oder ist doppelt: ${slug}`)
    if (report.services[slug]) assert(report.services[slug] === result.docs[0].id, `Die Leistung wurde seit dem Import ersetzt: ${slug}`)
    report.services[slug] = result.docs[0].id
  }
  const targets: Array<[Collection, string]> = [
    ...[...assets.values(), poster].map(asset => ['media', asset.filename] as [Collection, string]),
    ['project-videos', videoSlug],
    ...pairs.map(pair => ['comparisons', `${pair.slug}-vergleich`] as [Collection, string]),
    ...projectSlugs.map(slug => ['projects', slug] as [Collection, string]),
  ]
  assert(new Set(report.records.map(item => identity(item.collection, item.key))).size === report.records.length, 'Doppelte Datensätze im Importbericht.')
  assert(report.records.every(item => targets.some(([collection, key]) => item.collection === collection && item.key === key)), 'Der Importbericht enthält fremde Datensätze.')
  // Check every collision and every prior import before the first database write.
  for (const [collection, key] of targets) {
    const result = await cms.find({ collection, depth: 0, draft: collection !== 'media', overrideAccess: true, where: { [collection === 'media' ? 'filename' : 'slug']: { equals: key } }, limit: 2 })
    assert(result.totalDocs <= 1, `Doppelte CMS-Datensätze: ${key}`)
    const current = result.docs[0] as unknown as Data | undefined
    const entry = report.records.find(item => item.collection === collection && item.key === key)
    const expectedFilename = collection === 'media' ? key : collection === 'project-videos' ? path.basename(videoManifest.output) : undefined
    if (collection === 'project-videos') {
      const byFilename = await cms.find({ collection, depth: 0, draft: true, overrideAccess: true, where: { filename: { equals: expectedFilename } }, limit: 2 })
      assert(byFilename.totalDocs === (current ? 1 : 0) && (!current || byFilename.docs[0]?.id === current.id), 'Der Videodateiname wird bereits von einem anderen Datensatz verwendet.')
    }
    if (!current) {
      assert(!entry, `Ein zuvor importierter Datensatz fehlt: ${key}`)
      if (expectedFilename) {
        const uploadPath = path.resolve(root, collection === 'media' ? '.local/media' : '.local/project-videos', expectedFilename)
        const present = await stat(uploadPath).then(() => true).catch((error: NodeJS.ErrnoException) => {
          if (error.code === 'ENOENT') return false
          throw error
        })
        assert(!present, `Eine gleichnamige Datei ohne zugehörigen Importdatensatz ist vorhanden: ${expectedFilename}`)
      }
      continue
    }
    assert(entry && current.id === entry.id, `Vorhandener Datensatz gehört nicht zu diesem Import: ${key}`)
    assertUnapproved(current, collection)
    if (collection !== 'media') {
      const stored = await cms.findByID({ collection, id: entry.id, depth: 0, draft: false, overrideAccess: true })
      assertUnapproved(stored as unknown as Data, collection)
    }
    assert(entry.fingerprint === hash(canonical(entry.data)) && canonical(projection(current, entry.data)) === canonical(entry.data), `Ein importierter Datensatz wurde bearbeitet; unverändert belassen: ${key}`)
    if (expectedFilename) {
      const file = uploadFiles.get(expectedFilename)
      assert(file && entry.fileSha256 === hash(file.data), `Die hochgeladene Quelldatei wurde seit dem Import verändert: ${key}`)
      assert(entry.verification !== 'verified' || entry.storedFile, `Die Prüfdaten der gespeicherten Datei fehlen: ${key}`)
      entry.storedFile = await verifyStoredUpload(current, file, collection, entry.storedFile)
    }
    entry.verification = 'verified'
    existing.set(identity(collection, key), current)
  }
  report.completed = false
  delete report.error
  await saveReport(report)
  const mediaIDs = new Map<PhotoID, number>()
  for (const [id, asset] of assets) {
    mediaIDs.set(id, await ensure('media', asset.filename, { alt: asset.alt, provenance: provenance(asset), conceptual: false }, asset.service, [asset.source], { data: asset.buffer, name: asset.filename, mimetype: 'image/webp', size: asset.buffer.length }))
  }
  const posterID = await ensure('media', poster.filename, { alt: poster.alt, provenance: `${provenance(poster)}\nDas Vorschaubild ist ein Standbild des bereitgestellten Originalvideos.`, conceptual: false }, poster.service, [videoManifest.source], { data: poster.buffer, name: poster.filename, mimetype: 'image/webp', size: poster.buffer.length })
  const videoID = await ensure('project-videos', videoSlug, {
    title: 'Gartenrundgang mit Hecken und Formgehölzen', slug: videoSlug,
    description: 'Ein Rundgang zeigt gepflasterte Wege, Rasenflächen, Hecken, rund geschnittene Gehölze und Sitzbereiche.',
    poster: posterID,
    provenance: `Vom Auftraggeber für die lokale Vorschau bereitgestellt: ${videoManifest.source}. Original-SHA-256: ${videoManifest.sourceSha256}. Webdatei-SHA-256: ${videoManifest.sha256}. Kategorie nach der Zuordnung der Quelldatei: Baum & Hecke. Öffentliche Verwendung, tatsächliche Projektzuordnung, Bild-, Musik- und Tonrechte sowie Einwilligungen sind ungeprüft. Die Tonspur wurde übernommen, aber noch nicht auf Sprache geprüft; containsSpeech=false ist keine Bestätigung der Sprachfreiheit. Importkennung: ${importID}.`,
    transcript: 'Visuelle Beschreibung als Entwurf: Zu Beginn sind ein Metalltor und eine gepflasterte Zufahrt mit einem Gebäude und geschnittenen Gehölzen zu sehen. Im weiteren Rundgang erscheinen Rasenflächen, Hecken, rund geschnittene Sträucher und Sitzplätze. Später sind Terrassenmöbel und geschwungene gepflasterte Wege sichtbar. Vorhandene Schriftzüge und Logos stammen aus der Originalaufnahme. Die Tonspur und gegebenenfalls gesprochene Inhalte wurden noch nicht geprüft; eine Transkription und gegebenenfalls Untertitel stehen aus.',
    realProjectConfirmed: false, rightsConfirmed: false, verified: false, containsSpeech: false, _status: 'draft',
  }, 'baum-und-heckenpflege', [videoManifest.source], { data: videoBuffer, name: path.basename(videoManifest.output), mimetype: 'video/mp4', size: videoBuffer.length })
  const photo = (id: PhotoID) => { const value = mediaIDs.get(id); assert(value, `Foto fehlt: ${id}`); return value }
  const caption = (id: PhotoID, role: string) => `${role} · ${assets.get(id)!.source}`
  for (const pair of pairs) {
    const comparison = await ensure('comparisons', `${pair.slug}-vergleich`, { title: `${pair.title}: vorher und nachher`, slug: `${pair.slug}-vergleich`, description: `Zwei Originalaufnahmen zeigen den Zustand vor und nach der Reinigung. Die Reihenfolge ${assets.get(pair.before)!.source} (vorher) und ${assets.get(pair.after)!.source} (nachher) wurde vom Auftraggeber bestätigt.`, before: photo(pair.before), after: photo(pair.after), imageRightsConfirmed: false, verified: false, _status: 'draft' }, 'aussenreinigung', [assets.get(pair.before)!.source, assets.get(pair.after)!.source])
    await ensure('projects', pair.slug, { title: pair.title, slug: pair.slug, description: 'Zwei zusammengehörige Originalfotos dokumentieren unterschiedliche Zustände der Oberfläche vor und nach der Reinigung.', body: 'Die vom Auftraggeber bestätigte Bildreihenfolge zeigt zuerst den Zustand vor und anschließend den Zustand nach der Reinigung.', media: photo(pair.after), services: [report.services.aussenreinigung], gallery: [{ photo: photo(pair.before), caption: caption(pair.before, 'Vorher') }, { photo: photo(pair.after), caption: caption(pair.after, 'Nachher') }], videos: [], comparison, imageRightsConfirmed: false, verified: false, _status: 'draft' }, 'aussenreinigung', [assets.get(pair.before)!.source, assets.get(pair.after)!.source])
  }
  await ensure('projects', 'aussenreinigung-terrasse', {
    title: 'Terrassenplatten im Bildverlauf', slug: 'aussenreinigung-terrasse', description: 'Drei Originalfotos zeigen die Terrasse in den auf den Bildern beschrifteten Arbeitsschritten.',
    body: 'Die Reihenfolge folgt den bereits im Original enthaltenen Beschriftungen „BEFORE“, „in PROGRES“ und „The END“. Die Fotos zeigen die Plattenfläche und sichtbare Unterschiede während des Bildverlaufs.',
    media: photo('0632'), services: [report.services.aussenreinigung], gallery: [{ photo: photo('0630'), caption: caption('0630', 'Originalbeschriftung: BEFORE') }, { photo: photo('0631'), caption: caption('0631', 'Originalbeschriftung: in PROGRES') }, { photo: photo('0632'), caption: caption('0632', 'Originalbeschriftung: The END') }], videos: [], imageRightsConfirmed: false, verified: false, _status: 'draft',
  }, 'aussenreinigung', ['0630', '0631', '0632'].map(id => assets.get(id as PhotoID)!.source))
  await ensure('projects', 'aussenreinigung-fassade', {
    title: 'Fassadenflächen und Reinigungsdetails', slug: 'aussenreinigung-fassade', description: 'Drei Aufnahmen zeigen graue Fassadenpaneele, eine Leiter und Details der Oberfläche während der Reinigung.',
    body: 'Die Galerie zeigt unterschiedliche Ansichten einer Fassade mit horizontalen Paneelen. Zu sehen sind unter anderem Reinigungsschaum und Bereiche mit unterschiedlicher Helligkeit.',
    media: photo('0633'), services: [report.services.aussenreinigung], gallery: [{ photo: photo('0633'), caption: caption('0633', 'Fassadenansicht') }, { photo: photo('0634'), caption: caption('0634', 'Detail der Fassadenreinigung') }, { photo: photo('0635'), caption: caption('0635', 'Detail der Oberfläche') }], videos: [], imageRightsConfirmed: false, verified: false, _status: 'draft',
  }, 'aussenreinigung', ['0633', '0634', '0635'].map(id => assets.get(id as PhotoID)!.source))
  await ensure('projects', 'gartenrundgang-baum-hecke', {
    title: 'Gartenrundgang mit Hecken und Formgehölzen', slug: 'gartenrundgang-baum-hecke', description: 'Das Video zeigt Hecken, geschnittene Gehölze, Rasenflächen, Gartenwege und Sitzbereiche.',
    body: 'Der Rundgang gibt Einblicke in verschiedene Bereiche des Gartens. Zwischen Wegen und Rasenflächen sind Hecken, rund geschnittene Sträucher und Terrassenmöbel zu sehen.',
    media: posterID, services: [report.services['baum-und-heckenpflege']], gallery: [], videos: [videoID], imageRightsConfirmed: false, verified: false, _status: 'draft',
  }, 'baum-und-heckenpflege', [videoManifest.source])
  assert(report.records.length === 19 && report.records.every(entry => entry.verification === 'verified'), 'Die gespeicherten Datensätze sind unvollständig oder noch nicht vollständig geprüft.')
  report.completed = true
  report.counts = { photos: assets.size, posters: 1, videos: 1, projects: 5, comparisons: 2 }
  report.lastRun = { created, reused }
  await saveReport(report)
  console.log(`Lokaler Import abgeschlossen: ${created} neu, ${reused} unverändert wiederverwendet. 5 Projektentwürfe, 2 bestätigte Bildzuordnungen. Keine Freigabe oder Veröffentlichung.`)
} catch (error) {
  report.completed = false
  report.error = error instanceof Error ? error.message : 'Import fehlgeschlagen.'
  report.lastRun = { created, reused }
  await saveReport(report)
  throw error
} finally {
  await cms.destroy()
}
