import { legalRuntime } from '../src/lib/legal-runtime'
import { getMissingLegalInputs } from '../src/lib/legal-content'
import { getPayload } from 'payload'
import config from '../src/payload.config'
const cms = await getPayload({ config })
const company = await cms.findGlobal({ slug: 'company' })
const missing: string[] = [...new Set(['impressum', 'datenschutz'].flatMap(kind => getMissingLegalInputs(company, legalRuntime(company), kind as 'impressum' | 'datenschutz')))]
for (const key of ['DATABASE_URL', 'PAYLOAD_SECRET', 'SITE_URL', 'RESEND_API_KEY', 'EMAIL_FROM', 'NOTIFICATION_EMAIL', 'S3_BUCKET', 'S3_ENDPOINT', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY', 'TURNSTILE_SECRET_KEY', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'CRON_SECRET']) if (!process.env[key]) missing.push(`Umgebungsvariable ${key}`)
if (!process.env.SITE_URL?.startsWith('https://') || /localhost|127\.0\.0\.1/.test(process.env.SITE_URL || '')) missing.push('Bestätigte HTTPS-Produktionsdomain')
if (process.env.LOCAL_PREVIEW === 'true') missing.push('LOCAL_PREVIEW deaktivieren')
if ((process.env.PAYLOAD_SECRET || '').length < 32) missing.push('PAYLOAD_SECRET mit mindestens 32 Zeichen')
if (!company.launchApproved) missing.push('Inhaberfreigabe der Website')
if (!company.legalApproved) missing.push('Rechtliche Freigabe von Website und Diensten')
for (const key of ['legalName', 'email', 'street', 'postalCode', 'city', 'phone'] as const) if (!company[key]) missing.push(`Unternehmensangabe: ${key}`)
for (const slug of ['impressum', 'datenschutz']) { const legal = await cms.find({ collection: 'legal-pages', where: { slug: { equals: slug }, _status: { equals: 'published' }, verified: { equals: true }, ownerReviewed: { equals: true }, professionalReviewed: { equals: true } } }); if (!legal.totalDocs) missing.push(`Geprüfter veröffentlichter Rechtstext: ${slug}`) }
if (!(await cms.count({ collection: 'services', where: { _status: { equals: 'published' }, verified: { equals: true }, capabilityConfirmed: { equals: true } } })).totalDocs) missing.push('Mindestens eine bestätigte, veröffentlichte Leistung')
if (!(await cms.count({ collection: 'users', where: { role: { equals: 'admin' } } })).totalDocs) missing.push('Administrator eingerichtet')
console.log(missing.length ? 'NICHT VERÖFFENTLICHUNGSBEREIT\n' + missing.map(x => '- ' + x).join('\n') : 'Technische Konfiguration vollständig. Externe Zustellung, Wiederherstellung, Rechtsfreigabe und Produktionsmessung zusätzlich dokumentieren.')
await cms.destroy(); process.exitCode = missing.length ? 1 : 0
