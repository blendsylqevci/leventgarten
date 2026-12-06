/** Keep same-site CMS images local to Next's optimizer without permitting remote hosts. */
export function localMediaURL(url: string, site = process.env.SITE_URL || 'http://localhost:3000'): string {
  try {
    const image = new URL(url)
    if (image.origin === new URL(site).origin && image.pathname.startsWith('/api/media/file/')) {
      return `${image.pathname}${image.search}`
    }
  } catch { /* Relative URLs already use the local image pipeline. */ }
  return url
}
