import { after } from 'next/server'
import { contactSchema } from '@/lib/validation'
import { guardRequest, limitedBody, RequestError, verifyTurnstile, saveSubmission, notifySubmission, errorResponse } from '@/lib/submission'
export const runtime = 'nodejs'
export async function POST(request: Request) {
  try {
    const cms = await guardRequest(request)
    const bytes = await limitedBody(request, 20000)
    let raw: unknown; try { raw = JSON.parse(bytes.toString()) } catch { throw new RequestError('Die Formulardaten sind ungültig.') }
    const parsed = contactSchema.safeParse(raw)
    if (!parsed.success) throw new RequestError(parsed.error.issues[0].message)
    await verifyTurnstile(parsed.data.turnstileToken)
    const doc = await saveSubmission(cms, 'contact-messages', parsed.data)
    after(() => notifySubmission(cms, 'contact-messages', doc.id))
    return Response.json({ reference: doc.reference }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
  } catch (error) { return errorResponse(error) }
}
