import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Camera, Film, MoveHorizontal } from 'lucide-react'
import type { Project, Service } from '@/payload-types'
import { originalPhoto } from '@/lib/project-media'
import { isLocalPortfolioProject, portfolioHasPhotos, portfolioVideos, publishedProject } from '@/lib/portfolio-visibility'
import { projectPhotos } from '@/lib/project-photos'
import { Button, Eyebrow, TextLink } from './ui'
import './project-portfolio.css'
import './project-photo-gallery.css'

type Props = { projects: Project[]; services: Service[]; selectedCategory?: string; selectedFormat?: string; preview?: boolean }

export function ProjectPortfolio({ projects, services, selectedCategory, selectedFormat, preview = false }: Props) {
  const visible = projects.filter(project => publishedProject(project) || isLocalPortfolioProject(project, preview))
  const categories = services.filter(service => visible.some(project => project.services?.some(item => (typeof item === 'object' ? item.id : item) === service.id)))
  const format = ['fotos', 'videos'].includes(selectedFormat || '') ? selectedFormat : undefined
  const filtered = visible.filter(project => {
    const categoryMatches = !selectedCategory || project.services?.some(service => (typeof service === 'object' ? service.slug : services.find(item => item.id === service)?.slug) === selectedCategory)
    const formatMatches = !format || (format === 'videos' ? portfolioVideos(project, preview).length > 0 : portfolioHasPhotos(project, preview))
    return categoryMatches && formatMatches
  })
  function filterURL(category?: string, mediaFormat?: string) {
    const params = new URLSearchParams()
    if (category) params.set('kategorie', category)
    if (mediaFormat) params.set('format', mediaFormat)
    return `/referenzen${params.size ? `?${params}` : ''}`
  }
  return <section className="section project-portfolio"><div className="wrap">
    <div className="portfolio-intro">
      <div><Eyebrow>UNSERE ARBEITEN IN BILDERN</Eyebrow><h2>Unsere Arbeiten.<br/>Aus nächster Nähe.</h2></div>
      <div><p>Hier finden Sie Einblicke in ausgeführte Arbeiten von Levent Garten. Fotos zeigen Details, Videos vermitteln einen räumlichen Eindruck. Kurze Beschreibungen erläutern die gezeigten Bereiche.</p><p>Alle Projektaufnahmen stammen von realen Einsätzen. Die künstlich erzeugten Garteninspirationen auf anderen Seiten gehören nicht zu dieser Galerie.</p></div>
    </div>
    {visible.some(project => isLocalPortfolioProject(project, preview)) && <PortfolioDraftNotice/>}
    {projectPhotos(projects).length > 0 && <div className="portfolio-photo-link"><p>Alle Originalfotos unserer veröffentlichten Arbeiten – als Galerie zum Vergrößern.</p><TextLink href="/galerie">Fotogalerie ansehen</TextLink></div>}
    <div className="portfolio-formats" aria-label="Einblicke in unsere Projekte">
      <div><Camera size={24} strokeWidth={1.4}/><span><strong>Projektfotos</strong><small>Flächen, Details und fertige Ergebnisse</small></span></div>
      <div><Film size={24} strokeWidth={1.4}/><span><strong>Videos vor Ort</strong><small>Arbeitsschritte und Eindrücke in Bewegung</small></span></div>
      <div><MoveHorizontal size={24} strokeWidth={1.4}/><span><strong>Vorher & Nachher</strong><small>Veränderungen am selben Objekt</small></span></div>
    </div>
    {visible.length > 0 ? <>
      <div className="portfolio-filters">
        <nav aria-label="Arbeiten nach Leistung filtern"><Link className={!selectedCategory ? 'is-active' : ''} aria-current={!selectedCategory ? 'page' : undefined} href={filterURL(undefined, format)}>Alle Arbeiten</Link>{categories.map(service => <Link key={service.id} className={selectedCategory === service.slug ? 'is-active' : ''} aria-current={selectedCategory === service.slug ? 'page' : undefined} href={filterURL(service.slug, format)}>{service.shortTitle}</Link>)}</nav>
        <nav aria-label="Arbeiten nach Medienart filtern">{[{ name: 'Alle Medien', value: undefined }, { name: 'Mit Fotos', value: 'fotos' }, { name: 'Mit Video', value: 'videos' }].map(item => <Link key={item.name} className={format === item.value ? 'is-active' : ''} aria-current={format === item.value ? 'page' : undefined} href={filterURL(selectedCategory, item.value)}>{item.name}</Link>)}</nav>
      </div>
      <p className="portfolio-result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'Projekt' : 'Projekte'}</p>
      {filtered.length ? <PortfolioCards projects={filtered} services={services} preview={preview}/> : <div className="portfolio-filter-empty"><h3>Zu dieser Auswahl gibt es noch keine Arbeiten.</h3><p>Entdecken Sie die übrigen Projekte oder erzählen Sie uns von Ihrem Vorhaben.</p><TextLink href="/referenzen">Alle Arbeiten ansehen</TextLink></div>}
    </> : <div className="portfolio-empty"><div className="portfolio-empty-mark" aria-hidden="true"><Camera size={42} strokeWidth={1}/><Film size={26} strokeWidth={1.2}/></div><div><Eyebrow>RAUM FÜR ECHTE EINBLICKE</Eyebrow><h3>Unsere Projektgalerie wächst mit unseren Arbeiten.</h3><p>Aktuell sind noch keine Projektfotos oder Videos veröffentlicht. Hier werden wir unsere ausgeführten Arbeiten mit Originalaufnahmen vorstellen – mit Einblicken in den Ablauf und einem Blick auf das fertige Ergebnis.</p><p>Sie planen selbst eine Veränderung? Beschreiben Sie uns Ihren Garten oder Ihre Immobilie. Gemeinsam besprechen wir, welche Arbeiten sinnvoll sind.</p><Button href="/angebot-anfragen">Ihr Projekt mit uns besprechen</Button></div></div>}
    <div className="portfolio-inspiration"><div><strong>Sie möchten sich schon jetzt inspirieren lassen?</strong><p>Unsere deutlich gekennzeichneten Konzeptbeispiele zeigen mögliche Veränderungen.</p></div><TextLink href="/vorher-nachher">Zu den Vorher-Nachher-Beispielen</TextLink></div>
  </div></section>
}

