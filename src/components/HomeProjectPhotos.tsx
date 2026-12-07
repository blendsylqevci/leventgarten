import Image from 'next/image'
import Link from 'next/link'
import type { ProjectPhoto } from '@/lib/project-photos'
import { Eyebrow, TextLink } from './ui'
import './home-project-photos.css'

const featuredFilenames = ['levent-real-img-0590.webp', 'levent-real-img-0632.webp', 'levent-real-img-0539.webp']

export function featuredProjectPhotos(photos: ProjectPhoto[]) {
  return featuredFilenames.flatMap(filename => {
    const photo = photos.find(item => item.source.filename === filename)
    return photo ? [photo] : []
  })
}

export function HomeProjectPhotos({ photos }: { photos: ProjectPhoto[] }) {
  const featured = featuredProjectPhotos(photos)
  if (!featured.length) return null
  return <section className="section home-project-photos" aria-labelledby="real-photos-heading">
    <div className="wrap">
      <div className="section-intro">
        <div><Eyebrow>EINBLICKE IN UNSERE ARBEIT</Eyebrow><h2 id="real-photos-heading">Echte Arbeit.<br/><span className="muted-heading">Sichtbare Veränderungen.</span></h2></div>
        <div><p>Originalaufnahmen von Levent Garten: Entdecken Sie unsere Arbeiten an Wegen, Terrassen und Gebäuden – mit Einblicken vor, während und nach der Arbeit.</p><TextLink href="/galerie">Alle {photos.length} Projektfotos ansehen</TextLink></div>
      </div>
      <div className="home-photo-grid">{featured.map(photo => <article key={photo.id}>
        <Link href={photo.projectHref} className="home-photo-link" aria-label={`${photo.projectTitle} ansehen`}><Image src={photo.source.url!} alt={photo.source.alt} width={photo.source.width || 1200} height={photo.source.height || 1600} sizes="(max-width: 700px) 100vw, 33vw"/></Link>
        <span className="home-photo-origin">Originalaufnahme · Levent Garten</span>
        <h3><Link href={photo.projectHref}>{photo.projectTitle}</Link></h3>
        <p>{photo.caption}</p>
      </article>)}</div>
    </div>
  </section>
}
