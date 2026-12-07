import { WhatsAppIcon } from '@/components/WhatsAppIcon'
import { legalRuntime } from '@/lib/legal-runtime'
import { LegalContent } from '@/components/LegalContent'
import { PrivacySettingsButton } from '@/components/PrivacyConsent'
import { whatsappURL } from '@/lib/contact-links'
import { LocationMap } from '@/components/LocationMap'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Phone, Mail, MapPin, ArrowUpRight } from 'lucide-react'
import { getCompany, getServices, getPublished, isPreview, mediaURL, safeExternalURL } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'
import { PageHero, Eyebrow, FinalCTA, Process, Prose, EmptyState, TextLink } from '@/components/ui'
import { ContactForm } from '@/components/ContactForm'
import { DirectContact } from '@/components/DirectContact'
import { getFormsReadiness } from '@/lib/forms-readiness'
import { QuoteForm } from '@/components/QuoteForm'
import { Comparison } from '@/components/Comparison'
import { CompanyStory } from '@/components/CompanyStory'
import { AudienceGuide } from '@/components/AudienceGuide'
import { PortfolioDraftNotice, ProjectPortfolio } from '@/components/ProjectPortfolio'
import { getPortfolioComparisons, getPortfolioProjects } from '@/lib/portfolio-content'
import { isLocalPortfolioComparison, publishedComparison, publishedProject } from '@/lib/portfolio-visibility'
import { ConceptExamples } from '@/components/ConceptExamples'
import { audienceGuides } from '@/lib/audience-guides'
const meta: Record<string, [string, string]> = {
  'ueber-uns': ['Über Levent Garten', 'Vom eigenständigen Start von Levent Abduallahu zum Team mit sieben Menschen: die Geschichte und der Anspruch von Levent Garten aus Ahrensburg.'],
  'kontakt': ['Kontakt', 'Sprechen Sie mit Levent Garten in Ahrensburg über Ihren Garten und Ihre Immobilie. Telefon, Kontaktformular und Öffnungszeiten.'],
  'angebot-anfragen': ['Ihr individuelles Angebot', 'Fragen Sie Ihr individuelles Angebot für Garten- und Objektpflege an. Beschreiben Sie Ihr Vorhaben bequem Schritt für Schritt.'],
  'einsatzgebiete': ['Für Sie vor Ort', 'Levent Garten ist in Ahrensburg zu Hause. Fragen Sie die Betreuung Ihres Standorts persönlich an.'],
  'referenzen': ['Unsere Arbeiten', 'Freigegebene Projektfotos, Vorher-Nachher-Aufnahmen und Videos ausgeführter Arbeiten von Levent Garten.'],
  'vorher-nachher': ['Vorher & Nachher', 'Entdecken Sie gekennzeichnete KI-Konzeptbeispiele und, sobald freigegeben, Originalvergleiche ausgeführter Projekte.'],
  'ratgeber': ['Gartenwissen & Inspiration', 'Wissenswertes rund um Gartenpflege, Außenanlagen und die Betreuung Ihrer Immobilie.'],
  'impressum': ['Impressum', 'Angaben zum Anbieter von Levent Garten.'],
  'datenschutz': ['Datenschutzerklärung', 'Informationen zum Umgang mit personenbezogenen Daten bei Levent Garten.'],
}
type Props = { params: Promise<{ page: string }>; searchParams: Promise<Record<string, string | undefined>> }
export async function generateMetadata({ params }: Props) {
  const { page } = await params
  if (meta[page]) {
    let eligible = true
    if (page === 'referenzen') eligible = (await getPublished('projects')).some(publishedProject)
    if (page === 'vorher-nachher') eligible = (await getPublished('comparisons')).some(publishedComparison)
    if (page === 'ratgeber') eligible = (await getPublished('articles')).length > 0
    if (['impressum', 'datenschutz'].includes(page)) eligible = (await getPublished('legal-pages')).some(p => p.slug === page && p.ownerReviewed && p.professionalReviewed)
    if (page === 'kontakt' || page === 'angebot-anfragen') {
      const company = await getCompany()
      const formsReady = getFormsReadiness({ env: process.env, preview: isPreview, publication: company }).ready
      if (!formsReady) return pageMetadata(
        page === 'kontakt' ? 'Kontakt in Ahrensburg' : 'Angebot persönlich anfragen',
        'Besprechen Sie Ihr Vorhaben mit Levent Garten aus Ahrensburg. Nehmen Sie telefonisch, per E-Mail oder über WhatsApp Kontakt auf.',
        `/${page}`,
      )
    }
    return pageMetadata(meta[page][0], meta[page][1], `/${page}`, eligible)
  }
  const item = (await getPublished('pages', true)).find(p => p.slug === page)
  return item ? pageMetadata(item.seo?.title || item.title, item.seo?.description || item.description, `/${page}`, item._status === 'published') : { title: 'Seite nicht gefunden', robots: { index: false } }
}
export default async function Page({ params, searchParams }: Props) {
  const { page } = await params; const query = await searchParams; const company = await getCompany()
  const formsReady = getFormsReadiness({ env: process.env, preview: isPreview, publication: company }).ready
  if (page === 'angebot-anfragen') {
    const services = await getServices()
    return <><PageHero eyebrow="LASSEN SIE UNS GEMEINSAM PLANEN" title="Ihr individuelles Angebot."
      description={formsReady ? 'Ihr Garten verdient Aufmerksamkeit. Erzählen Sie uns von Ihrem Vorhaben – unverbindlich und in wenigen Schritten.' : 'Erzählen Sie uns persönlich von Ihrem Vorhaben. Wir besprechen Ihre Wünsche und klären den möglichen Leistungsumfang.'}
      image="/images/hero.webp" breadcrumbs={[{ label: 'Angebot anfragen', href: '/angebot-anfragen' }]}/>
      <section className="section">{formsReady
        ? <QuoteForm services={services.filter(s => !s.parent).map(s => ({ slug: s.slug, title: s.shortTitle }))} initialService={query.leistung} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} preview={isPreview}/>
        : <div className="wrap content-narrow"><DirectContact company={company} quote/></div>}
      </section></>
  }
  if (page === 'kontakt') return <><PageHero eyebrow="WIR FREUEN UNS AUF IHRE IDEEN" title="Ein guter Anfang: ein Gespräch." description="Ein Gartenprojekt, eine Frage oder ein konkreter Pflegebedarf? Erzählen Sie uns davon." breadcrumbs={[{ label: 'Kontakt', href: '/kontakt' }]}/><section className="section"><div className="wrap contact-grid"><div className="contact-info"><Eyebrow>PERSÖNLICH FÜR SIE DA</Eyebrow><h2>Lassen Sie uns sprechen.</h2>{company.phone && <><a href={whatsappURL(company.phone) || `tel:${company.phone.replace(/\s/g, '')}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/><span className="contact-method">{company.phone}<small>Direkt auf WhatsApp schreiben</small></span></a><a className="contact-alternative" href={`tel:${company.phone.replace(/\s/g, '')}`}><Phone size={16}/>Lieber anrufen</a></>}{company.email && <a href={`mailto:${company.email}`}><Mail strokeWidth={1.3}/>{company.email}</a>}<address><MapPin size={20}/><br/>{company.name}<br/>{company.street}<br/>{company.postalCode} {company.city}</address><div className="hours">{company.hours?.map(h => <p key={h.id}><span>{h.days}</span><span>{h.hours}</span></p>)}</div>{company.mapsUrl && safeExternalURL(company.mapsUrl) && <a className="text-link" href={company.mapsUrl} target="_blank" rel="noopener noreferrer">In Google Maps öffnen<ArrowUpRight size={16}/></a>}<p className="form-note" style={{ marginTop: 30 }}>Sie möchten direkt ein Angebot anfragen?<br/><Link href="/angebot-anfragen">{formsReady ? 'Zum ausführlichen Anfrageformular' : 'Ihr Angebot persönlich anfragen'}</Link></p></div>{formsReady ? <ContactForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} preview={isPreview}/> : <DirectContact company={company}/>}</div><div className="wrap" style={{ marginTop: 60 }}><LocationMap/></div></section></>
  if (page === 'ueber-uns') return <><PageHero eyebrow="PERSÖNLICH BEGONNEN. GEMEINSAM GEWACHSEN." title="Eine Idee. Ein Anfang. Ein Team." description="Die Geschichte von Levent Abduallahu – und dem Weg vom eigenständigen Start zum Team mit sieben Menschen." image="/images/garden-care.webp" breadcrumbs={[{ label: 'Über uns', href: '/ueber-uns' }]}/><CompanyStory introduction={company.aboutText}/><FinalCTA/></>
  if (page === 'einsatzgebiete') { const areas = await getPublished('areas'); return <><PageHero eyebrow="NAH DRAN. PERSÖNLICH DA." title="Für Sie vor Ort." description="Unser Standort ist Ahrensburg. Teilen Sie uns mit, wo Sie Unterstützung benötigen." image="/images/property.webp" breadcrumbs={[{ label: 'Einsatzgebiete', href: '/einsatzgebiete' }]}/><section className="section"><div className="wrap area-grid"><div><Eyebrow>UNSER STANDORT</Eyebrow><h2>{company.city}.</h2><p>{company.street}<br/>{company.postalCode} {company.city}</p><p>Ob Ihr Objekt im möglichen Einsatzgebiet liegt, klären wir anhand Ihrer Adresse oder Postleitzahl. Die Betreuung wird individuell vereinbart.</p><TextLink href="/angebot-anfragen">Standort und Vorhaben anfragen</TextLink></div><LocationMap/></div>{areas.length > 0 && <div className="wrap related-links">{areas.map(a => <Link href={`/einsatzgebiete/${a.slug}`} key={a.id}>{a.title}<ArrowUpRight/></Link>)}</div>}</section><FinalCTA/></> }
  if (page === 'referenzen') {
    const [projects, services] = await Promise.all([getPortfolioProjects(), getServices()])
    return <><PageHero eyebrow="FOTOS, FILME UND ECHTE EINBLICKE" title="Unsere Arbeiten." description="Entdecken Sie Fotos und Videos unserer Arbeiten, geordnet nach Leistungsbereich – von einzelnen Details bis zum Außenbereich im Überblick." breadcrumbs={[{ label: 'Unsere Arbeiten', href: '/referenzen' }]}/><ProjectPortfolio projects={projects} services={services} selectedCategory={query.kategorie} selectedFormat={query.format} preview={isPreview}/><FinalCTA/></>
  }
  if (page === 'vorher-nachher') {
    const comparisons = await getPortfolioComparisons()
    const hasLocalDrafts = comparisons.some(comparison => isLocalPortfolioComparison(comparison, isPreview))
    return <><PageHero eyebrow="VORHER & NACHHER" title="Kleine Schritte. Sichtbare Veränderungen." description="Entdecken Sie, wie Pflege und Gestaltung einen Außenbereich verändern können. Unsere KI-generierten Beispiele dienen als anschauliche Inspiration." breadcrumbs={[{ label: 'Vorher & Nachher', href: '/vorher-nachher' }]}/><ConceptExamples/>{comparisons.length > 0 && <section className="section"><div className="wrap"><Eyebrow>AUSGEFÜHRTE ARBEITEN</Eyebrow><h2>Originalbilder unserer Projekte.</h2>{hasLocalDrafts ? <PortfolioDraftNotice/> : <p>Die folgenden Vergleiche zeigen freigegebene Originalaufnahmen ausgeführter Arbeiten.</p>}{comparisons.map(c => <article className="portfolio-comparison-entry" key={c.id}>{isLocalPortfolioComparison(c, isPreview) && <p className="portfolio-comparison-category">Außenreinigung · Lokaler Entwurf</p>}<h3>{c.title}</h3><p>{c.description}</p><Comparison title={c.title} before={mediaURL(c.before)} after={mediaURL(c.after)}/></article>)}</div></section>}<section className="section"><div className="wrap company-personal-note"><Eyebrow>UNSERE ARBEITEN</Eyebrow><h2>Echte Einblicke in die Umsetzung.</h2><p>{comparisons.length ? 'Weitere Projektfotos und Videos finden Sie nach Leistungsbereich geordnet in unserer Arbeitsgalerie.' : 'Aktuell sind noch keine Originalvergleiche zur Veröffentlichung freigegeben. Unsere Arbeitsgalerie ist der Ort für bestätigte Projektfotos und Videos, sobald diese vorliegen.'}</p><TextLink href="/referenzen">Zur Galerie unserer Arbeiten</TextLink></div></section><FinalCTA/></>
  }
  if (page === 'ratgeber') { const articles = await getPublished('articles'); return <><PageHero eyebrow="GARTENWISSEN & INSPIRATION" title="Ein bisschen mehr Gartenwissen." description="Gedanken und Anregungen für gepflegte Außenbereiche." breadcrumbs={[{ label: 'Ratgeber', href: '/ratgeber' }]}/><section className="section"><div className="wrap">{articles.length ? <div className="project-grid">{articles.map(a => <Link href={`/ratgeber/${a.slug}`} key={a.id}><div className="project-image"><Image src={mediaURL(a.media, a.image || undefined)} alt={a.title} fill sizes="33vw"/></div><h3>{a.title}</h3><p>{a.description}</p></Link>)}</div> : <EmptyState title="Ihre Fragen sind ein guter Anfang.">Zu Ihrem Garten haben Sie eine konkrete Frage? Sprechen Sie uns an. Sobald redaktionell geprüfte Beiträge vorliegen, finden Sie diese hier.</EmptyState>}</div></section></> }
  if (['impressum', 'datenschutz'].includes(page)) {
    const legal = (await getPublished('legal-pages', true)).find(p => p.slug === page)
    const reviewed = legal?._status === 'published' && legal.ownerReviewed && legal.professionalReviewed
    const legalKind = page === 'impressum' ? 'impressum' : 'datenschutz'
    if (!reviewed && !isPreview) return <><PageHero eyebrow="RECHTLICHE INFORMATIONEN" title={page === 'impressum' ? 'Impressum' : 'Datenschutzerklärung'} breadcrumbs={[{ label: page === 'impressum' ? 'Impressum' : 'Datenschutz', href: `/${page}` }]}/><section className="section"><div className="wrap content-narrow"><h2>Diese Informationen werden derzeit ergänzt.</h2><p style={{ margin: '24px 0' }}>Die vollständigen Angaben stehen noch nicht zur Verfügung. Bei Fragen erreichen Sie uns über unsere Kontaktseite.</p><TextLink href="/kontakt">Kontakt aufnehmen</TextLink>{page === 'datenschutz' && <PrivacySettingsButton/>}</div></section></>
    const runtime = legalRuntime(company)
    return <><PageHero eyebrow="RECHTLICHE INFORMATIONEN" title={page === 'impressum' ? 'Impressum' : 'Datenschutzerklärung'} breadcrumbs={[{ label: page === 'impressum' ? 'Impressum' : 'Datenschutz', href: `/${page}` }]}/>{reviewed ? <section className="section"><div className="wrap content-narrow"><Prose text={legal.body}/>{page === 'datenschutz' && <PrivacySettingsButton/>}</div></section> : <LegalContent kind={legalKind} company={company} config={runtime} cookieControl={<PrivacySettingsButton/>}/>}</>
  }
  const content = (await getPublished('pages', true)).find(p => p.slug === page)
  if (!content) notFound()
  const audienceGuide = audienceGuides[page]
  return <><PageHero eyebrow={content.eyebrow || `FÜR ${content.title.toUpperCase()}`} title={content.headline || content.title} description={content.description} image={mediaURL(content.media, content.image || undefined)} breadcrumbs={[{ label: content.title, href: `/${page}` }]}/><section className="section"><div className="wrap about-grid audience-intro-grid"><div><Eyebrow>INDIVIDUELL ABGESTIMMT</Eyebrow><h2>Ihre Wünsche geben die Richtung vor.</h2><div style={{ margin: '25px 0' }}><Prose text={content.body}/></div><TextLink href="/angebot-anfragen">Ihr Vorhaben anfragen</TextLink></div><div className="service-detail-photo"><Image src={mediaURL(content.media, content.image || undefined)} alt="Konzeptbild: Gepflegter Außenbereich" fill sizes="(max-width: 700px) 100vw, 50vw"/></div></div></section>{audienceGuide ? <AudienceGuide guide={audienceGuide} title={content.title}/> : <Process/>}<FinalCTA/></>
}
