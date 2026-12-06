import type { Company } from '@/payload-types'
import { isPreview } from './content'
import { companyLegalRuntime } from './legal-fields'
import type { LegalRuntimeConfig } from './legal-content'

/** Editable facts are separate from the actual services enabled in this build. */
export function legalRuntime(company: Company): LegalRuntimeConfig {
  return {
    ...companyLegalRuntime(company),
    preview: isPreview,
    reviewed: false,
    mapsEnabled: true,
    maps3DEnabled: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
    whatsappEnabled: true,
    mailEnabled: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.NOTIFICATION_EMAIL),
    storageEnabled: Boolean(process.env.S3_BUCKET),
    turnstileEnabled: Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
    consentCookieName: 'levent_privacy',
    consentDays: 180,
  }
}
