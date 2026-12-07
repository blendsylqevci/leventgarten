import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, Check } from 'lucide-react'
import { getServices, getPublished, isPreview, siteURL, canIndex } from '@/lib/content'
import { getPortfolioProjects } from '@/lib/portfolio-content'
import { pageMetadata, mediaSocialImage, jsonLD } from '@/lib/seo'
import { PageHero, Eyebrow, Button, FAQ, FinalCTA, Prose, TextLink } from '@/components/ui'
import { ServiceProjectGallery } from '@/components/ProjectPortfolio'
import { ServiceGuide } from '@/components/ServiceGuide'
import { ConceptExamples } from '@/components/ConceptExamples'
import { imagePresentation } from '@/lib/image-presentation'
import { serviceGuides } from '@/lib/service-guides'
type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props) { const { slug } = await params; const service = (await getServices()).find(s => s.slug === slug); return service ? pageMetadata(service.seo?.title || service.title, service.seo?.description || service.description, `/leistungen/${slug}`, service._status === 'published' && Boolean(service.verified && service.capabilityConfirmed), mediaSocialImage(service.media, service.image ? { url: service.image, alt: service.imageAlt || `Konzeptbild zum Leistungsbereich ${service.title}` } : undefined)) : { title: 'Leistung nicht gefunden', robots: { index: false } } }
export default async function Page({ params }: Props) {
  const { slug } = await params; const services = await getServices(); const service = services.find(s => s.slug === slug); if (!service) notFound()
  const subservices = service.subservices?.filter(s => s.confirmed || (isPreview && !s.specialized)) || []
  const areas = await getPublished('areas')
  const projects = (await getPortfolioProjects()).filter(p => p.services?.some(s => (typeof s === 'object' ? s.id : s) === service.id))
  const hero = imagePresentation(service.media, service.image || undefined, service.imageAlt || service.title)
  const isDesign = ['gartengestaltung', 'garten-und-landschaftsbau'].includes(slug)
  const guide = serviceGuides[slug]
  const faqs = [...(service.faq || []), ...(guide?.faq || [])]
  return <><PageHero eyebrow={service.eyebrow || 'LEVENT GARTEN'} title={service.title} description={service.description} image={hero.src} imageAlt={hero.alt} imageNote={hero.note} breadcrumbs={[{ label: 'Leistungen', href: '/leistungen' }, { label: service.title, href: `/leistungen/${slug}` }]}><div className="button-row"><Button href={`/angebot-anfragen?leistung=${slug}`}>Individuelles Angebot anfragen</Button></div></PageHero>
    <section className="section"><div className={`wrap service-intro ${isDesign ? 'design-intro' : ''}`}><div><Eyebrow>{service.shortTitle.toUpperCase()}</Eyebrow><h2>{service.headline}</h2><Prose text={service.body}/>{isPreview && service._status !== 'published' && <p className="draft-note">Vorschau eines unveröffentlichten Leistungsentwurfs. Verfügbarkeit und Einzeltätigkeiten müssen vor einer Veröffentlichung bestätigt werden.</p>}</div><div>{subservices.length > 0 && <><Eyebrow>{isPreview && !service.capabilityConfirmed ? 'GEPLANTE EINZELTÄTIGKEITEN' : 'DAS GEHÖRT DAZU'}</Eyebrow><ul className="subservice-list">{subservices.map(s => <li key={s.id || s.name}><Check size={15}/>{s.name}</li>)}</ul></>}{services.filter(s => (typeof s.parent === 'object' ? s.parent?.id : s.parent) === service.id).map(s => <p key={s.id}><TextLink href={`/leistungen/${s.slug}`}>{s.title}</TextLink></p>)}</div></div></section>
    {isDesign && <div className="service-detail-photo"><Image src={hero.src} alt={hero.alt} fill sizes="100vw"/><span className="photo-note">{hero.note}</span></div>}
    {service.benefits?.length ? <div className="benefit-band"><div className="wrap">{service.benefits.map(b => <p key={b.id || b.text}><Check size={18}/>{b.text}</p>)}</div></div> : null}
    {!isDesign && <section className="section"><div className="wrap about-grid"><div className="service-detail-photo"><Image src={hero.src} alt={hero.alt} fill sizes="(max-width:700px) 100vw,50vw"/><span className="photo-note">{hero.note}</span></div><div><Eyebrow>IHR VORHABEN IM MITTELPUNKT</Eyebrow><h2>Erst zuhören.<br/>Dann gemeinsam planen.</h2><p style={{ margin: '25px 0' }}>Teilen Sie uns mit, welche Aufgaben anstehen und was Ihnen wichtig ist. Fotos und ungefähre Maße helfen, den Aufwand einzuschätzen und die nächsten Schritte abzustimmen.</p><TextLink href={`/angebot-anfragen?leistung=${slug}`}>Über Ihr Vorhaben sprechen</TextLink></div></div></section>}
    {guide && <ServiceGuide guide={guide} slug={slug}/>}
    <ConceptExamples serviceSlug={service.slug}/>
    <ServiceProjectGallery projects={projects} service={service} preview={isPreview}/>
    {faqs.length ? <section className="section" id="fragen"><div className="wrap service-faq"><div><Eyebrow>IHRE FRAGEN</Eyebrow><h2>Gut zu wissen.<br/>{service.shortTitle} im Detail.</h2></div><FAQ items={faqs}/></div></section> : null}
    <section className="section related-services"><div className="wrap"><Eyebrow>AUCH INTERESSANT FÜR SIE</Eyebrow><h2>Alles greift ineinander.</h2><div className="related-links">{services.filter(s => s.id !== service.id && !s.parent).slice(0, 3).map(s => <Link key={s.id} href={`/leistungen/${s.slug}`}>{s.shortTitle}<ArrowUpRight size={20}/></Link>)}</div>{areas.length > 0 && <div style={{ marginTop: 35 }}><h3>Unsere Einsatzgebiete</h3>{areas.map(a => <TextLink key={a.id} href={`/einsatzgebiete/${a.slug}`}>{a.title}</TextLink>)}</div>}</div></section><FinalCTA/>
    {service._status === 'published' && service.verified && await canIndex() && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLD({ '@context': 'https://schema.org', '@type': 'Service', name: service.title, description: service.description, url: `${siteURL}/leistungen/${slug}`, provider: { '@id': `${siteURL}/#unternehmen` } }) }}/>}
  </>
}
