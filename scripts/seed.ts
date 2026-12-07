import { getPayload } from 'payload'
import config from '../src/payload.config'
import { serviceSeeds, segments, generalFAQ, specializedTreeWork } from '../src/lib/catalog'

const payload = await getPayload({ config })
if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) throw new Error('ADMIN_EMAIL und ADMIN_PASSWORD fehlen.')
if (!(await payload.find({ collection: 'users', limit: 1 })).totalDocs) {
  await payload.create({ collection: 'users', data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, role: 'admin' } })
}
for (const [order, item] of serviceSeeds.entries()) {
  if ((await payload.find({ collection: 'services', where: { slug: { equals: item.slug } }, limit: 1 })).totalDocs) continue
  await payload.create({ collection: 'services', draft: true, data: { ...item, order, verified: false, capabilityConfirmed: false, subservices: item.subservices.map(name => ({ name, confirmed: false, specialized: specializedTreeWork.includes(name) })), benefits: item.benefits.map(text => ({ text })), _status: 'draft' } })
}
for (const item of segments) {
  if ((await payload.find({ collection: 'pages', where: { slug: { equals: item.slug } }, limit: 1 })).totalDocs) continue
  await payload.create({ collection: 'pages', draft: true, data: { ...item, headline: item.heading, verified: false, _status: 'draft' } })
}
for (const [i, item] of generalFAQ.entries()) {
  if ((await payload.find({ collection: 'faqs', where: { slug: { equals: `frage-${i + 1}` } }, limit: 1 })).totalDocs) continue
  await payload.create({ collection: 'faqs', draft: true, data: { title: item.question, slug: `frage-${i + 1}`, answer: item.answer, order: i, verified: false, _status: 'draft' } })
}
for (const [i, title] of ['Garten Basic', 'Garten Komfort', 'Garten Premium', 'Gewerbe & Hausverwaltung'].entries()) {
  if ((await payload.find({ collection: 'packages', where: { slug: { equals: `pflegepaket-${i + 1}` } }, limit: 1 })).totalDocs) continue
  await payload.create({ collection: 'packages', draft: true, data: { title, slug: `pflegepaket-${i + 1}`, description: 'Leistungsumfang und Pflegerhythmus müssen vor einer Veröffentlichung vom Unternehmen bestätigt werden.', verified: false, _status: 'draft' } })
}
for (const slug of ['impressum', 'datenschutz']) {
  if ((await payload.find({ collection: 'legal-pages', where: { slug: { equals: slug } }, limit: 1 })).totalDocs) continue
  await payload.create({ collection: 'legal-pages', draft: true, data: { title: slug === 'impressum' ? 'Impressum' : 'Datenschutzerklärung', slug, body: 'Dieser Rechtstext ist noch nicht zur Veröffentlichung freigegeben. Vollständige Angaben zum rechtlich verantwortlichen Anbieter und die rechtliche Prüfung stehen aus.', version: 'entwurf-2026-12-06', verified: false, ownerReviewed: false, professionalReviewed: false, _status: 'draft' } })
}
const company = await payload.findGlobal({ slug: 'company' })
if (!company.phone) await payload.updateGlobal({ slug: 'company', data: {
  name: 'Levent Garten', phone: '+49 176 36153157', email: 'info@leventgarten.de', street: 'Stormarnstraße 45', postalCode: '22926', city: 'Ahrensburg',
  mapsUrl: 'https://maps.app.goo.gl/eeWc8kqG8rXDyxca9', hours: [{ days: 'Montag – Freitag', hours: '08:00 – 17:30 Uhr' }, { days: 'Samstag', hours: '09:00 – 15:00 Uhr' }, { days: 'Sonntag', hours: 'Geschlossen' }],
  heroEyebrow: 'PROFESSIONELLE GARTEN- UND GRÜNPFLEGE', heroHeadline: 'Ihr Garten.\nUnsere Leidenschaft.\nIhr Wohlfühlort.',
  heroDescription: 'Professionelle Gartenpflege, Gartengestaltung und Reinigung Ihrer Außenanlagen. Individuelle Lösungen für Privatkunden, Unternehmen und Hausverwaltungen.',
  aboutText: 'Ein schöner Außenbereich ist mehr als eine gepflegte Fläche. Er ist ein Ort zum Ankommen, Durchatmen und Wohlfühlen. Genau dieser Gedanke steht hinter Levent Garten.\n\nVon unserem Standort in Ahrensburg aus nehmen wir uns Zeit für Ihre Wünsche. Mit einem Blick für das Ganze und Aufmerksamkeit für die kleinen Details planen wir gemeinsam, was Ihr Außenbereich braucht.',
  launchApproved: false, legalApproved: false, retentionDays: 180, _status: 'published',
} })
await payload.db.pool.query('CREATE TABLE IF NOT EXISTS levent_rate_limits (key text PRIMARY KEY, hits integer NOT NULL DEFAULT 1, expires_at timestamptz NOT NULL)')
console.log('CMS initialisiert. Leistungen, Pakete, FAQs und Rechtstexte bleiben Entwürfe. Keine fiktiven Referenzen angelegt.')
await payload.destroy()
