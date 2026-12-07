import { localMediaURL } from './media-url'

/** Keep the visible disclosure tied to the image that is actually rendered. */
export function imagePresentation(value: unknown, fallbackSrc = '/images/garden-day.webp', fallbackAlt = 'Garteninspiration') {
  const media = value && typeof value === 'object' ? value as { url?: unknown; alt?: unknown; conceptual?: unknown } : undefined
  const hasMedia = typeof media?.url === 'string' && Boolean(media.url)
  const original = hasMedia && media?.conceptual === false
  const src = hasMedia ? localMediaURL(media.url as string) : fallbackSrc.startsWith('/') ? fallbackSrc : '/images/garden-day.webp'
  const sourceAlt = hasMedia && typeof media?.alt === 'string' && media.alt.trim() ? media.alt.trim() : undefined
  const alt = original ? sourceAlt || 'Originalaufnahme von Levent Garten' : sourceAlt || fallbackAlt
  return {
    src,
    alt: original || /konzeptbild/i.test(alt) ? alt : `Konzeptbild: ${alt}`,
    note: original ? /standbild/i.test(alt) ? 'Videostandbild · Levent Garten' : 'Originalaufnahme · Levent Garten' : 'Garteninspiration · Konzeptbild',
    original,
  }
}
