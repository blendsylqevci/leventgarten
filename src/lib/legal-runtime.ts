import type { Company } from '@/payload-types'
import { isPreview } from './content'
import { companyLegalRuntime } from './legal-fields'
import type { LegalRuntimeConfig } from './legal-content'

/** Editable facts are separate from the actual services enabled in this build. */
export function legalRuntime(company: Company): LegalRuntimeConfig {
  // Describe the selected feature independently of legal/publication approval.
  const formsEnabled = process.env.FORMS_ENABLED === 'true' || (process.env.FORMS_ENABLED === undefined && isPreview)
  return {
    ...companyLegalRuntime(company),
    preview: isPreview,
    reviewed: false,
    formsEnabled,
    mapsEnabled: true,
    maps3DEnabled: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
    whatsappEnabled: true,
    mailEnabled: formsEnabled && Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.NOTIFICATION_EMAIL),
    storageEnabled: Boolean(process.env.S3_BUCKET),
    turnstileEnabled: formsEnabled && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
    consentCookieName: 'levent_privacy',
    consentDays: 180,
  }
}
