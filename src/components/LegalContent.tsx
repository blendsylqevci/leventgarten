import type { ReactNode } from 'react'
import { buildLegalDocument, type LegalCompany, type LegalRuntimeConfig } from '@/lib/legal-content'
import './legal-content.css'

export function LegalContent({ kind, company, config = {}, cookieControl }: { kind: 'impressum' | 'datenschutz'; company: LegalCompany; config?: LegalRuntimeConfig; cookieControl?: ReactNode }) {
  const document = buildLegalDocument(kind, company, config)
  return <section className="section legal-content"><div className="wrap legal-content-grid">
    <aside className="legal-content-index"><p>AUF DIESER SEITE</p><nav aria-label={`Inhalt: ${document.title}`}>{document.sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.title.replace(/^\d+\.\s*/, '')}</a>)}</nav></aside>
    <div className="legal-content-main">
      <p className="legal-content-stand">Stand: {document.updated}</p>
      <p className="legal-content-intro">{document.intro}</p>
      {document.draft && <div className="legal-draft-notice" role="note"><strong>Entwurf – noch nicht zur Veröffentlichung freigegeben</strong><p>Die bekannten Angaben sind eingetragen. Fehlende Unternehmensdaten und die endgültigen Verarbeitungsabläufe müssen ergänzt und rechtlich geprüft werden.</p>{document.missing.length > 0 && <details><summary>Welche Angaben noch fehlen</summary><ul>{document.missing.map(item => <li key={item}>{item}</li>)}</ul></details>}</div>}
      {document.sections.map(section => <section className="legal-content-section" id={section.id} key={section.id}>
        <h2>{section.title}</h2>
        {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {section.facts && section.facts.length > 0 && <dl>{section.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>}
        {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
        {section.draftNote && document.draft && <p className="legal-section-note"><strong>Noch zu prüfen: </strong>{section.draftNote}</p>}
        {section.links && <div className="legal-source-links">{section.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<span className="sr-only"> (öffnet externe Website)</span></a>)}</div>}
        {section.id === 'cookies' && cookieControl && <div className="legal-cookie-control">{cookieControl}</div>}
      </section>)}
    </div>
  </div></section>
}
