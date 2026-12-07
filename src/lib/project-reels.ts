import type { Project } from '@/payload-types'
import type { ReelItem } from '@/components/ProjectReels'
import { originalPhoto, publishedVideo } from './project-media'
import { publishedProject } from './portfolio-visibility'

/** Only approved original media; one portrait clip per project avoids repeated edits. */
export function projectReels(projects: Project[]): ReelItem[] {
  const seen = new Set<number>()
  return projects.filter(publishedProject).flatMap(project => {
    const video = project.videos?.find(value => {
      if (!publishedVideo(value) || seen.has(value.id)) return false
      const poster = originalPhoto(value.poster)
      const width = value.width || poster?.width || 0
      const height = value.height || poster?.height || 0
      return width > 0 && height > width
    })
    if (!publishedVideo(video)) return []
    const poster = originalPhoto(video.poster)!
    seen.add(video.id)
    const category = project.services?.find(service => typeof service === 'object')
    return [{
      id: String(video.id), title: video.title, description: video.description,
      url: video.url!, mimeType: video.mimeType || 'video/mp4', poster: poster.url!,
      width: video.width || poster.width!, height: video.height || poster.height!,
      transcript: video.transcript,
      captionsURL: video.captionsVtt ? `/api/project-video-captions/${video.id}` : undefined,
      projectHref: `/referenzen/${project.slug}`,
      category: typeof category === 'object' ? category.shortTitle : undefined,
    }]
  })
}
