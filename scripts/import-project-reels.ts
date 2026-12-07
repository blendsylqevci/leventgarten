import { createHash } from 'node:crypto'
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises'
import path from 'node:path'

// Owner-authorized, silent web derivatives only. Use ordinary CMS authentication and publication hooks.
const args = process.argv.slice(2)
const production = args.includes('--production')
const publish = args.includes('--publish')
if (!args.includes('--confirmed-rights')) throw new Error('Die Rechtefreigabe des Auftraggebers muss ausdrücklich bestätigt sein.')
const origin = production ? 'https://www.leventgarten.de' : 'http://127.0.0.1:3000'
const root = path.resolve('Levent Punimet - Web/reels')
const marker = 'Levent-Reels-Import 2026-12-07'
const reportFile = path.resolve(`.local/reels-import-${production ? 'production' : 'local'}.json`)
type Doc = Record<string, unknown> & { id: number }
type Asset = { id: string; source: string; output: string; bytes: number; sha256: string; poster: string; posterBytes: number; posterSha256: string; width: number; height: number; hasAudio: boolean; fullDecodePassed: boolean; sourceUnchanged: boolean; publicationApproved: boolean }
type Editorial = { id: string; title: string; description: string; transcript: string; category: string }
const manifest = JSON.parse(await readFile(path.join(root, 'delivery-manifest.json'), 'utf8')) as { files: Asset[]; publicationApproved: boolean }
const notes = JSON.parse(await readFile(path.join(root, 'editorial-notes.json'), 'utf8')) as { clips: Editorial[] }
if (!manifest.publicationApproved) throw new Error('Die Freigabe fehlt im Medienmanifest.')
const report: { origin: string; records: { collection: string; id: number; key: string; verified: boolean }[]; completed: boolean } = { origin, records: [], completed: false }
const previousReport = await readFile(reportFile, 'utf8').then(data => JSON.parse(data) as typeof report).catch(() => undefined)
if (previousReport?.origin === origin) report.records = previousReport.records
const sha = (data: Buffer) => createHash('sha256').update(data).digest('hex')
async function checkedFile(name: string, bytes: number, digest: string) {
  const base = await realpath(root), filename = await realpath(path.resolve(root, name))
  if (!filename.startsWith(`${base}${path.sep}`)) throw new Error('Datei liegt außerhalb des Medienpakets.')
  const data = await readFile(filename)
  if (data.length !== bytes || sha(data) !== digest) throw new Error(`Dateiprüfung fehlgeschlagen: ${name}`)
  return data
}
// Complete source checks before the first CMS write.
const assets = new Map<string, { asset: Asset; video: Buffer; poster: Buffer; copy: Editorial }>()
for (const copy of notes.clips) {
  const asset = manifest.files.find(file => file.id === copy.id)
  if (!asset || asset.hasAudio || !asset.fullDecodePassed || !asset.sourceUnchanged || !asset.publicationApproved || asset.bytes >= 4_300_000) throw new Error(`Freigegebene Webfassung fehlt: ${copy.id}`)
  assets.set(copy.id, { asset, copy, video: await checkedFile(asset.output, asset.bytes, asset.sha256), poster: await checkedFile(asset.poster, asset.posterBytes, asset.posterSha256) })
}
const credentials: Record<string, string> = production ? {} : { ADMIN_EMAIL: process.env.ADMIN_EMAIL || '', ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '' }
if (production) {
  for (const line of (await readFile('output/vercel-production.env', 'utf8')).split('\n')) {
    const match = /^(ADMIN_EMAIL|ADMIN_PASSWORD)=(.*)$/.exec(line)
    if (match) credentials[match[1]] = match[2].trim().replace(/^(['"])(.*)\1$/, '$2')
  }
}
if (!credentials.ADMIN_EMAIL || !credentials.ADMIN_PASSWORD) throw new Error('CMS-Zugangsdaten fehlen.')
let token = ''
async function api(route: string, method = 'GET', data?: Record<string, unknown> | FormData) {
  const form = data instanceof FormData
  const response = await fetch(`${origin}/api/${route}`, {
    method, headers: { Origin: origin, ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(!form && data ? { 'Content-Type': 'application/json' } : {}) },
    body: data ? form ? data : JSON.stringify(data) : undefined,
  })
  if (!response.ok) throw new Error(`CMS ${method} ${route.split('?')[0]}: HTTP ${response.status}`)
  return response.json()
}
async function saveReport() {
  await mkdir(path.dirname(reportFile), { recursive: true })
  await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 })
}
async function ensure(collection: string, keyField: string, key: string, data: Record<string, unknown>, file?: { name: string; type: string; buffer: Buffer }) {
  const result = await api(`${collection}?where[${keyField}][equals]=${encodeURIComponent(key)}&depth=0&limit=2`)
  if (result.docs.length > 1) throw new Error(`Mehrdeutiger Datensatz: ${key}`)
  let doc: Doc = result.docs[0]
  if (doc) {
    const owned = data.provenance ? doc.provenance === data.provenance
      : previousReport?.origin === origin && previousReport.records.some(item => item.collection === collection && item.key === key && item.id === doc.id) && doc.body === data.body
    if (!owned) throw new Error(`Vorhandenen fremden oder geänderten Datensatz unverändert belassen: ${key}`)
  } else {
    let input: Record<string, unknown> | FormData = data
    if (file) {
      input = new FormData()
      input.append('_payload', JSON.stringify(data))
      input.append('file', new Blob([new Uint8Array(file.buffer)], { type: file.type }), file.name)
    }
    doc = (await api(collection, 'POST', input)).doc
  }
  const record = report.records.find(item => item.collection === collection && item.key === key)
  const saved = record || { collection, id: doc.id, key, verified: false }
  if (record && record.id !== doc.id) throw new Error(`Geänderter Datensatz: ${key}`)
  saved.verified = false
  if (!record) report.records.push(saved)
  await saveReport()
  if (file) {
    const url = new URL(String(doc.url), origin)
    if (url.origin !== origin || !url.pathname.startsWith(`/api/${collection}/file/`)) throw new Error('Unerwarteter Medienpfad; keine Zugangsdaten weitergegeben.')
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    if (!response.ok) throw new Error(`Gespeicherte Datei nicht abrufbar: ${key}`)
    const stored = Buffer.from(await response.arrayBuffer())
    if (!stored.length || (file.type === 'video/mp4' && sha(stored) !== sha(file.buffer))) throw new Error(`Gespeicherte Datei stimmt nicht überein: ${key}`)
    if (collection === 'project-videos' && doc._status !== 'published') {
      const anonymous = await fetch(url, { headers: { Range: 'bytes=0-31' } })
      await anonymous.body?.cancel()
      if (![401, 403, 404].includes(anonymous.status)) throw new Error(`Unveröffentlichtes Video ist öffentlich abrufbar: ${key}`)
    }
  }
  saved.verified = true
  await saveReport()
  return doc
}
const videos = new Map<string, { video: number; poster: number }>()
try {
  token = (await api('users/login', 'POST', { email: credentials.ADMIN_EMAIL, password: credentials.ADMIN_PASSWORD })).token
  if (!token) throw new Error('CMS-Anmeldung fehlgeschlagen.')
  const services = (await api('services?limit=100&depth=0')).docs as Doc[]
  for (const { copy } of assets.values()) if (!services.some(item => item.slug === copy.category)) throw new Error(`Leistung fehlt: ${copy.category}`)
  for (const [id, { asset, copy, video, poster }] of assets) {
    const provenance = `${marker}. Originalaufnahme vom Auftraggeber; eigenes Levent-Garten-Projekt und öffentliche Nutzungsrechte am 07.12.2026 bestätigt. Weboptimiert, vollständig und ohne Ton; vorhandene Logos unverändert. Datei-Prüfsumme: ${asset.sha256}.`
    const image = await ensure('media', 'filename', `levent-reel-${id}.webp`, { alt: `${copy.title} – Standbild der Originalaufnahme`, conceptual: false, provenance }, { name: `levent-reel-${id}.webp`, type: 'image/webp', buffer: poster })
    const clip = await ensure('project-videos', 'slug', `levent-reel-${id}`, {
      title: copy.title, slug: `levent-reel-${id}`, description: copy.description, poster: image.id,
      provenance, transcript: copy.transcript, containsSpeech: false,
      _status: 'draft', verified: false, realProjectConfirmed: false, rightsConfirmed: false,
    }, { name: `levent-reel-${id}.mp4`, type: 'video/mp4', buffer: video })
    if (publish && clip._status !== 'published') {
      const updated = (await api(`project-videos/${clip.id}`, 'PATCH', { _status: 'published', verified: true, realProjectConfirmed: true, rightsConfirmed: true })).doc
      if (updated._status !== 'published' || !updated.rightsConfirmed) throw new Error(`Video nicht veröffentlicht: ${id}`)
    }
    videos.set(id, { video: clip.id, poster: image.id })
    console.log(JSON.stringify({ video: id, savedAndVerified: true, published: publish }))
  }
  for (const ids of [['haus-garten-rundgang', 'haus-garten-kurz'], ['terrasse-pflaster'], ['objekt-aussenbereiche'], ['wege-gruenflaechen'], ['bodenvorbereitung']]) {
    const copy = assets.get(ids[0])!.copy
    const service = services.find(item => item.slug === copy.category)
    if (!service) throw new Error(`Leistung fehlt: ${copy.category}`)
    const project = await ensure('projects', 'slug', `levent-${ids[0]}`, {
      title: copy.title, slug: `levent-${ids[0]}`, description: copy.description,
      body: `${copy.description}\n\nOriginalaufnahmen von Levent Garten.`,
      media: videos.get(ids[0])!.poster, services: [service.id], gallery: [],
      videos: ids.map(id => videos.get(id)!.video), _status: 'draft', verified: false, imageRightsConfirmed: false,
    })
    if (publish && project._status !== 'published') {
      const updated = (await api(`projects/${project.id}`, 'PATCH', { _status: 'published', verified: true, imageRightsConfirmed: true })).doc
      if (updated._status !== 'published' || !updated.imageRightsConfirmed) throw new Error(`Projekt nicht veröffentlicht: ${project.slug}`)
    }
    console.log(JSON.stringify({ project: project.slug, saved: true, published: publish }))
  }
  report.completed = true
  await saveReport()
} finally {
  if (token) await api('users/logout', 'POST', {}).catch(() => undefined)
}
console.log(JSON.stringify({ completed: true, origin, videos: videos.size, projects: 5 }))
