import { describe, expect, it } from 'vitest'
import { getFormsReadiness, getMissingFormEnvironmentKeys, getMissingLaunchEnvironmentKeys } from '../../src/lib/forms-readiness'

const approved = { launchApproved: true, legalApproved: true }
const production = {
  FORMS_ENABLED: 'true',
  DATABASE_URL: 'postgresql://test.example.invalid/database',
  PAYLOAD_SECRET: 'local-readiness-test-secret-not-for-use',
  SITE_URL: 'https://www.example.invalid',
  RESEND_API_KEY: 'test-mail-key', EMAIL_FROM: 'Website <website@example.invalid>', NOTIFICATION_EMAIL: 'owner@example.invalid',
  S3_BUCKET: 'test-private-bucket', S3_ENDPOINT: 'https://storage.example.invalid', S3_ACCESS_KEY_ID: 'test-storage-key', S3_SECRET_ACCESS_KEY: 'test-storage-secret',
  TURNSTILE_SECRET_KEY: 'test-challenge-secret', NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-challenge-site-key',
}

describe('form readiness', () => {
  it('allows configured, approved forms independently of search indexing', () => {
    expect(getFormsReadiness({ env: { ...production, SITE_LIVE: 'false' }, publication: approved }).ready).toBe(true)
  })

  it.each([undefined, '', 'false', 'TRUE', 'invalid'])('requires explicit form activation in production (%s)', FORMS_ENABLED => {
    expect(getFormsReadiness({ env: { ...production, FORMS_ENABLED }, publication: approved }).ready).toBe(false)
  })

  it.each(['EMAIL_FROM', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'S3_ENDPOINT', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] as const)('blocks a partially configured integration missing %s', key => {
    const env = { ...production, [key]: '  ' }
    expect(getFormsReadiness({ env, publication: approved }).ready).toBe(false)
    expect(getMissingFormEnvironmentKeys(env)).toContain(key)
  })

  it.each([{ launchApproved: false, legalApproved: true }, { launchApproved: true, legalApproved: false }, undefined])('keeps unapproved forms unavailable', publication => {
    expect(getFormsReadiness({ env: production, publication }).ready).toBe(false)
  })

  it.each(['http://www.example.invalid', 'https://localhost:3000', 'invalid-url', 'https://user:password@www.example.invalid'])('rejects an unsuitable production site URL', SITE_URL => {
    expect(getFormsReadiness({ env: { ...production, SITE_URL }, publication: approved }).ready).toBe(false)
  })

  it('keeps external-service-free tests available only in the explicitly enabled local preview', () => {
    const env = { SITE_URL: 'http://127.0.0.1:3000', LOCAL_PREVIEW: 'true', PAYLOAD_SECRET: production.PAYLOAD_SECRET }
    expect(getFormsReadiness({ env, preview: true }).ready).toBe(true)
    expect(getFormsReadiness({ env, preview: false }).ready).toBe(false)
    expect(getFormsReadiness({ env: { ...env, LOCAL_PREVIEW: 'false' }, preview: true }).ready).toBe(false)
    expect(getFormsReadiness({ env: { ...env, VERCEL: '1' }, preview: true }).ready).toBe(false)
    expect(getFormsReadiness({ env: { ...env, SITE_URL: production.SITE_URL }, preview: true }).ready).toBe(false)
  })

  it('requires a valid Payload secret even in local preview', () => {
    const env = { SITE_URL: 'http://localhost:3000', LOCAL_PREVIEW: 'true', PAYLOAD_SECRET: 'short' }
    expect(getFormsReadiness({ env, preview: true }).ready).toBe(false)
    expect(getFormsReadiness({ env: { ...production, PAYLOAD_SECRET: 'short' }, publication: approved }).ready).toBe(false)
  })

  it('honors an explicit form shutdown in local preview', () => {
    const env = { SITE_URL: 'http://localhost:3000', LOCAL_PREVIEW: 'true', PAYLOAD_SECRET: production.PAYLOAD_SECRET }
    expect(getFormsReadiness({ env: { ...env, FORMS_ENABLED: 'false' }, preview: true }).ready).toBe(false)
    expect(getFormsReadiness({ env: { ...env, FORMS_ENABLED: 'true' }, preview: true }).ready).toBe(true)
  })
})

describe('launch environment requirements', () => {
  const base = { DATABASE_URL: production.DATABASE_URL, PAYLOAD_SECRET: production.PAYLOAD_SECRET, SITE_URL: production.SITE_URL }

  it('allows only base configuration for the explicitly selected contact-only mode', () => {
    expect(getMissingLaunchEnvironmentKeys({ ...base, FORMS_ENABLED: 'false' })).toEqual([])
    expect(getMissingLaunchEnvironmentKeys({ ...base, DATABASE_URL: ' ', FORMS_ENABLED: 'false' })).toEqual(['DATABASE_URL'])
  })

  it.each([undefined, '', 'FALSE', 'invalid'])('keeps all requirements when the launch mode is not explicitly selected (%s)', FORMS_ENABLED => {
    const missing = getMissingLaunchEnvironmentKeys({ ...base, FORMS_ENABLED })
    expect(missing).toContain('FORMS_ENABLED')
    expect(missing).toContain('RESEND_API_KEY')
    expect(missing).toContain('S3_BUCKET')
    expect(missing).toContain('TURNSTILE_SECRET_KEY')
    expect(missing).toContain('CRON_SECRET')
  })

  it('requires every integration and maintenance authentication for the full forms mode', () => {
    expect(getMissingLaunchEnvironmentKeys(production)).toEqual(['CRON_SECRET'])
    expect(getMissingLaunchEnvironmentKeys({ ...production, CRON_SECRET: 'test-maintenance-secret' })).toEqual([])
    expect(getMissingLaunchEnvironmentKeys({ ...base, FORMS_ENABLED: 'true' })).toEqual([
      'RESEND_API_KEY', 'EMAIL_FROM', 'NOTIFICATION_EMAIL',
      'S3_BUCKET', 'S3_ENDPOINT', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY',
      'TURNSTILE_SECRET_KEY', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'CRON_SECRET',
    ])
  })
})
