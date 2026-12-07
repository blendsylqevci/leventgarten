import { withPayload } from '@payloadcms/next/withPayload'

const production = process.env.NODE_ENV === 'production'
// The optional 3D runtime only becomes available after key configuration and consent.
const maps3D = Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com" + (maps3D ? " https://*.googleapis.com https://*.gstatic.com blob: 'unsafe-eval'" : production ? '' : " 'unsafe-eval'"),
  "style-src 'self' 'unsafe-inline'" + (maps3D ? " https://fonts.googleapis.com" : ""), "img-src 'self' data: blob:" + (maps3D ? " https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.googleusercontent.com" : ""),
  "font-src 'self'" + (maps3D ? " https://fonts.gstatic.com" : ""), "connect-src 'self' https://challenges.cloudflare.com" + (maps3D ? " https://*.googleapis.com https://*.google.com https://*.gstatic.com data: blob:" : ""),
  "frame-src 'self' https://challenges.cloudflare.com https://www.google.com", "frame-ancestors 'none'",
  "worker-src 'self'" + (maps3D ? " blob:" : ""),
  "object-src 'none'", "base-uri 'self'", "form-action 'self'",
].join('; ')
export default withPayload({
  poweredByHeader: false,
  devIndicators: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [75, 90], localPatterns: [
    { pathname: '/**', search: '' },
    { pathname: '/api/media/file/**', search: '?prefix=media' },
    { pathname: '/api/media/file/**', search: '?prefix=public-media' },
  ] },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'Content-Security-Policy', value: csp },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ...(process.env.SITE_URL?.startsWith('https:') ? [{key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains'}] : []),
    ] }, ...['/admin/:path*', '/api', '/api/:path((?!media/file/).*)'].map(source => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }))]
  },
})
