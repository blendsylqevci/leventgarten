import { timingSafeEqual } from 'node:crypto'
import { runMaintenance } from '@/lib/maintenance'
export const maxDuration = 60
export async function GET(request: Request) {
  const expected = `Bearer ${process.env.CRON_SECRET || ''}`; const received = request.headers.get('authorization') || ''
  if (!process.env.CRON_SECRET || Buffer.byteLength(expected) !== Buffer.byteLength(received) || !timingSafeEqual(Buffer.from(expected), Buffer.from(received))) return Response.json({ error: 'Nicht autorisiert.' }, { status: 401 })
  return Response.json(await runMaintenance(), { headers: { 'Cache-Control': 'no-store' } })
}
