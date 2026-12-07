import type { Metadata } from 'next'
import Link from 'next/link'
import '@fontsource-variable/manrope'
import '@fontsource-variable/inter'
import './styles.css'
import '@/components/header.css'
import { PrivacyConsentProvider } from '@/components/PrivacyConsent'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { WhatsAppChat } from '@/components/WhatsAppChat'
import { getCompany, getServices, isPreview, siteURL, canIndex, mediaURL } from '@/lib/content'
import { businessStructuredData, jsonLD } from '@/lib/seo'
import { whatsappURL } from '@/lib/contact-links'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = { metadataBase: new URL(siteURL), title: { default: 'Levent Garten | Garten- und Grundstückspflege in Ahrensburg', template: '%s | Levent Garten' }, description: 'Ihr Garten. Unsere Leidenschaft. Levent Garten in Ahrensburg – individuelle Anfragen für Gartenpflege und gepflegte Außenbereiche.', robots: { index: false, follow: false } }
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [company, services, index] = await Promise.all([getCompany(), getServices(), canIndex()])
  if (!isPreview && (!company.launchApproved || !company.legalApproved)) {
    const whatsapp = whatsappURL(company.phone)
    return <html lang="de-DE"><body><main className="section" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <div className="wrap empty-state"><h1>Levent Garten</h1>
        <p style={{ margin: '25px 0' }}>Unsere Website wird derzeit vorbereitet.<br/>Sie erreichen uns persönlich unter:</p>
        <div className="button-row" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
          {company.phone && <a className="button" href={`tel:${company.phone.replace(/\s/g, '')}`}>{company.phone}</a>}
          {whatsapp && <a className="button button-secondary" href={whatsapp} target="_blank" rel="noopener noreferrer">Über WhatsApp schreiben</a>}
          {company.email && <a className="button button-secondary" href={`mailto:${company.email}`}>{company.email}</a>}
        </div>
        <p style={{ marginTop: 25 }}>{company.street}<br/>{company.postalCode} {company.city}</p>
      </div>
    </main></body></html>
  }
  return <html lang="de-DE" data-scroll-behavior="smooth"><body><PrivacyConsentProvider><a className="skip-link" href="#inhalt">Zum Inhalt springen</a><Header logo={company.logo ? mediaURL(company.logo) : undefined} services={services.filter(s => !s.parent).map(({ slug, shortTitle }) => ({ slug, shortTitle }))}/><main id="inhalt">{children}</main><Footer company={company} services={services}/><WhatsAppChat phone={company.phone}/>{isPreview && <Link className="preview-badge" href="/admin" title="Lokale Vorschau. Unbestätigte Inhalte sind unveröffentlichte Entwürfe."><span/>Entwurf · Vorschau</Link>}{index && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLD(businessStructuredData(company)) }}/>}</PrivacyConsentProvider></body></html>
}
