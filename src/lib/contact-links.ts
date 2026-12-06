/** Only international numbers can form an unambiguous WhatsApp destination. */
export function whatsappURL(phone?: string | null, message?: string): string | undefined {
  if (!phone) return undefined
  const normalized = phone.replace(/[\s().-]/g, '').replace(/^00/, '+')
  if (!/^\+[1-9]\d{6,14}$/.test(normalized)) return undefined
  const destination = `https://wa.me/${normalized.slice(1)}`
  if (!message?.trim()) return destination
  const url = new URL(destination)
  url.searchParams.set('text', message.trim())
  return url.href
}