export function PortfolioDraftNotice() {
  return <p className="portfolio-draft-notice"><strong>Lokale Vorschau · noch nicht veröffentlicht.</strong> Diese Originalaufnahmen sind zur Sichtung eingeordnet. Die inhaltliche Prüfung und die Freigabe der Bild- und Videorechte stehen noch aus.</p>
}

function PortfolioCards({ projects, services, preview }: { projects: Project[]; services: Service[]; preview: boolean }) {
  return <div className="portfolio-grid">{projects.map(project => {
    const cover = originalPhoto(project.media)
    const videos = portfolioVideos(project, preview)
    const photos = portfolioHasPhotos(project, preview)
    const categories = project.services?.flatMap(item => {
      const service = typeof item === 'object' ? item : services.find(service => service.id === item)
      return service ? [service] : []
    }) || []
    return <article className="portfolio-card" key={project.id}><Link href={`/referenzen/${project.slug}`}>
      <div className="portfolio-card-image">
        {cover?.url ? <Image src={cover.url} alt={cover.alt} fill sizes="(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw"/> : <Camera size={36} strokeWidth={1.2}/>}
        {isLocalPortfolioProject(project, preview) && <span className="portfolio-draft-tag">Lokaler Entwurf</span>}
        <span className="portfolio-media-tag">{videos.length ? <><Film size={14}/>{photos ? 'Fotos & Video' : 'Video'}</> : <><Camera size={14}/>Fotos</>}</span>
      </div>
      <div className="portfolio-card-copy"><div className="portfolio-card-categories">{categories.map(service => <span key={service.id}>{service.shortTitle}</span>)}</div><h3>{project.title}<ArrowUpRight size={19}/></h3><p>{project.description}</p><span>Projekt ansehen</span></div>
    </Link></article>
  })}</div>
}

export function ServiceProjectGallery({ projects, service, preview = false }: { projects: Project[]; service: Service; preview?: boolean }) {
  const visible = projects.filter(project => (publishedProject(project) || isLocalPortfolioProject(project, preview))
    && project.services?.some(item => (typeof item === 'object' ? item.id : item) === service.id))
  if (!visible.length) return null
  return <section className="section service-projects"><div className="wrap">
    <div className="service-projects-heading"><div><Eyebrow>{service.shortTitle.toUpperCase()} · UNSERE ARBEITEN</Eyebrow><h2>Einblicke in die Umsetzung.</h2></div><TextLink href={`/referenzen?kategorie=${service.slug}`}>Alle Arbeiten dieser Kategorie</TextLink></div>
    {visible.some(project => isLocalPortfolioProject(project, preview)) && <PortfolioDraftNotice/>}
    <PortfolioCards projects={visible} services={[service]} preview={preview}/>
  </div></section>
}
