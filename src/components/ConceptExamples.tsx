import { MoveHorizontal } from 'lucide-react'
import { Comparison } from '@/components/Comparison'
import { Eyebrow, TextLink } from '@/components/ui'
import { conceptExamples } from '@/lib/concept-examples'
import './concept-examples.css'

export function ConceptExamples({ serviceSlug, limit }: { serviceSlug?: string; limit?: number }) {
  const matching = serviceSlug ? conceptExamples.filter(example => example.services.includes(serviceSlug)) : conceptExamples
  const examples = limit ? matching.slice(0, limit) : matching
  if (!examples.length) return null
  return <section className="section concept-section" aria-labelledby="concept-heading">
    <div className="wrap">
      <div className="section-intro concept-intro">
        <div><Eyebrow>VORHER & NACHHER · BILDIDEEN</Eyebrow><h2 id="concept-heading">Was Pflege und Gestaltung<br/>verändern können.</h2></div>
        <div><p>Entdecken Sie mögliche Veränderungen im direkten Vergleich. Bewegen Sie den Regler und betrachten Sie die Details.</p><p className="concept-disclosure"><strong>KI-generierte Konzeptbilder.</strong> Die gezeigten Szenen sind illustrative Beispiele, keine ausgeführten Kundenprojekte von Levent Garten und keine Ergebniszusage.</p></div>
      </div>
      <div className="concept-list">
        {examples.map((example, index) => <article className="concept-card" key={example.id}>
          <div className="concept-visual"><Comparison before={`/images/comparisons/${example.id}-before.webp`} after={`/images/comparisons/${example.id}-after.webp`} title={`KI-Konzept: ${example.category.toLocaleLowerCase('de-DE')}`} beforeAlt={`KI-Konzept vorher: ${example.beforeText}`} afterAlt={`KI-Konzept nachher: ${example.afterText}`}/><p className="concept-instruction"><MoveHorizontal size={16} aria-hidden="true"/>Regler bewegen · mit Touch, Maus oder Pfeiltasten</p></div>
          <div className="concept-copy"><span className="concept-index">{String(index + 1).padStart(2, '0')} / {example.category}</span><h3>{example.title}</h3><p>{example.description}</p><dl><div><dt>Die Ausgangssituation</dt><dd>{example.beforeText}</dd></div><div><dt>Die Bildidee danach</dt><dd>{example.afterText}</dd></div></dl><span className="concept-tag">KI-generierte Illustration · kein Kundenprojekt</span></div>
        </article>)}
      </div>
      <div className="concept-links">{(serviceSlug || limit) && <TextLink href="/vorher-nachher">Alle Vorher-Nachher-Bildideen</TextLink>}<TextLink href="/referenzen">Unsere Arbeiten mit echten Projektaufnahmen</TextLink></div>
    </div>
  </section>
}
