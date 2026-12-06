import { describe, expect, it } from 'vitest'
import { createRequestId } from '../../src/lib/request-id'
import { customerTypes, frequencies, propertyTypes, quoteInitial, quoteSchema, contactSchema } from '../../src/lib/validation'

const valid = { ...quoteInitial, services: ['gartenpflege'], propertyType: 'Haus mit Garten', location: '22926', description: 'Lokaler Test zur Pflege einer kleinen Gartenfläche.', firstName: 'Lokaler', lastName: 'Test', email: 'wizard@example.invalid', phone: '', privacy: true, idempotencyKey: 'f0f20340-cd8f-499e-aab3-d7b0593732bb' }

describe('wizard choices and optional telephone', () => {
  it.each(customerTypes)('accepts customer choice %s', customerType => expect(quoteSchema.safeParse({ ...valid, customerType }).success).toBe(true))
  it.each(frequencies)('accepts frequency choice %s', frequency => expect(quoteSchema.safeParse({ ...valid, frequency }).success).toBe(true))
  it.each(propertyTypes)('accepts property choice %s', propertyType => expect(quoteSchema.safeParse({ ...valid, propertyType }).success).toBe(true))
  it('rejects a forged or missing property selection', () => {
    expect(quoteSchema.safeParse({ ...valid, propertyType: '' }).success).toBe(false)
    expect(quoteSchema.safeParse({ ...valid, propertyType: 'forged-property-value' }).success).toBe(false)
  })
  it('allows an omitted telephone in both forms while validating a supplied number', () => {
    for (const phone of ['', '  ', '+49 176 36153157']) {
      expect(quoteSchema.safeParse({ ...valid, phone }).success).toBe(true)
      expect(contactSchema.safeParse({ ...valid, phone, message: valid.description }).success).toBe(true)
    }
    for (const phone of ['abc12345', '123']) expect(quoteSchema.safeParse({ ...valid, phone }).success).toBe(false)
    expect(quoteSchema.parse({ ...valid, phone: undefined }).phone).toBe('')
    expect(contactSchema.parse({ ...valid, phone: undefined, message: valid.description }).phone).toBe('')
  })
})

describe('secure request identifiers', () => {
  it('uses native UUID generation where available', () => {
    const native = 'f0f20340-cd8f-499e-aab3-d7b0593732bb'
    expect(createRequestId({ randomUUID: () => native, getRandomValues: () => { throw new Error('not needed') } })).toBe(native)
  })
  it('uses secure random bytes with RFC 4122 version and variant bits on HTTP LAN previews', () => {
    const source = { getRandomValues: <T extends ArrayBufferView | null>(array: T): T => { if (array instanceof Uint8Array) array.fill(255); return array } }
    const id = createRequestId(source)
    expect(id).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff')
    expect(quoteSchema.safeParse({ ...valid, idempotencyKey: id }).success).toBe(true)
  })
  it('fails explicitly when secure randomness is unavailable', () => {
    expect(() => createRequestId({} as Crypto)).toThrow(/Sichere Zufallszahlen/)
  })
})
