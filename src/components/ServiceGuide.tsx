import { ArrowDown, Check, ClipboardList, Leaf } from 'lucide-react'
import type { ServiceGuideData } from '@/lib/service-guides'
import { Button, Eyebrow } from './ui'
import './service-guide.css'

export function ServiceGuide({ guide, slug }: { guide: ServiceGuideData; slug: string }) {
  return <div className="service-guide">
    <nav className="guide-nav wrap" aria-label="Inhalt dieser Leistungsseite">
      <span>AUF DIESER SEITE</span>
      <a href="#bedeutung">Warum es sich lohnt<ArrowDown size={13}/></a>
      <a href="#arbeitsablauf">Unser Ablauf<ArrowDown size={13}/></a>
      <a href="#pflegeplanung">Pflege & Planung<ArrowDown size={13}/></a>
      <a href="#vorbereitung">Ihre Vorbereitung<ArrowDown size={13}/></a>
    </nav>

    <section className="section guide-importance" id="bedeutung" aria-labelledby="guide-importance-title">
      <div className="wrap guide-importance-grid">
        <div className="guide-editorial">
          <Eyebrow>WARUM ES SICH LOHNT</Eyebrow>
          <h2 id="guide-importance-title">{guide.importanceTitle}</h2>
          {guide.importance.map(text => <p key={text}>{text}</p>)}
        </div>
        <div className="guide-benefits">
          <span className="guide-small-title"><Leaf size={18}/> IHRE VORTEILE IM DETAIL</span>
          {guide.benefits.map((benefit, index) => <article key={benefit.title}>
            <span className="guide-benefit-index" aria-hidden="true">0{index + 1}</span>
            <div><h3>{benefit.title}</h3><p>{benefit.text}</p></div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="section guide-process" id="arbeitsablauf" aria-labelledby="guide-process-title">
      <div className="wrap">
        <div className="guide-section-heading">
          <div><Eyebrow>SO GEHEN WIR VOR</Eyebrow><h2 id="guide-process-title">{guide.processTitle}</h2></div>
          <p>{guide.processIntro}</p>
        </div>
        <ol className="guide-steps">
          {guide.steps.map((step, index) => <li key={step.title}>
            <span className="guide-step-number" aria-hidden="true">0{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>)}
        </ol>
      </div>
    </section>

    <section className="section guide-care" id="pflegeplanung" aria-labelledby="guide-care-title">
      <div className="wrap">
        <div className="guide-section-heading">
          <div><Eyebrow>PFLEGE MIT WEITBLICK</Eyebrow><h2 id="guide-care-title">{guide.careTitle}</h2></div>
          <p>{guide.careIntro}</p>
        </div>
        <div className="guide-care-grid">
          {guide.care.map((item, index) => <article key={item.title}>
            <span className="guide-care-label">{['VORBEREITEN', 'BEGLEITEN', 'WEITERDENKEN'][index]}</span>
            <h3>{item.title}</h3><p>{item.text}</p>
          </article>)}
        </div>
      </div>
    </section>

    <section className="section guide-preparation" id="vorbereitung" aria-labelledby="guide-preparation-title">
      <div className="wrap guide-preparation-grid">
        <div className="guide-editorial">
          <Eyebrow>GUT VORBEREITET INS GESPRÄCH</Eyebrow>
          <h2 id="guide-preparation-title">Diese Angaben helfen<br/>bei Ihrer Anfrage.</h2>
          <p>Sie müssen noch nicht jedes Detail kennen. Mit einer kurzen Beschreibung und aktuellen Fotos können wir Ihr Anliegen besser einordnen und die nächsten Schritte gezielt mit Ihnen besprechen.</p>
          <Button href={`/angebot-anfragen?leistung=${slug}`}>Ihr Vorhaben beschreiben</Button>
        </div>
        <div className="guide-checklist">
          <span className="guide-small-title"><ClipboardList size={20}/> IHRE CHECKLISTE</span>
          <ul>{guide.preparation.map(item => <li key={item}><Check size={17}/><span>{item}</span></li>)}</ul>
          <div className="guide-consideration"><strong>Wichtig für Ihre Planung</strong><p>{guide.consideration}</p></div>
        </div>
      </div>
    </section>
  </div>
}
