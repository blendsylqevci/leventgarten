import Image from 'next/image'
import { ArrowUpRight, Leaf, UsersRound } from 'lucide-react'
import { companyStory } from '@/lib/company-story'
import { Eyebrow, Prose, TextLink } from '@/components/ui'
import './company-story.css'

export function CompanyStory({ introduction }: { introduction?: string | null }) {
  return <>
    <section className="section company-story-intro">
      <div className="wrap company-story-grid">
        <div className="company-story-photo">
          <Image src="/images/garden-care.webp" alt="Konzeptbild: Hände bei der sorgfältigen Pflege einer Gartenhecke" fill sizes="(max-width: 800px) 100vw, 45vw"/>
          <span className="company-photo-label">Garteninspiration · KI-generiertes Konzeptbild</span>
        </div>
        <div>
          <Eyebrow>UNSERE GESCHICHTE</Eyebrow>
          <h2>Mit einem Menschen begonnen.<br/>Als Team gewachsen.</h2>
          <div className="company-story-lead"><Prose text={introduction || companyStory.summary}/></div>
          <TextLink href="/kontakt">Lernen wir uns kennen</TextLink>
        </div>
      </div>
    </section>
    <section className="company-growth-section" aria-label="Die Entwicklung von Levent Garten">
      <div className="wrap company-growth-grid">
        <div className="company-growth-number"><span>1</span><p>Gründer mit einer Idee<br/><strong>{companyStory.founder}</strong></p></div>
        <div className="company-growth-bridge"><ArrowUpRight size={34} strokeWidth={1}/><p>Eigeninitiative.<br/>Zusammenarbeit.<br/>Gemeinsame Entwicklung.</p></div>
        <div className="company-growth-number"><span>{companyStory.teamSize}</span><p>Menschen im Team<br/><strong>Levent Garten heute</strong></p></div>
      </div>
    </section>
    <section className="section">
      <div className="wrap company-chapters">
        {companyStory.chapters.map(chapter => <article className="company-chapter" key={chapter.number}>
          <span className="company-chapter-number" aria-hidden="true">{chapter.number}</span>
          <h2>{chapter.title}</h2>
          <p>{chapter.text}</p>
        </article>)}
      </div>
    </section>
    <section className="section company-values-section">
      <div className="wrap">
        <div className="company-section-heading"><div><Eyebrow>WAS UNS WICHTIG IST</Eyebrow><h2>Eine gemeinsame Haltung.<br/>Viele helfende Hände.</h2></div><p>Unser Anspruch ist eine Zusammenarbeit, in der persönliche Aufmerksamkeit, nachvollziehbare Absprachen und sorgfältiges Arbeiten zusammengehören.</p></div>
        <div className="company-values-grid">{companyStory.values.map((value, index) => <article key={value.title}>
          {index % 2 ? <UsersRound size={25} strokeWidth={1.3} aria-hidden="true"/> : <Leaf size={25} strokeWidth={1.3} aria-hidden="true"/>}
          <h3>{value.title}</h3><p>{value.text}</p>
        </article>)}</div>
      </div>
    </section>
    <section className="section">
      <div className="wrap company-personal-note">
        <Eyebrow>AHRENSBURG IST UNSER AUSGANGSPUNKT</Eyebrow>
        <h2>Die nächste Geschichte beginnt<br className="desktop-break"/> mit Ihrem Vorhaben.</h2>
        <p>Vielleicht wünschen Sie sich einen Garten, der wieder leichter zu pflegen ist. Vielleicht braucht Ihre Immobilie eine regelmäßige Betreuung oder eine einzelne Fläche neue Aufmerksamkeit. Erzählen Sie uns, was sich verändern soll. Wir besprechen mit Ihnen den Bedarf, die Möglichkeiten und die nächsten Schritte.</p>
        <TextLink href="/angebot-anfragen">Ihr Vorhaben mit uns besprechen</TextLink>
      </div>
    </section>
  </>
}
