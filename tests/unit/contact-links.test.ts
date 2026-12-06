import { describe, expect, it } from 'vitest'
import { whatsappURL } from '../../src/lib/contact-links'

describe('WhatsApp click-to-chat destination', () => {
  it('normalizes the confirmed international number without changing plain links', () => {
    expect(whatsappURL('+49 176 36153157')).toBe('https://wa.me/4917636153157')
    expect(whatsappURL('0049 (176) 36153157')).toBe('https://wa.me/4917636153157')
    expect(whatsappURL('+49 176 36153157', '  ')).toBe('https://wa.me/4917636153157')
  })
  it.each([undefined, null, '', '0176 36153157', 'javascript:alert(1)', '+0000', '+49?text=other'])('rejects an ambiguous or invalid number: %s', phone => {
    expect(whatsappURL(phone, 'Hallo')).toBeUndefined()
  })
  it('encodes text as one parameter without changing the recipient or message', () => {
    const message = 'Grüße! Hecke & Garten?\n50 % fertig #Termin + Foto 🌿'
    const url = new URL(whatsappURL('+49 176 36153157', `  ${message}  `)!)
    expect(url.origin).toBe('https://wa.me')
    expect(url.pathname).toBe('/4917636153157')
    expect([...url.searchParams.keys()]).toEqual(['text'])
    expect(url.searchParams.get('text')).toBe(message)
    expect(url.hash).toBe('')
  })
})
