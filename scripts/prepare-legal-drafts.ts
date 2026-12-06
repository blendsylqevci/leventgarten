import { getPayload } from 'payload'
import config from '../src/payload.config'
import { buildLegalDocument, type LegalDocument } from '../src/lib/legal-content'
import { legalRuntime } from '../src/lib/legal-runtime'
import { isPreview } from '../src/lib/content'

function toText(document: LegalDocument) {
  return [
    `${document.title}\nStand: ${document.updated}`,
    document.intro,
    'ENTWURF – Angaben und tatsächliche Verarbeitung müssen vor Veröffentlichung vom Inhaber und rechtlich geprüft werden.',
    ...document.sections.flatMap(section => [
      section.title,
      ...(section.paragraphs || []),
      ...(section.facts || []).map(fact => `${fact.label}: ${fact.value}`),
      ...(section.items || []),
      ...(section.draftNote ? [`Noch zu prüfen: ${section.draftNote}`] : []),
      ...(section.links || []).map(link => `${link.label}: ${link.href}`),
    ]),
  ].join('\n\n')
}

if (!isPreview) throw new Error('Die automatische Vorbereitung ist auf die lokale Entwurfsumgebung begrenzt.')
const cms = await getPayload({ config })
try {
  const company = await cms.findGlobal({ slug: 'company', draft: true })
  for (const kind of ['impressum', 'datenschutz'] as const) {
    const current = (await cms.find({ collection: 'legal-pages', draft: true, where: { slug: { equals: kind } }, limit: 1 })).docs[0]
    if (current && (current._status === 'published' || current.ownerReviewed || current.professionalReviewed || current.verified)) {
      console.log(`${kind}: bereits geprüft oder veröffentlicht; unverändert belassen.`)
      continue
    }
    const document = buildLegalDocument(kind, company, legalRuntime(company))
    const data = { title: document.title, slug: kind, body: toText(document), version: 'draft-2026-12-06-v2', _status: 'draft' as const, verified: false, ownerReviewed: false, professionalReviewed: false }
    if (current) await cms.update({ collection: 'legal-pages', id: current.id, draft: true, data })
    else await cms.create({ collection: 'legal-pages', draft: true, data })
    console.log(`${kind}: Entwurf im CMS vorbereitet; ${document.missing.length} offene Angaben. Keine Veröffentlichung.`)
  }
} finally { await cms.destroy() }
