import { getPublished } from '@/lib/content'
import { projectPhotos } from '@/lib/project-photos'
import { mediaSocialImage, pageMetadata } from '@/lib/seo'
import { ProjectPhotoGallery } from '@/components/ProjectPhotoGallery'
import { Breadcrumbs, Eyebrow, TextLink } from '@/components/ui'

const description = 'Originalfotos ausgeführter Arbeiten von Levent Garten: Entdecken Sie Flächen, Details und Arbeitsschritte in unserer Fotogalerie.'

export async function generateMetadata() {
  const photos = projectPhotos(await getPublished('projects'))
  const lead = photos.find(photo => photo.source.filename === 'levent-real-img-0590.webp') || photos[0]
  return pageMetadata('Fotogalerie unserer Arbeiten', description, '/galerie', photos.length > 0, mediaSocialImage(lead?.source))
}

export default async function GalleryPage() {
  const photos = projectPhotos(await getPublished('projects'))
  return <>
    <header className="photo-gallery-heading"><div className="wrap">
      <Breadcrumbs items={[{ label: 'Unsere Arbeiten', href: '/referenzen' }, { label: 'Fotogalerie', href: '/galerie' }]}/>
      <Eyebrow>ORIGINALAUFNAHMEN · LEVENT GARTEN</Eyebrow>
      <h1>Unsere Arbeit.<br/>Foto für Foto.</h1>
      <p>{description} Alle hier gezeigten Fotos stammen aus unseren realen Projekten.</p>
      <TextLink href="/referenzen">Projekte und Videos entdecken</TextLink>
    </div></header>
    <ProjectPhotoGallery photos={photos}/>
  </>
}
