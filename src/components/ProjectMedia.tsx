import Image from 'next/image'
import type { Project } from '@/payload-types'
import { originalPhoto } from '@/lib/project-media'
import { isLocalPortfolioComparison, isLocalPortfolioProject, isLocalPortfolioVideo, LOCAL_PORTFOLIO_VIDEO_URL, portfolioVideos, publishedComparison } from '@/lib/portfolio-visibility'
import { Comparison } from './Comparison'
import { Breadcrumbs, Eyebrow, Prose } from './ui'
import './project-portfolio.css'

export function ProjectHeader({ project, preview = false }: { project: Project; preview?: boolean }) {
  const photo = originalPhoto(project.media)
  return <section className="page-hero project-hero">{photo?.url && <Image src={photo.url} alt={photo.alt} fill sizes="100vw" loading="eager" fetchPriority="high"/>}<div className="wrap"><Breadcrumbs items={[{ label: 'Unsere Arbeiten', href: '/referenzen' }, { label: project.title, href: `/referenzen/${project.slug}` }]}/><Eyebrow>EIN PROJEKT VON LEVENT GARTEN</Eyebrow><div className="project-category-labels">{project.services?.map(service => typeof service === 'object' && <span key={service.id}>{service.shortTitle}</span>)}{isLocalPortfolioProject(project, preview) && <span>Lokaler Entwurf · Freigabe ausstehend</span>}</div><h1>{project.title}</h1><p>{project.description}</p></div>{photo?.url && <span className="photo-note">Originalaufnahme · Levent Garten</span>}</section>
}

export function ProjectMedia({ project, preview = false }: { project: Project; preview?: boolean }) {
  const photos = project.gallery?.flatMap(item => {
    const photo = originalPhoto(item.photo)
    return photo?.url ? [{ id: item.id || String(photo.id), photo, caption: item.caption }] : []
  }) || []
  const videos = portfolioVideos(project, preview)
  const comparison = publishedComparison(project.comparison) || isLocalPortfolioComparison(project.comparison, preview && isLocalPortfolioProject(project, preview)) ? project.comparison : undefined
  const before = originalPhoto(comparison?.before)
  const after = originalPhoto(comparison?.after)
  if (!photos.length && !videos.length && !(before && after)) return null
  return <section className="section project-media"><div className="wrap">
    {photos.length > 0 && <div className="project-photo-section"><Eyebrow>DETAILS UND ERGEBNISSE</Eyebrow><h2>Das Projekt in Bildern.</h2><div className="project-photo-grid">{photos.map(({ id, photo, caption }) => <figure key={id}><a href={photo.url!} target="_blank" rel="noopener noreferrer" aria-label={`${photo.alt} – Originalfoto in neuem Tab öffnen`}><Image src={photo.url!} alt={photo.alt} width={photo.width || 1600} height={photo.height || 1000} sizes="(max-width:700px) 100vw, 50vw"/></a>{caption && <figcaption>{caption}</figcaption>}</figure>)}</div></div>}
    {videos.length > 0 && <div className="project-video-section"><Eyebrow>EINBLICKE IN BEWEGUNG</Eyebrow><h2>Vor Ort dabei.</h2><div className="project-video-grid">{videos.map(video => {
      const localVideo = Boolean(isLocalPortfolioVideo(video, preview))
      const url = localVideo ? LOCAL_PORTFOLIO_VIDEO_URL : video.url!
      const poster = originalPhoto(video.poster)
      const width = video.width || poster?.width || 1600
      const height = video.height || poster?.height || 900
      return <article className={`project-video${height > width ? ' project-video-portrait' : ''}`} key={video.id}><h3>{video.title}</h3><p>{video.description}</p><video controls playsInline preload={localVideo ? 'none' : 'metadata'} poster={poster?.url || undefined} aria-label={video.title} width={width} height={height} style={{ aspectRatio: `${width} / ${height}` }}><source src={url} type={video.mimeType || 'video/mp4'}/>{!localVideo && video.captionsVtt && <track kind="captions" src={`/api/project-video-captions/${video.id}`} srcLang="de" label="Deutsch" default/>}Ihr Browser kann dieses Video nicht wiedergeben. <a href={url}>Videodatei öffnen</a>.</video><details className="video-transcript"><summary>Video als Text: Ablauf und Inhalt</summary><Prose text={video.transcript}/></details></article>
    })}</div></div>}
    {comparison && before?.url && after?.url && <div className="project-comparison"><Eyebrow>DIE VERÄNDERUNG IM VERGLEICH</Eyebrow><h2>{comparison.title}</h2><p>{comparison.description}</p><Comparison title={comparison.title} before={before.url} after={after.url}/></div>}
  </div></section>
}
