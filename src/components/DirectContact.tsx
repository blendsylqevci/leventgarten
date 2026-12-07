import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import type { Company } from '@/payload-types'
import { whatsappURL } from '@/lib/contact-links'
import { WhatsAppIcon } from './WhatsAppIcon'

export function DirectContact({ company, quote = false }: {
  company: Pick<Company, 'phone' | 'email'>
  quote?: boolean
}) {
  const phone = company.phone?.trim()
  const email = company.email?.trim()
  const whatsapp = whatsappURL(phone)

  return <div className="form-card" aria-labelledby="direct-contact-title">
    <h2 id="direct-contact-title">{quote ? 'Ihr Vorhaben beginnt mit einem Gespräch.' : 'Nehmen Sie persönlich Kontakt auf.'}</h2>
    <p style={{ marginTop: 20 }}>Beschreiben Sie uns, wobei Sie Unterstützung benötigen. Gemeinsam klären wir den gewünschten Umfang und die nächsten Schritte.</p>
    <div className="button-row" style={{ flexWrap: 'wrap', marginTop: 28, gap: 12 }}>
      {phone && <a className="button" href={`tel:${phone.replace(/\s/g, '')}`}><Phone size={18}/>Jetzt anrufen</a>}
      {email && <a className="button button-secondary" href={`mailto:${email}`}><Mail size={18}/>E-Mail schreiben</a>}
      {whatsapp && <a className="button button-secondary" href={whatsapp} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>WhatsApp öffnen<ArrowUpRight size={18}/></a>}
    </div>
    {whatsapp && <p className="form-note" style={{ marginTop: 20 }}>WhatsApp öffnet sich erst nach Ihrem Klick. Ihre Nachricht senden Sie anschließend dort selbst.</p>}
  </div>
}
