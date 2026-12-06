import { after } from 'next/server'
import { quoteSchema } from '@/lib/validation'
import { guardRequest, limitedBody, RequestError, verifyTurnstile, validateRequestedServices, preparePhotos, saveSubmission, notifySubmission, errorResponse } from '@/lib/submission'
export const runtime = 'nodejs'
export const maxDuration = 60
export async function POST(request: Request) {
  try {
    const cms = await guardRequest(request)
    const bytes = await limitedBody(request)
    const form = await new Response(bytes, { headers: { 'content-type': request.headers.get('content-type') || '' } }).formData()
    let raw: unknown
    try { raw = JSON.parse(String(form.get('data'))) } catch { throw new RequestError('Die Formulardaten sind ungültig.') }
    const parsed = quoteSchema.safeParse(raw)
    if (!parsed.success) throw new RequestError(parsed.error.issues[0].message)
    await verifyTurnstile(parsed.data.turnstileToken)
    await validateRequestedServices(parsed.data.services)
    const photos = await preparePhotos(form.getAll('photos'))
    const doc = await saveSubmission(cms, 'quote-requests', parsed.data, photos)
    after(() => notifySubmission(cms, 'quote-requests', doc.id))
    return Response.json({ reference: doc.reference }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return errorResponse(error) }
}
