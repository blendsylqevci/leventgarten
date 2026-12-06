import { createHash, randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { getCMS, getCompany, getServices, isPreview, siteURL } from './content'
import { MAX_BODY_BYTES, MAX_FILES, MAX_FILE_BYTES, allowedImageTypes } from './validation'
import type { Payload } from 'payload'

export class RequestError extends Error { constructor(message: string, public status = 400) { super(message) } }
export async function guardRequest(request: Request) {
  const origin = request.headers.get('origin')
  const allowed = new Set([new URL(siteURL).origin])
  if (isPreview) { allowed.add('http://localhost:3000'); allowed.add('http://127.0.0.1:3000') }
  if (!origin || !allowed.has(origin)) throw new RequestError('Diese Anfrage ist nicht zulässig.', 403)
  if (!isPreview) {
    const company = await getCompany()
    if (process.env.SITE_LIVE !== 'true' || !company.launchApproved || !company.legalApproved || !process.env.TURNSTILE_SECRET_KEY || !process.env.RESEND_API_KEY || !process.env.NOTIFICATION_EMAIL || !process.env.S3_BUCKET) throw new RequestError('Das Anfrageformular ist derzeit nicht verfügbar. Bitte kontaktieren Sie uns telefonisch.', 503)
  }
  if (!process.env.PAYLOAD_SECRET || process.env.PAYLOAD_SECRET.length < 32) throw new RequestError('Das Anfrageformular ist derzeit nicht verfügbar.', 503)
  const cms = await getCMS()
  const ip = process.env.VERCEL ? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown' : 'local'
  const bucket = Math.floor(Date.now() / 900000)
  const hash = createHash('sha256').update(`${process.env.PAYLOAD_SECRET}:${ip}:${bucket}`).digest('hex')
  const result = await cms.db.pool.query('INSERT INTO levent_rate_limits (key, hits, expires_at) VALUES ($1, 1, NOW() + interval \'15 minutes\') ON CONFLICT (key) DO UPDATE SET hits = levent_rate_limits.hits + 1 RETURNING hits', [hash])
  if (result.rows[0].hits > 12) throw new RequestError('Zu viele Anfragen. Bitte versuchen Sie es in 15 Minuten erneut.', 429)
  return cms
}
export async function limitedBody(request: Request, limit = MAX_BODY_BYTES) {
  if (Number(request.headers.get('content-length') || 0) > limit) throw new RequestError('Die Anfrage ist zu groß.', 413)
  const reader = request.body?.getReader()
  if (!reader) throw new RequestError('Die Anfrage ist leer.')
  const chunks: Uint8Array[] = []; let length = 0
  while (true) { const { done, value } = await reader.read(); if (done) break; length += value.byteLength; if (length > limit) { await reader.cancel(); throw new RequestError('Die Anfrage ist zu groß.', 413) } chunks.push(value) }
  return Buffer.concat(chunks)
}
export async function verifyTurnstile(token: string) {
  if (isPreview && !process.env.TURNSTILE_SECRET_KEY) return
  if (!token || !process.env.TURNSTILE_SECRET_KEY) throw new RequestError('Bitte schließen Sie die Sicherheitsprüfung ab.')
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }), signal: AbortSignal.timeout(8000) })
  const result = await response.json()
  if (!result.success || result.hostname !== new URL(siteURL).hostname || result.action !== 'enquiry') throw new RequestError('Die Sicherheitsprüfung ist abgelaufen. Bitte schließen Sie die erneuerte Prüfung ab und senden Sie Ihre Anfrage nochmals.')
}
export async function validateRequestedServices(slugs: string[]) {
  const services = await getServices()
  if (slugs.some(slug => !services.some(s => s.slug === slug))) throw new RequestError('Eine ausgewählte Leistung ist derzeit nicht verfügbar. Bitte aktualisieren Sie die Seite.')
}
export async function preparePhotos(entries: FormDataEntryValue[]) {
  if (entries.length > MAX_FILES) throw new RequestError('Sie können bis zu drei Fotos hinzufügen.')
  const prepared: Buffer[] = []
  for (const entry of entries) {
    if (!(entry instanceof File) || !allowedImageTypes.includes(entry.type) || entry.size > MAX_FILE_BYTES || entry.size === 0) throw new RequestError('Bitte verwenden Sie gültige Fotos mit höchstens 1 MB Übertragungsgröße.')
    try {
      const bytes = Buffer.from(await entry.arrayBuffer())
      const metadata = await sharp(bytes, { limitInputPixels: 25000000 }).metadata()
      if (!['jpeg', 'png', 'webp'].includes(metadata.format || '') || (metadata.pages || 1) > 1) throw new Error('unsupported')
      prepared.push(await sharp(bytes, { limitInputPixels: 25000000 }).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer())
    } catch { throw new RequestError('Ein Foto konnte nicht sicher verarbeitet werden. Bitte wählen Sie eine andere Datei.') }
  }
  return prepared
}
export async function saveSubmission(cms: Payload, collection: 'quote-requests' | 'contact-messages', data: { idempotencyKey: string; email: string; firstName: string; lastName: string; phone: string; [key: string]: unknown }, photos: Buffer[] = []) {
  const existing = await cms.find({ collection, where: { idempotencyKey: { equals: data.idempotencyKey } }, limit: 1 })
  if (existing.docs[0]) return existing.docs[0]
  const reference = `LG-${randomUUID().slice(0, 8).toUpperCase()}`
  const files: number[] = []
  try {
    for (const [i, bytes] of photos.entries()) { const file = await cms.create({ collection: 'customer-files', data: { reference }, file: { data: bytes, mimetype: 'image/jpeg', name: `${reference}-${i + 1}-${randomUUID()}.jpg`, size: bytes.byteLength } }); files.push(file.id) }
    const { turnstileToken: _token, website: _honey, idempotencyKey, ...details } = data
    void _token; void _honey
    const doc = await cms.create({ collection, data: { reference, idempotencyKey, email: data.email, firstName: data.firstName, lastName: data.lastName, phone: data.phone, details: details as Record<string, string>, files, privacyVersion: isPreview ? 'local-test-2026-12-06' : (await cms.find({ collection: 'legal-pages', where: { slug: { equals: 'datenschutz' }, _status: { equals: 'published' } }, limit: 1 })).docs[0]?.version || 'unavailable', status: 'new', notificationStatus: process.env.RESEND_API_KEY ? 'pending' : 'unconfigured' } })
    return doc
  } catch (error) {
    for (const id of files) await cms.delete({ collection: 'customer-files', id }).catch(() => undefined)
    const replay = await cms.find({ collection, where: { idempotencyKey: { equals: data.idempotencyKey } }, limit: 1 })
    if (replay.docs[0]) return replay.docs[0]
    throw error
  }
}
export async function notifySubmission(cms: Payload, collection: 'quote-requests' | 'contact-messages', id: number) {
  const doc = await cms.findByID({ collection, id })
  if (doc.notificationStatus === 'sent') return
  if (!process.env.RESEND_API_KEY || !process.env.NOTIFICATION_EMAIL || !process.env.EMAIL_FROM) { await cms.update({ collection, id, data: { notificationStatus: 'unconfigured' } }); return }
  try {
    const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `${collection}-${id}` }, body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [process.env.NOTIFICATION_EMAIL], subject: `Neue ${collection === 'quote-requests' ? 'Angebotsanfrage' : 'Kontaktanfrage'} ${doc.reference}`, text: `Eine neue Anfrage wurde sicher gespeichert.\n\nVorgangsnummer: ${doc.reference}\n\nDie Angaben und gegebenenfalls Fotos finden Sie im geschützten Verwaltungsbereich:\n${siteURL}/admin/collections/${collection}/${id}\n\nLevent Garten` }), signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error(`provider_${response.status}`)
    const result = await response.json()
    await cms.update({ collection, id, data: { notificationStatus: 'sent', notificationID: result.id, notificationAttempts: (doc.notificationAttempts || 0) + 1 } })
  } catch {
    await cms.update({ collection, id, data: { notificationStatus: 'failed', notificationAttempts: (doc.notificationAttempts || 0) + 1 } })
    cms.logger.error({ event: 'notification_failed', collection, id })
  }
}
export function errorResponse(error: unknown) {
  if (error instanceof RequestError) return Response.json({ error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store', ...(error.status === 429 ? { 'Retry-After': '900' } : {}) } })
  console.error(JSON.stringify({ event: 'enquiry_failed', kind: error instanceof Error ? error.name : 'unknown' }))
  return Response.json({ error: 'Ihre Anfrage konnte nicht gespeichert werden. Bitte versuchen Sie es erneut oder rufen Sie uns an.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
}
