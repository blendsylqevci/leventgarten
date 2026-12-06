import { describe, it, expect } from 'vitest'
import { quoteSchema, quoteInitial, contactSchema, isRealDate } from '../../src/lib/validation'
const valid = { ...quoteInitial, services: ['gartenpflege'], propertyType: 'Haus mit Garten', location: '22926', description: 'Bitte prüfen Sie die Gartenpflege für unsere Rasenfläche.', firstName: 'Test', lastName: 'Anfrage', email: 'test@example.invalid', phone: '+49 000 000000', privacy: true, idempotencyKey: 'f0f20340-cd8f-499e-aab3-d7b0593732bb' }
describe('request validation', () => {
  it('rejects nonexistent calendar dates', () => { expect(isRealDate('2028-02-29')).toBe(true); expect(isRealDate('2027-02-29')).toBe(false); expect(isRealDate('2027-02-31')).toBe(false) })
  it('accepts a complete quote and strips unknown fields', () => { const r = quoteSchema.parse({ ...valid, notificationStatus: 'sent' }); expect(r).not.toHaveProperty('notificationStatus') })
  it.each([{ services: [] }, { email: 'not-an-email' }, { privacy: false }, { website: 'bot' }, { area: '-40' }, { area: 'Infinity' }, { description: '' }, { phone: '<script>' }, { idempotencyKey: 'not-a-uuid' }])('rejects invalid required values %j', patch => { expect(quoteSchema.safeParse({ ...valid, ...patch }).success).toBe(false) })
  it('rejects a past date and accepts flexible scheduling', () => { expect(quoteSchema.safeParse({ ...valid, flexible: false, preferredDate: '2020-01-01' }).success).toBe(false); expect(quoteSchema.safeParse({ ...valid, flexible: true, preferredDate: '' }).success).toBe(true) })
  it('does not require an area estimate', () => { expect(quoteSchema.safeParse({ ...valid, area: '' }).success).toBe(true) })
  it('validates contact submissions independently', () => { expect(contactSchema.safeParse({ ...valid, message: 'Dies ist eine lokale Testnachricht.' }).success).toBe(true); expect(contactSchema.safeParse({ ...valid, message: '' }).success).toBe(false) })
})
