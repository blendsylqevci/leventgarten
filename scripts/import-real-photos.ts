import { createHash } from 'node:crypto'
import { mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp, { type Metadata } from 'sharp'

// Import only the owner's approved project photography through normal CMS access checks.
const args = process.argv.slice(2)
const allowedArgs = new Set(['--production', '--confirmed-rights', '--publish', '--check-only'])
if (args.some(arg => !allowedArgs.has(arg))) throw new Error('Unbekannte Importoption.')
if (!args.includes('--confirmed-rights')) throw new Error('Die Freigabe der Originalaufnahmen muss ausdrücklich bestätigt sein.')
const production = args.includes('--production')
const publish = args.includes('--publish')
const checkOnly = args.includes('--check-only')
const origin = production ? 'https://www.leventgarten.de' : 'http://127.0.0.1:3000'
const sourceDir = path.resolve('Levent Punimet')
const webDir = path.resolve('Levent Punimet - Web/fotos')
const marker = 'levent-real-photos-2026-12-07'
const reportPath = path.resolve(`.local/real-photos-import-${production ? 'production' : 'local'}.json`)
const photoIDs = ['0539', '0540', '0564', '0590', '0630', '0631', '0632', '0633', '0634', '0635'] as const
type PhotoID = typeof photoIDs[number]
type Doc = Record<string, unknown> & { id: number }
type Collection = 'media' | 'projects'
type Data = Record<string, unknown>
type Variant = { file: string; bytes: number; sha256: string; width: number; height: number; format: string; exifRemoved: boolean }
type Manifest = { files: { source: string; sourceBytes: number; sourceSha256: string; sourceWidth: number; sourceHeight: number; category: string; comparisonRole?: string; comparisonPartner?: string; pairingConfirmedByUser?: boolean; variants: Variant[] }[] }
type Asset = { id: PhotoID; source: string; sourceSha256: string; buffer: Buffer; width: number; height: number; sha256: string; filename: string }
type Entry = { collection: Collection; id: number; key: string; fingerprint: string; verified: boolean; published?: boolean; storedSha256?: string }
type Report = { version: 1; importID: string; origin: string; manifestSha256: string; records: Entry[]; completed: boolean }
const hash = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')
function assert(condition: unknown, message: string): asserts condition { if (!condition) throw new Error(message) }
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(',')}}`
  return JSON.stringify(value) ?? 'null'
}
async function checkedFile(directory: string, name: string, bytes: number, digest: string): Promise<Buffer> {
  const base = await realpath(directory), filename = await realpath(path.resolve(directory, name))
  assert(filename.startsWith(`${base}${path.sep}`), 'Datei liegt außerhalb des vorgesehenen Medienordners.')
  const buffer = await readFile(filename)
  assert(buffer.length === bytes && hash(buffer) === digest, `Dateiprüfung fehlgeschlagen: ${name}`)
  return buffer
}
function imageHasMetadata(metadata: Metadata) {
  return Boolean(metadata.exif || metadata.xmp || metadata.iptc || metadata.orientation)
}

const captions: Record<PhotoID, string> = {
  '0539': 'Steinbeet und angrenzender Pflasterweg.',
  '0540': 'Detailansicht am Gebäude.',
  '0564': 'Pflasterweg vor der Reinigung.',
  '0590': 'Pflasterweg nach der Reinigung.',
  '0630': 'Terrassenansicht aus der Originaldokumentation.',
  '0631': 'Einblick in die Arbeiten auf einer Terrasse.',
  '0632': 'Terrasse mit Pflanzkübeln und Sitzbereich.',
  '0633': 'Fassade und Fensterreihe während der Arbeiten.',
  '0634': 'Detailansicht an der Fensterfront.',
  '0635': 'Außenansicht mit Fensterfront und Leiter.',
}
const alt: Record<PhotoID, string> = {
  '0539': 'Detail eines Steinbeets neben einer blauen Fensterfront und einem gepflasterten Weg.',
  '0540': 'Helle Steine entlang einer blauen Fensterfront mit angrenzender Pflasterkante.',
  '0564': 'Nasser Pflasterweg zwischen Hecken und Zäunen mit sichtbaren Verschmutzungen.',
  '0590': 'Gepflasterter Weg zwischen Hecken und Zäunen mit sichtbaren Schläuchen und Reinigungsgeräten.',
  '0630': 'Terrasse mit Bodenplatten, einer Holzbank, Pflanzkübeln und dem eingeblendeten Wort BEFORE.',
  '0631': 'Terrasse mit Bodenplatten, Holzbank und Pflanzkübeln; die Aufnahme ist mit in PROGRES beschriftet.',
  '0632': 'Terrasse mit hellen Bodenplatten, Pflanzkübeln und geschlossenem Sonnenschirm; oben steht The END.',
  '0633': 'Graue Gebäudefassade mit sichtbaren Ablagerungen, Fensterreihe und angelehnter Leiter.',
  '0634': 'Nahaufnahme einer Fensterfront und grauen Fassadenfläche mit sichtbaren Wassertropfen.',
  '0635': 'Graue Gebäudefassade mit Fensterfront und angelehnter Leiter.',
}
const projects: { slug: string; title: string; description: string; body: string; cover: PhotoID; photos: PhotoID[] }[] = [
  { slug: 'levent-foto-steinstreifen', title: 'Steinbeet an der Fassade', description: 'Zwei Originalaufnahmen zeigen das Steinbeet und die angrenzende Pflasterkante.', body: 'Die Aufnahmen zeigen denselben Steinstreifen entlang des Gebäudes. Die Galerie stellt den Zustand vor und nach der Reinigung gegenüber.', cover: '0539', photos: ['0540', '0539'] },
  { slug: 'levent-foto-pflasterweg', title: 'Pflasterweg zwischen Hecken', description: 'Originalfotos dokumentieren den Pflasterweg vor und nach der Reinigung.', body: 'Die beiden Aufnahmen zeigen denselben gepflasterten Weg. In der Galerie sind die sichtbaren Unterschiede der Steinflächen vor und nach der Reinigung zu sehen.', cover: '0590', photos: ['0564', '0590'] },
  { slug: 'levent-foto-terrasse', title: 'Terrasse mit Pflanzkübeln', description: 'Drei Originalaufnahmen geben Einblicke in die Arbeiten auf einer Terrasse.', body: 'Die Fotos zeigen Terrassenplatten, Sitzbereich und Pflanzkübel aus unterschiedlichen Blickwinkeln. Die ursprünglichen Bildbeschriftungen sind erhalten.', cover: '0632', photos: ['0630', '0631', '0632'] },
  { slug: 'levent-foto-fassade', title: 'Fassade und Fensterfront', description: 'Ansichten und Details einer grauen Fassadenverkleidung während der Arbeiten.', body: 'Die Bilder zeigen waagerechte Fassadenpaneele, Fensterbereiche und eine angelehnte Leiter. Die Originalaufnahmen dokumentieren auch sichtbare Ablagerungen und Wassertropfen.', cover: '0635', photos: ['0633', '0634', '0635'] },
]

async function main() {
  // Verify every source and every supplied derivative before authentication or writes.
  const manifestBuffer = await readFile(path.join(webDir, 'photo-manifest.json'))
  const manifest = JSON.parse(manifestBuffer.toString()) as Manifest
  assert(Array.isArray(manifest.files) && manifest.files.length === photoIDs.length, 'Das Manifest muss genau die zehn vorgesehenen Originalfotos enthalten.')
  const assets = new Map<PhotoID, Asset>()
  const seenSources = new Set<string>()
  for (const id of photoIDs) {
    const source = `IMG_${id}${Number(id) >= 630 ? ' ' : ''}(Außenrenigung).jpeg`
    const entries = manifest.files.filter(file => file.source === source)
    assert(entries.length === 1, `Originaldatei fehlt oder ist doppelt: ${source}`)
    const entry = entries[0]
    assert(entry.category === 'aussenreinigung', `Unerwartete Kategorie: ${source}`)
    seenSources.add(source)
    const original = await checkedFile(sourceDir, source, entry.sourceBytes, entry.sourceSha256)
    const originalMetadata = await sharp(original).metadata()
    assert(originalMetadata.width === entry.sourceWidth && originalMetadata.height === entry.sourceHeight, `Originalabmessungen stimmen nicht überein: ${source}`)
    assert(Array.isArray(entry.variants) && entry.variants.length === 3, `Drei Webfassungen erwartet: ${source}`)
    const filenames = [`aussenreinigung-img-${id}-1600.webp`, `aussenreinigung-img-${id}-800.webp`, `aussenreinigung-img-${id}-1600.avif`]
    assert(new Set(entry.variants.map(variant => variant.file)).size === filenames.length, `Doppelte Webfassung: ${source}`)
    for (const variant of entry.variants) {
      assert(filenames.includes(variant.file) && variant.exifRemoved, `Unerwartete oder ungeprüfte Webfassung: ${source}`)
      const buffer = await checkedFile(webDir, variant.file, variant.bytes, variant.sha256)
      const metadata = await sharp(buffer).metadata()
      // Sharp reports AVIF's container as heif; the compression field distinguishes AV1.
      const correctFormat = variant.format === 'avif' ? metadata.format === 'heif' && metadata.compression === 'av1' : metadata.format === variant.format
      assert(correctFormat && metadata.width === variant.width && metadata.height === variant.height && (metadata.pages ?? 1) === 1 && !imageHasMetadata(metadata), `Bildformat, Abmessungen oder Metadaten fehlerhaft: ${variant.file}`)
      const decoded = await sharp(buffer).raw().toBuffer({ resolveWithObject: true })
      assert(decoded.info.width === variant.width && decoded.info.height === variant.height, `Bild konnte nicht vollständig dekodiert werden: ${variant.file}`)
      if (variant.file === filenames[0]) {
        assert(buffer.length < 4_300_000, `Bild überschreitet die Uploadgrenze: ${variant.file}`)
        assets.set(id, { id, source, sourceSha256: entry.sourceSha256, buffer, width: variant.width, height: variant.height, sha256: variant.sha256, filename: `levent-real-img-${id}.webp` })
      }
    }
  }
  assert(seenSources.size === photoIDs.length && assets.size === photoIDs.length, 'Die geprüfte Bildauswahl ist unvollständig.')
  for (const [before, after] of [['0540', '0539'], ['0564', '0590']] as const) {
    for (const [id, partner, role] of [[before, after, 'before'], [after, before, 'after']] as const) {
      const entry = manifest.files.find(file => file.source === assets.get(id)!.source)!
      assert(entry.pairingConfirmedByUser && entry.comparisonRole === role && entry.comparisonPartner === assets.get(partner)!.source, 'Die bestätigte Zuordnung der Vergleichsfotos fehlt.')
    }
  }
  const manifestSha256 = hash(manifestBuffer)
  let report: Report = { version: 1, importID: marker, origin, manifestSha256, records: [], completed: false }
  try {
    const previous = JSON.parse(await readFile(reportPath, 'utf8')) as Report
    assert(previous.version === 1 && previous.importID === marker && previous.origin === origin && previous.manifestSha256 === manifestSha256 && Array.isArray(previous.records), 'Importbericht passt nicht zu Ziel oder Originaldateien.')
    report = { ...previous, completed: false }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
  if (checkOnly) {
    console.log(JSON.stringify({ checked: true, photos: assets.size, variants: assets.size * 3, projects: projects.length, bytes: [...assets.values()].reduce((sum, asset) => sum + asset.buffer.length, 0), cmsAccessed: false }))
    return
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
  async function api(route: string, method = 'GET', data?: Data | FormData) {
    const form = data instanceof FormData
    const response = await fetch(`${origin}/api/${route}`, {
      method, redirect: 'error', headers: { Origin: origin, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(!form && data ? { 'Content-Type': 'application/json' } : {}) },
      body: data ? form ? data : JSON.stringify(data) : undefined,
    })
    assert(response.ok, `CMS ${method} ${route.split('?')[0]}: HTTP ${response.status}`)
    return response.json()
  }
  async function saveReport() {
    await mkdir(path.dirname(reportPath), { recursive: true })
    const temporary = `${reportPath}.tmp`
    await writeFile(temporary, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 })
    await rename(temporary, reportPath)
  }
  const relationID = (value: unknown) => value && typeof value === 'object' && 'id' in value ? value.id : value
  function contentProjection(doc: Doc, data: Data): Data {
    const result = Object.fromEntries(Object.keys(data).filter(key => !['_status', 'verified', 'imageRightsConfirmed'].includes(key)).map(key => [key, doc[key]]))
    if ('media' in result) result.media = relationID(result.media)
    if ('services' in result) result.services = (result.services as unknown[]).map(relationID)
    if ('videos' in result) result.videos = (result.videos as unknown[]).map(relationID)
    if ('gallery' in result) result.gallery = (result.gallery as { photo: unknown; caption: string }[]).map(item => ({ photo: relationID(item.photo), caption: item.caption }))
    return result
  }
  async function ensure(collection: Collection, key: string, data: Data, asset?: Asset) {
    const keyField = collection === 'media' ? 'filename' : 'slug'
    const expected = Object.fromEntries(Object.entries(data).filter(([key]) => !['_status', 'verified', 'imageRightsConfirmed'].includes(key)))
    const fingerprint = hash(canonical(expected))
    const found = await api(`${collection}?where[${keyField}][equals]=${encodeURIComponent(key)}&depth=0&limit=2`)
    assert(found.docs.length <= 1, `Mehrdeutiger Datensatz: ${key}`)
    let doc: Doc | undefined = found.docs[0]
    let entry = report.records.find(record => record.collection === collection && record.key === key)
    if (doc) {
      assert(entry?.id === doc.id && entry.fingerprint === fingerprint, `Vorhandener Datensatz gehört nicht unverändert zu diesem Import: ${key}`)
      assert(canonical(contentProjection(doc, data)) === canonical(expected), `Bearbeiteter Datensatz bleibt unverändert: ${key}`)
    } else {
      assert(!entry, `Ein zuvor gespeicherter Datensatz fehlt: ${key}`)
      let input: Data | FormData = data
      if (asset) {
        input = new FormData()
        input.append('_payload', JSON.stringify(data))
        input.append('file', new Blob([new Uint8Array(asset.buffer)], { type: 'image/webp' }), asset.filename)
      }
      doc = (await api(collection, 'POST', input)).doc as Doc
      assert(Number.isSafeInteger(doc.id) && doc.id > 0, `Ungültige gespeicherte ID: ${key}`)
      entry = { collection, id: doc.id, key, fingerprint, verified: false }
      report.records.push(entry)
      await saveReport()
    }
    assert(entry, `Importnachweis fehlt: ${key}`)
    entry.verified = false
    await saveReport()
    doc = await api(`${collection}/${doc.id}?depth=0`) as Doc
    assert(doc.id === entry.id && canonical(contentProjection(doc, data)) === canonical(expected), `Gespeicherte Inhalte stimmen nicht überein: ${key}`)
    if (asset) {
      const url = new URL(String(doc.url), origin)
      assert(url.origin === origin && url.pathname.startsWith('/api/media/file/'), 'Unerwarteter Medienpfad; Zugangsdaten wurden nicht weitergegeben.')
      const response = await fetch(url, { redirect: 'error', headers: { Authorization: `Bearer ${token}` } })
      assert(response.ok && response.headers.get('content-type')?.startsWith('image/webp'), `Gespeichertes Bild nicht abrufbar: ${key}`)
      const stored = Buffer.from(await response.arrayBuffer())
      assert(stored.length > 0 && stored.length === doc.filesize && stored.length < 4_300_000, `Gespeicherte Bildgröße ist ungültig: ${key}`)
      const metadata = await sharp(stored).metadata()
      const decoded = await sharp(stored).raw().toBuffer({ resolveWithObject: true })
      assert(metadata.format === 'webp' && (metadata.pages ?? 1) === 1 && !imageHasMetadata(metadata) && metadata.width === asset.width && metadata.height === asset.height && decoded.info.width === asset.width && decoded.info.height === asset.height && doc.width === asset.width && doc.height === asset.height, `Gespeichertes Bild besteht die Dekodierprüfung nicht: ${key}`)
      if (entry.storedSha256) assert(entry.storedSha256 === hash(stored), `Gespeichertes Bild wurde zwischenzeitlich verändert: ${key}`)
      entry.storedSha256 = hash(stored)
    }
    entry.verified = true
    await saveReport()
    return { doc, entry }
  }

  try {
    const login = await api('users/login', 'POST', { email: credentials.ADMIN_EMAIL, password: credentials.ADMIN_PASSWORD })
    token = login.token
    assert(token && login.user?.role === 'admin', 'Für diesen freigegebenen Import ist ein CMS-Administratorkonto erforderlich.')
    const services = (await api('services?where[slug][equals]=aussenreinigung&depth=0&limit=2')).docs as Doc[]
    assert(services.length === 1, 'Die Leistung Außenreinigung fehlt oder ist mehrdeutig.')
    const service = services[0]
    if (production) assert(service._status === 'published' && service.verified && service.capabilityConfirmed, 'Die Leistung Außenreinigung ist noch nicht veröffentlicht und freigegeben.')
    // Keep a resumable ownership record before and after each write.
    await saveReport()
    const media = new Map<PhotoID, number>()
    for (const asset of assets.values()) {
      const provenance = `${marker}. Vom Auftraggeber am 07.12.2026 als reale eigene Arbeit von Levent Garten zur öffentlichen Website-Verwendung freigegeben. Originaldatei: ${asset.source}. Original-SHA-256: ${asset.sourceSha256}. Webdatei-SHA-256: ${asset.sha256}. Nur weboptimiert und von Metadaten bereinigt; vorhandene Logos und Beschriftungen bleiben erhalten.`
      const saved = await ensure('media', asset.filename, { alt: alt[asset.id], conceptual: false, provenance }, asset)
      media.set(asset.id, saved.doc.id)
      console.log(JSON.stringify({ photo: asset.id, savedAndVerified: true }))
    }
    for (const project of projects) {
      const { doc, entry } = await ensure('projects', project.slug, {
        title: project.title, slug: project.slug, description: project.description, body: project.body,
        media: media.get(project.cover), services: [service.id], gallery: project.photos.map(id => ({ photo: media.get(id), caption: captions[id] })),
        videos: [], _status: 'draft', verified: false, imageRightsConfirmed: false,
      })
      if (publish && doc._status !== 'published') await api(`projects/${doc.id}`, 'PATCH', { _status: 'published', verified: true, imageRightsConfirmed: true })
      const saved = await api(`projects/${doc.id}?depth=0`) as Doc
      const published = saved._status === 'published' && saved.verified === true && saved.imageRightsConfirmed === true
      if (publish) assert(published, `Projekt wurde nicht veröffentlicht: ${project.slug}`)
      else assert(saved._status !== 'published' || published, `Widersprüchlicher Veröffentlichungsstand: ${project.slug}`)
      entry.published = published
      await saveReport()
      console.log(JSON.stringify({ project: project.slug, savedAndVerified: true, published }))
    }
    assert(report.records.length === photoIDs.length + projects.length && report.records.every(entry => entry.verified), 'Der geprüfte Import ist unvollständig.')
    report.completed = true
    await saveReport()
    console.log(JSON.stringify({ completed: true, origin, photos: media.size, projects: projects.length, published: publish }))
  } finally {
    if (token) await api('users/logout', 'POST', {}).catch(() => undefined)
  }
}

await main()
