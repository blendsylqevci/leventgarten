import { describe, expect, it } from 'vitest'
import { buildLegalDocument, getMissingLegalInputs, type LegalCompany, type LegalRuntimeConfig } from '../../src/lib/legal-content'

const knownCompany: LegalCompany = {
  name: 'Levent Garten', legalName: null, email: null,
  street: 'Stormarnstraße 45', postalCode: '22926', city: 'Ahrensburg',
  phone: '+49 176 36153157', retentionDays: 180,
}
const testCompany: LegalCompany = { ...knownCompany, legalName: 'Testanbieter GmbH', email: 'recht@example.invalid' }
const testProvider = { name: 'Testdienstleister', address: 'Testanschrift', processingRegion: 'Testregion' }
const completeConfig: LegalRuntimeConfig = {
  legalForm: 'GmbH', representative: 'Testvertretung', legalDetailsConfirmed: true,
  hosting: testProvider, database: testProvider, accessLogRetention: 'Bestätigte Testfrist',
  retentionPolicy: 'Bestätigte Test-Löschregel', processorArrangementsConfirmed: true,
}
const textOf = (document: ReturnType<typeof buildLegalDocument>) => JSON.stringify(document.sections)

describe('truthful legal draft content', () => {
  it('does not turn the trade name or founder story into a confirmed legal operator', () => {
    const document = buildLegalDocument('impressum', knownCompany, { reviewed: true })
    expect(document.draft).toBe(true)
    expect(document.missing).toEqual(expect.arrayContaining([
      'Vollständiger rechtlicher Name des Anbieters bzw. Verantwortlichen',
      'Öffentliche geschäftliche E-Mail-Adresse',
      'Bestätigter Inhaber bzw. vertretungsberechtigte Person',
    ]))
    expect(textOf(document)).not.toContain('Levent Abduallahu')
    expect(document.sections[0].facts?.find(fact => fact.label === 'Rechtlicher Anbieter')?.value).toBe('Noch zu bestätigen')
  })

  it('requires both explicit review and completed facts before removing the draft status', () => {
    expect(buildLegalDocument('datenschutz', testCompany, completeConfig).draft).toBe(true)
    expect(buildLegalDocument('datenschutz', testCompany, { ...completeConfig, reviewed: true }).draft).toBe(false)
    const missingRegion = { ...completeConfig, reviewed: true, hosting: { ...testProvider, processingRegion: '' } }
    expect(buildLegalDocument('datenschutz', testCompany, missingRegion).draft).toBe(true)
    expect(getMissingLegalInputs(testCompany, missingRegion, 'datenschutz')).toContain('Produktiver Hostinganbieter und Speicherorte')
  })

  it('does not describe disabled external services as active processing', () => {
    const document = buildLegalDocument('datenschutz', knownCompany, {
      preview: false, mapsEnabled: false, whatsappEnabled: false,
      turnstileEnabled: false, mailEnabled: false, storageEnabled: false,
      mail: { ...testProvider, name: 'Disabled mail provider' },
      storage: { ...testProvider, name: 'Disabled storage provider' },
    })
    const ids = document.sections.map(section => section.id)
    expect(ids).not.toEqual(expect.arrayContaining(['karten', 'whatsapp', 'turnstile', 'email']))
    for (const id of ['karten', 'whatsapp', 'turnstile', 'email']) expect(ids).not.toContain(id)
    expect(textOf(document)).not.toContain('Disabled mail provider')
    expect(textOf(document)).not.toContain('Disabled storage provider')
    expect(textOf(document)).not.toContain('Cloudflare')
  })

  it('includes active services and keeps unverified external-service details flagged', () => {
    const document = buildLegalDocument('datenschutz', testCompany, {
      ...completeConfig, reviewed: true, mapsEnabled: true, whatsappEnabled: true,
      turnstileEnabled: true, mailEnabled: true, storageEnabled: true,
    })
    expect(document.sections.map(section => section.id)).toEqual(expect.arrayContaining(['karten', 'whatsapp', 'turnstile', 'email']))
    expect(document.draft).toBe(true)
    expect(document.missing).toEqual(expect.arrayContaining([
      'Aktiven E-Mail-Dienstleister mit Verarbeitungsorten und Fristen ergänzen',
      'Aktiven Datei-Speicheranbieter mit Verarbeitungsorten ergänzen',
      'Rechtsgrundlage und Übermittlungsbedingungen der aktiven Turnstile-Prüfung bestätigen',
      'Übermittlungsbedingungen der aktivierbaren Google-Karte bestätigen',
    ]))
    expect(document.sections.find(section => section.id === 'turnstile')?.draftNote).toBeTruthy()
  })

  it('describes the implemented consent duration without inventing an active deletion schedule', () => {
    const document = buildLegalDocument('datenschutz', knownCompany)
    const cookies = document.sections.find(section => section.id === 'cookies')!
    expect(cookies.facts).toEqual(expect.arrayContaining([
      { label: 'Cookie', value: 'levent_privacy' }, { label: 'Laufzeit', value: 'Bis zu 180 Tage' },
    ]))
    expect(document.sections.find(section => section.id === 'speicherdauer')?.draftNote).toContain('noch keine rechtlich freigegebene Aufbewahrungsregel')
    const reviewed = buildLegalDocument('datenschutz', testCompany, { ...completeConfig, reviewed: true })
    expect(reviewed.sections.find(section => section.id === 'speicherdauer')?.paragraphs).toEqual(['Bestätigte Test-Löschregel'])
  })

  it('describes the temporary tunnel conditionally only in preview mode', () => {
    const preview = buildLegalDocument('datenschutz', knownCompany, { preview: true })
    const section = preview.sections.find(item => item.id === 'geschuetzte-vorschau')!
    expect(section.paragraphs?.join(' ')).toContain('Wenn Sie diese Entwicklungsfassung')
    expect(section.paragraphs?.join(' ')).toContain('levent_preview_session')
    expect(section.paragraphs?.join(' ')).toContain('höchstens vier Stunden nach deren Freigabe')
    expect(section.paragraphs?.join(' ')).toContain('Formularübermittlungen, Verwaltungszugriff')
    expect(buildLegalDocument('datenschutz', knownCompany, { preview: false }).sections.map(item => item.id)).not.toContain('geschuetzte-vorschau')
  })
})
