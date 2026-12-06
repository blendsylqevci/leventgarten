import { describe, expect, it } from 'vitest'
import { companyLegalRuntime, type CompanyWithLegalConfiguration } from '../../src/lib/legal-fields'
import { getMissingLegalInputs } from '../../src/lib/legal-content'

describe('editable legal configuration', () => {
  it('supports an untouched existing company without supplying or approving missing facts', () => {
    const runtime = companyLegalRuntime({})
    expect(runtime.legalForm).toBeUndefined()
    expect(runtime.representative).toBeUndefined()
    expect(runtime.hosting).toBeUndefined()
    expect(runtime.legalDetailsConfirmed).toBe(false)
    expect(runtime.processorArrangementsConfirmed).toBe(false)
  })

  it('copies entered legal facts but never converts CMS values into service activation or publication', () => {
    const stored = {
      legalConfiguration: {
        legalForm: '  Test-Rechtsform  ', representative: '  Testvertretung ',
        legalDetailsConfirmed: true, processorArrangementsConfirmed: false,
        mapsEnabled: true, mailEnabled: true, reviewed: true, preview: false,
        legalApproved: true, launchApproved: true,
      },
    } as CompanyWithLegalConfiguration
    const runtime = companyLegalRuntime(stored)
    expect(runtime.legalForm).toBe('Test-Rechtsform')
    expect(runtime.representative).toBe('Testvertretung')
    expect(runtime.legalDetailsConfirmed).toBe(true)
    for (const key of ['mapsEnabled', 'mailEnabled', 'reviewed', 'preview', 'legalApproved', 'launchApproved']) expect(runtime).not.toHaveProperty(key)
  })

  it('keeps partially entered provider details visibly incomplete until the missing facts are entered', () => {
    const runtime = companyLegalRuntime({ legalConfiguration: {
      hosting: { name: 'Testhost', address: '  ', processingRegion: null },
      database: { name: null, address: null, processingRegion: null },
      retentionPolicy: '  ', legalDetailsConfirmed: null,
    } })
    expect(runtime.hosting).toMatchObject({ name: 'Testhost', address: '', processingRegion: '' })
    expect(runtime.database).toBeUndefined()
    expect(runtime.retentionPolicy).toBeUndefined()
    const missing = getMissingLegalInputs({ name: 'Testanbieter', legalName: 'Testname', email: 'test@example.invalid', street: 'Teststraße', postalCode: '00000', city: 'Testort', phone: null, retentionDays: 180 }, runtime, 'datenschutz')
    expect(missing).toContain('Produktiver Hostinganbieter und Speicherorte')
    expect(missing).toContain('Betreiber und Standort der produktiven Datenbank')
  })

  it('does not turn an unsafe stored provider URL into a public legal-page link', () => {
    const unsafe = companyLegalRuntime({ legalConfiguration: { hosting: { name: 'Testhost', privacyURL: 'javascript:alert(1)' } } })
    expect(unsafe.hosting?.privacyURL).toBeUndefined()
    const safe = companyLegalRuntime({ legalConfiguration: { hosting: { name: 'Testhost', privacyURL: ' https://example.invalid/privacy ' } } })
    expect(safe.hosting?.privacyURL).toBe('https://example.invalid/privacy')
  })
})
