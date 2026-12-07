import { notFound } from 'next/navigation'
import { getPublished, isPreview, mediaURL } from '@/lib/content'
import { getPortfolioProjects } from '@/lib/portfolio-content'
import { isLocalPortfolioProject, publishedProject } from '@/lib/portfolio-visibility'
import { pageMetadata, mediaSocialImage } from '@/lib/seo'
import { PageHero, Prose, FinalCTA, TextLink } from '@/components/ui'
import { ProjectHeader, ProjectMedia } from '@/components/ProjectMedia'
import { PortfolioDraftNotice } from '@/components/ProjectPortfolio'
import type { Project } from '@/payload-types'
type Props = { params: Promise<{ page: string; slug: string }> }
async function content(section: string, slug: string) {
  if (section === 'referenzen') return (await getPortfolioProjects()).find(p => p.slug === slug)
  if (section === 'ratgeber') return (await getPublished('articles')).find(p => p.slug === slug)
  if (section === 'einsatzgebiete') return (await getPublished('areas')).find(p => p.slug === slug)
}
export async function generateMetadata({ params }: Props) { const { page: section, slug } = await params; const item = await content(section, slug); return item ? pageMetadata(item.seo?.title || item.title, item.seo?.description || item.description, `/${section}/${slug}`, section !== 'referenzen' || publishedProject(item as Project), mediaSocialImage(item.media, 'image' in item && item.image ? { url: item.image, alt: `Konzeptbild: ${item.title}` } : undefined)) : { title: 'Seite nicht gefunden', robots: { index: false } } }
export default async function Page({ params }: Props) {
  const { page: section, slug } = await params; const item = await content(section, slug); if (!item) notFound()
  if (section === 'referenzen') {
    const project = item as Project
    const localDraft = isLocalPortfolioProject(project, isPreview)
    return <><ProjectHeader project={project} preview={isPreview}/><section className="section project-story"><div className="wrap content-narrow">{localDraft && <PortfolioDraftNotice/>}<Prose text={project.body}/>{project.services && <div className="project-services">{project.services.map(service => typeof service === 'object' && (localDraft || (service._status === 'published' && service.verified && service.capabilityConfirmed)) && <TextLink key={service.id} href={`/leistungen/${service.slug}`}>{service.title}</TextLink>)}</div>}</div></section><ProjectMedia project={project} preview={isPreview}/><FinalCTA/></>
  }
  const label = { referenzen: 'Referenzen', ratgeber: 'Ratgeber', einsatzgebiete: 'Einsatzgebiete' }[section] || ''
  return <><PageHero eyebrow={label.toUpperCase()} title={item.title} description={item.description} image={mediaURL(item.media, 'image' in item ? item.image || undefined : undefined)} breadcrumbs={[{ label, href: `/${section}` }, { label: item.title, href: `/${section}/${slug}` }]}/><section className="section"><div className="wrap content-narrow"><Prose text={item.body}/>{'postalCodes' in item && item.postalCodes && <p>Bestätigte Postleitzahlen: {item.postalCodes}</p>}{'radiusKm' in item && item.radiusKm && <p>Vereinbarter Einsatzradius: {item.radiusKm} km</p>}</div></section><FinalCTA/></>
}
