import type { Media, Project } from '@/payload-types'
import { originalPhoto } from './project-media'
import { publishedProject } from './portfolio-visibility'

export type ProjectPhoto = {
  id: string
  source: Media
  caption: string
  projectHref: string
  projectTitle: string
  projectSlug: string
}

/** Only project-approved original photos belong in the public photo gallery. */
export function projectPhotos(projects: Project[]): ProjectPhoto[] {
  const seenIDs = new Set<number>()
  const seenURLs = new Set<string>()
  const photos: ProjectPhoto[] = []
  for (const project of projects.filter(publishedProject)) {
    const gallery = project.gallery?.flatMap(item => {
      const source = originalPhoto(item.photo)
      return source ? [{ source, caption: item.caption?.trim() || source.alt }] : []
    }) || []
    const cover = originalPhoto(project.media)
    const posters = project.videos?.flatMap(video => {
      const poster = typeof video === 'object' ? originalPhoto(video.poster) : undefined
      return poster ? [poster] : []
    }) || []
    // Video-only project covers are previews of clips, not extra photographs.
    if (cover && (gallery.length > 0 || !project.videos?.length)
      && !posters.some(poster => poster.id === cover.id || poster.url === cover.url)) {
      gallery.push({ source: cover, caption: cover.alt })
    }
    for (const { source, caption } of gallery) {
      if (!source.url || seenIDs.has(source.id) || seenURLs.has(source.url)) continue
      seenIDs.add(source.id)
      seenURLs.add(source.url)
      photos.push({ id: String(source.id), source, caption, projectHref: `/referenzen/${encodeURIComponent(project.slug)}`, projectTitle: project.title, projectSlug: project.slug })
    }
  }
  return photos
}
