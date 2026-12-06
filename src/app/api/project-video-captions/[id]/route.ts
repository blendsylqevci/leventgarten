import { getCMS } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^\d+$/.test(id)) return new Response('Not found', { status: 404 })
  const payload = await getCMS()
  const { docs } = await payload.find({ collection: 'project-videos', depth: 0, limit: 1, overrideAccess: false, where: { id: { equals: Number(id) }, _status: { equals: 'published' }, verified: { equals: true }, realProjectConfirmed: { equals: true }, rightsConfirmed: { equals: true } } })
  const captions = docs[0]?.captionsVtt
  if (!captions) return new Response('Not found', { status: 404 })
  return new Response(captions.trimStart(), { headers: { 'Content-Type': 'text/vtt; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
}
