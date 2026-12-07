import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Company } from '../../src/payload-types'

const preview = vi.hoisted(() => ({ enabled: false }))
vi.mock('../../src/lib/content', () => ({ get isPreview() { return preview.enabled } }))
import { legalRuntime } from '../../src/lib/legal-runtime'

const company = { id: 1, name: 'Levent Garten', launchApproved: false, legalApproved: false } as Company
afterEach(() => { vi.unstubAllEnvs(); preview.enabled = false })

function configuredFormServices() {
  for (const name of ['RESEND_API_KEY', 'EMAIL_FROM', 'NOTIFICATION_EMAIL', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'S3_BUCKET']) vi.stubEnv(name, 'configured-test-value')
}

describe('legal runtime feature selection', () => {
  it.each([undefined, '', 'false', 'TRUE', 'invalid'])('omits form integrations without explicit production activation (%s)', FORMS_ENABLED => {
    configuredFormServices()
    vi.stubEnv('FORMS_ENABLED', FORMS_ENABLED)
    expect(legalRuntime(company)).toMatchObject({ formsEnabled: false, mailEnabled: false, turnstileEnabled: false, storageEnabled: true, reviewed: false })
  })

  it('describes enabled form integrations independently of unpublished legal gates', () => {
    configuredFormServices()
    vi.stubEnv('FORMS_ENABLED', 'true')
    expect(legalRuntime(company)).toMatchObject({ formsEnabled: true, mailEnabled: true, turnstileEnabled: true, reviewed: false })
  })

  it('retains the local preview default and honors an explicit shutdown', () => {
    preview.enabled = true
    vi.stubEnv('FORMS_ENABLED', undefined)
    expect(legalRuntime(company).formsEnabled).toBe(true)
    vi.stubEnv('FORMS_ENABLED', 'false')
    expect(legalRuntime(company).formsEnabled).toBe(false)
    vi.stubEnv('FORMS_ENABLED', 'invalid')
    expect(legalRuntime(company).formsEnabled).toBe(false)
  })

  it('does not treat unconfigured form services as enabled', () => {
    vi.stubEnv('FORMS_ENABLED', 'true')
    for (const name of ['RESEND_API_KEY', 'EMAIL_FROM', 'NOTIFICATION_EMAIL', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'S3_BUCKET']) vi.stubEnv(name, undefined)
    expect(legalRuntime(company)).toMatchObject({ formsEnabled: true, mailEnabled: false, turnstileEnabled: false, storageEnabled: false })
  })
})
