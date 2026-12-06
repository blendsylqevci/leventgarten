import { test, expect } from '@playwright/test'
import pg from 'pg'
import { randomUUID } from 'node:crypto'
const origin = { Origin: 'http://127.0.0.1:3000' }
test.beforeEach(async () => {
  if (!process.env.DATABASE_URL?.includes('127.0.0.1:55432/levent_garten')) throw new Error('Security tests require the isolated local test database.')
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL }); await pool.query('DELETE FROM levent_rate_limits'); await pool.end()
})
test('atomic rate limit rejects the thirteenth request', async ({ request }) => {
  for (let i = 0; i < 12; i++) expect((await request.post('/api/contact', { headers: origin, data: {} })).status()).toBe(400)
  const blocked = await request.post('/api/contact', { headers: origin, data: {} }); expect(blocked.status()).toBe(429); expect(blocked.headers()['retry-after']).toBe('900')
})
test('retrying a persisted enquiry is idempotent; invalid image bytes are rejected', async ({ request }) => {
  const base = { firstName: 'Lokaler', lastName: 'Sicherheitstest', email: 'security-e2e@example.invalid', phone: '+49 000 000000', privacy: true, website: '', idempotencyKey: randomUUID(), turnstileToken: '', message: 'Lokaler Test der wiederholbaren Übermittlung.' }
  const first = await request.post('/api/contact', { headers: origin, data: base }); expect(first.status()).toBe(201)
  const second = await request.post('/api/contact', { headers: origin, data: base }); expect(second.status()).toBe(201); expect((await second.json()).reference).toBe((await first.json()).reference)
  const quote = { ...base, idempotencyKey: randomUUID(), services: ['gartenpflege'], customerType: 'Privatkunde', area: '', propertyType: 'Haus mit Garten', location: '22926', description: 'Lokaler Test ungültiger Fotodaten.', frequency: 'Einmalig', flexible: true, preferredDate: '', company: '', additional: '' }
  const invalid = await request.post('/api/enquiries', { headers: origin, multipart: { data: JSON.stringify(quote), photos: { name: 'fake.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<script>alert(1)</script>') } } }); expect(invalid.status()).toBe(400)
  const unlisted = await request.post('/api/enquiries', { headers: origin, multipart: { data: JSON.stringify({ ...quote, services: ['unbestaetigt'] }) } }); expect(unlisted.status()).toBe(400)
  const login = await request.post('/api/users/login', { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } }); const headers = { Authorization: `JWT ${(await login.json()).token}` }
  const docs = (await (await request.get('/api/contact-messages?where[email][equals]=security-e2e%40example.invalid', { headers })).json()).docs; expect(docs).toHaveLength(1); for (const doc of docs) await request.delete(`/api/contact-messages/${doc.id}`, { headers })
})
