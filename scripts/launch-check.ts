import { legalRuntime } from '../src/lib/legal-runtime'
import { getMissingLegalInputs } from '../src/lib/legal-content'
import { getMissingLaunchEnvironmentKeys } from '../src/lib/forms-readiness'
import { getPayload } from 'payload'
import config from '../src/payload.config'
const cms = await getPayload({ config })
const company = await cms.findGlobal({ slug: 'company' })
const missing: string[] = [...new Set(['impressum', 'datenschutz'].flatMap(kind => getMissingLegalInputs(company, legalRuntime(company), kind as 'impressum' | 'datenschutz')))]
for (const key of getMissingLaunchEnvironmentKeys(process.env)) missing.push(key === 'FORMS_ENABLED' ? 'FORMS_ENABLED ausdrücklich auf true (Online-Formulare) oder false (persönlicher Kontakt) setzen' : `Umgebungsvariable ${key}`)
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
