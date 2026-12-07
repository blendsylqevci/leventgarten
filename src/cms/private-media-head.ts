import type { SanitizedConfig } from 'payload'

/** Payload only registers GET for file routes. Reuse that authorized endpoint for
 * HEAD when the storage adapter explicitly supports metadata-only responses. */
export function withPrivateMediaHeadEndpoints(config: SanitizedConfig): SanitizedConfig {
  for (const collection of config.collections) {
    if (!['media', 'project-videos'].includes(collection.slug)
      || collection.upload?.adapter !== 'levent-private-vercel-blob'
      || !Array.isArray(collection.endpoints)) continue
    const endpoints = collection.endpoints
    const file = endpoints.find(endpoint => endpoint.method === 'get' && endpoint.path === '/file/:filename')
    if (file && !endpoints.some(endpoint => endpoint.method === 'head' && endpoint.path === file.path)) {
      // Keep the sanitized config shared with an already initialized Payload instance.
      endpoints.push({ ...file, method: 'head' })
    }
  }
  return config
}
