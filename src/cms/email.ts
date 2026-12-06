import type { EmailAdapter } from 'payload'
export const cmsEmail: EmailAdapter = () => ({
  name: 'resend-private', defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'unconfigured@invalid.local', defaultFromName: 'Levent Garten',
  async sendEmail(message) {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) throw new Error('Der E-Mail-Versand ist noch nicht konfiguriert.')
    const recipient = message.to
    const to = (Array.isArray(recipient) ? recipient : [recipient]).map(v => typeof v === 'string' ? v : v?.address).filter(Boolean)
    if (!to.length) throw new Error('E-Mail-Empfänger fehlt.')
    const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject: message.subject, html: typeof message.html === 'string' ? message.html : undefined, text: typeof message.text === 'string' ? message.text : undefined }), signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error('E-Mail konnte nicht gesendet werden.')
    return response.json()
  },
})
