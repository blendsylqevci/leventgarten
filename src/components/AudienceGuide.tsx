import { Check, ArrowUpRight } from 'lucide-react'
import type { AudienceGuide as AudienceGuideContent } from '@/lib/audience-guides'
import { Eyebrow, FAQ, TextLink } from '@/components/ui'
import './company-story.css'

export function AudienceGuide({ guide, title }: { guide: AudienceGuideContent; title: string }) {
  return <>
    <section className="section audience-importance-section">
      <div className="wrap company-section-heading"><div><Eyebrow>WARUM LAUFENDE PFLEGE ZÄHLT</Eyebrow><h2>{guide.importance.title}</h2></div><p>{guide.importance.text}</p></div>
      <div className="wrap audience-focus-grid">{guide.focus.map(item => <article key={item.title}><ArrowUpRight size={24} strokeWidth={1.3} aria-hidden="true"/><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
    </section>
    <section className="section">
      <div className="wrap audience-process"><div><Eyebrow>SO STIMMEN WIR DIE ARBEIT AB</Eyebrow><h2>Ihr Objekt gibt<br/>den Rahmen vor.</h2><p>Von der ersten Übersicht bis zur laufenden Betreuung: Eine klare Grundlage erleichtert die Zusammenarbeit.</p><TextLink href="/angebot-anfragen">Betreuung anfragen</TextLink></div><ol>{guide.approach.map((step, index) => <li key={step.title}><span aria-hidden="true">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>)}</ol></div>
    </section>
    <section className="section audience-checklist-section">
      <div className="wrap audience-checklist"><div><Eyebrow>GUT VORBEREITET INS GESPRÄCH</Eyebrow><h2>Diese Informationen<br/>helfen zum Start.</h2><p>Sie müssen noch keinen fertigen Plan haben. Eine kurze Beschreibung und aktuelle Fotos reichen für einen ersten Überblick. Alles Weitere klären wir gemeinsam.</p></div><ul>{guide.checklist.map(item => <li key={item}><Check size={18} aria-hidden="true"/><span>{item}</span></li>)}</ul></div>
    </section>
    <section className="section"><div className="wrap audience-faq"><div><Eyebrow>HÄUFIGE FRAGEN</Eyebrow><h2>Gut zu wissen<br/>für {title}.</h2><p>Ihr konkreter Bedarf bleibt die Grundlage. Hier finden Sie Antworten auf häufige Fragen zur Vorbereitung und Zusammenarbeit.</p></div><FAQ items={guide.faq}/></div></section>
  </>
}
