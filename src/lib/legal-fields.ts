import type { Field } from 'payload'
import type { LegalProvider, LegalRuntimeConfig } from './legal-content'

const textKeys = [
  'legalForm', 'representative', 'register', 'registerNumber', 'vatID', 'businessID',
  'supervisoryAuthority', 'professionalInformation', 'additionalImprint',
  'disputeResolution', 'dataProtectionContact', 'accessLogRetention',
  'retentionPolicy', 'mapsTransferDetails', 'turnstileLegalBasis', 'turnstileTransferDetails',
] as const
type LegalTextKey = typeof textKeys[number]
type ProviderKey = 'hosting' | 'database' | 'mail' | 'storage'
type ProviderInput = { [Key in keyof LegalProvider]?: string | null }
type LegalConfigurationInput = { [Key in LegalTextKey]?: string | null } & {
  legalDetailsConfirmed?: boolean | null
  processorArrangementsConfirmed?: boolean | null
  hosting?: ProviderInput | null
  database?: ProviderInput | null
  mail?: ProviderInput | null
  storage?: ProviderInput | null
}
export type CompanyWithLegalConfiguration = { legalConfiguration?: LegalConfigurationInput | null }
export type CompanyLegalRuntime = Pick<LegalRuntimeConfig, LegalTextKey | ProviderKey | 'legalDetailsConfirmed' | 'processorArrangementsConfirmed'>

function cleanText(value?: string | null) { return value?.trim() || undefined }
function safeProviderURL(value?: string | null): string | undefined {
  const text = cleanText(value)
  if (!text) return undefined
  try { const url = new URL(text); return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined } catch { return undefined }
}
function providerRuntime(value?: ProviderInput | null): LegalProvider | undefined {
  if (!value || !Object.values(value).some(item => typeof item === 'string' && item.trim())) return undefined
  return {
    // Partial entries remain partial: missing required publication facts are
    // detected by getMissingLegalInputs, not silently filled with defaults.
    name: cleanText(value.name) || '',
    address: cleanText(value.address) || '',
    processingRegion: cleanText(value.processingRegion) || '',
    privacyURL: safeProviderURL(value.privacyURL),
    retention: cleanText(value.retention),
    transferDetails: cleanText(value.transferDetails),
  }
}

/** Map editable legal facts only; active services and review gates come from the caller. */
export function companyLegalRuntime(company: CompanyWithLegalConfiguration): CompanyLegalRuntime {
  const stored = company.legalConfiguration
  const runtime: CompanyLegalRuntime = {
    legalDetailsConfirmed: stored?.legalDetailsConfirmed === true,
    processorArrangementsConfirmed: stored?.processorArrangementsConfirmed === true,
  }
  for (const key of textKeys) runtime[key] = cleanText(stored?.[key])
  for (const key of ['hosting', 'database', 'mail', 'storage'] as const) runtime[key] = providerRuntime(stored?.[key])
  return runtime
}

function textField(name: LegalTextKey, label: string, description: string, multiline = false): Field {
  if (multiline) return { name, label, type: 'textarea', admin: { description } }
  return { name, label, type: 'text', admin: { description } }
}

function providerGroup(name: ProviderKey, label: string, description: string): Field {
  return {
    name, label, type: 'group', admin: { description }, fields: [
      { name: 'name', label: 'Vollständiger Name des Dienstleisters', type: 'text' },
      { name: 'address', label: 'Geschäftsanschrift', type: 'textarea' },
      { name: 'processingRegion', label: 'Tatsächliche Verarbeitungsorte / Regionen', type: 'text', admin: { description: 'Serverstandort und gegebenenfalls weitere Zugriffsorte anhand des gewählten Vertrags prüfen. Keine EU-Region nur aus einem Produktnamen ableiten.' } },
      { name: 'privacyURL', label: 'Link zu den Datenschutzhinweisen', type: 'text', validate: (value: unknown) => value == null || value === '' || (typeof value === 'string' && Boolean(safeProviderURL(value))) || 'Bitte einen vollständigen Link mit https:// oder http:// angeben.' },
      { name: 'retention', label: 'Bestätigte Aufbewahrungs- und Löschfristen', type: 'textarea', admin: { description: 'Tatsächliche Fristen des Dienstes einschließlich Protokollen und gegebenenfalls Sicherungen beschreiben.' } },
      { name: 'transferDetails', label: 'Internationale Übermittlungen und Garantien', type: 'textarea', admin: { description: 'Nur geprüfte Angaben zu Empfängern, Ländern, Übermittlungsgrundlage und verfügbaren Garantien. Keine Vertragsdateien, Zugangsdaten oder Geheimnisse eintragen.' } },
    ],
  }
}

/** Optional draft fields: adding this group does not require or invent company facts. */
export const legalConfigurationField: Field = {
  name: 'legalConfiguration',
  label: 'Impressum & Datenschutz – Angaben ergänzen',
  type: 'group',
  admin: { description: 'Diese Entwurfsfelder können später vervollständigt werden. Nur bestätigte und zur Veröffentlichung geeignete Informationen eintragen. Speichern gibt weder Rechtstexte noch die Website automatisch frei. Rechtlicher Anbietername und öffentliche E-Mail-Adresse stehen in den allgemeinen Unternehmensfeldern.' },
  fields: [{
    type: 'tabs', tabs: [
      {
        label: 'Anbieter & Impressum',
        description: 'Unbekannte Angaben zunächst leer lassen. Die Gründergeschichte ersetzt keine Bestätigung des rechtlichen Anbieters.',
        fields: [
          textField('legalForm', 'Rechtsform', 'Bestätigte Rechtsform des aktuellen Anbieters, zum Beispiel Einzelunternehmen oder GmbH. Kein Wert wird vorgegeben.'),
          textField('representative', 'Inhaber / vertretungsberechtigte Person', 'Vollständiger bestätigter Name und gegebenenfalls Funktion. Nicht automatisch aus dem Gründernamen übernehmen.'),
          textField('register', 'Register und Registergericht', 'Nur eintragen, wenn eine einschlägige Registereintragung besteht.'),
          textField('registerNumber', 'Registernummer', 'Exakte Nummer der bestätigten Eintragung.'),
          textField('vatID', 'Umsatzsteuer-Identifikationsnummer', 'Nur eine tatsächlich zugeteilte USt-IdNr. eintragen. Keine private Steuer-ID oder allgemeine Steuernummer als Ersatz verwenden.'),
          textField('businessID', 'Wirtschafts-Identifikationsnummer', 'Nur die tatsächlich zugeteilte und für die Anbieterangaben geprüfte W-IdNr. eintragen.'),
          textField('supervisoryAuthority', 'Zuständige Aufsichtsbehörde', 'Nur ergänzen, soweit für die tatsächlich ausgeübte Tätigkeit erforderlich; Bezeichnung und Kontakt nennen.', true),
          textField('professionalInformation', 'Berufsrechtliche Angaben', 'Gegebenenfalls Kammer, bestätigte Berufsbezeichnung, Verleihungsstaat und zugängliche berufsrechtliche Regelungen ergänzen. Keine Qualifikation erfinden.', true),
          textField('disputeResolution', 'Geprüfter Hinweis zur Verbraucherstreitbeilegung', 'Teilnahmebereitschaft oder -pflicht und gegebenenfalls zuständige Stelle mit Anschrift und Website klären. Kein automatisch vorformulierter Ausschluss; keinen Link zur eingestellten EU-OS-Plattform ergänzen.', true),
          textField('additionalImprint', 'Weitere geprüfte Impressumsangaben', 'Zusätzliche erforderliche Angaben in verständlichen Absätzen. Keine pauschalen Haftungsausschlüsse oder unbekannten Unternehmensdaten einsetzen.', true),
          textField('dataProtectionContact', 'Kontakt für Datenschutzanliegen', 'Falls vorhanden: bestätigter besonderer Datenschutzkontakt oder Datenschutzbeauftragter. Eine zusätzliche Person wird nicht automatisch vorausgesetzt.', true),
        ],
      },
      {
        label: 'Dienstleister',
        description: 'Nur veröffentlichbare Daten des tatsächlich gewählten Anbieters erfassen. Das Ausfüllen dieser Felder aktiviert keinen Dienst.',
        fields: [
          providerGroup('hosting', 'Hosting der produktiven Website', 'Anbieter der später öffentlich betriebenen Website. Eine vorübergehende Cloudflare-Vorschau ersetzt diese Entscheidung nicht.'),
          providerGroup('database', 'Produktive Datenbank', 'Anbieter und Standort der Datenbank für Kontakt- und Angebotsanfragen.'),
          providerGroup('mail', 'E-Mail-Versand', 'Tatsächlich verwendeten Versanddienst eintragen. Der Datenschutzabschnitt erscheint nur, wenn der Versand technisch aktiviert ist.'),
          providerGroup('storage', 'Dateispeicher / Kundenfotos', 'Tatsächlichen Anbieter des Dateispeichers eintragen. S3-Kompatibilität allein ist keine Anbieterangabe.'),
        ],
      },
      {
        label: 'Speicherung & externe Dienste',
        fields: [
          textField('accessLogRetention', 'Löschfrist der Serverprotokolle', 'Die konkret eingerichtete Frist des Hostingbetriebs bestätigen. Keine fiktive Standardfrist eintragen.', true),
          textField('retentionPolicy', 'Freigegebenes Aufbewahrungs- und Löschkonzept', 'Veröffentlichbare Beschreibung für offene und erledigte Anfragen, Fotos, Protokolle, Sicherungen und weitere Kommunikation. Nur tatsächlich umgesetzte Löschläufe beschreiben; gesetzliche Ausnahmen berücksichtigen.', true),
          textField('mapsTransferDetails', 'Geprüfte Übermittlungsbedingungen für Google Maps', 'Konkrete Empfänger, mögliche Drittlandverarbeitungen, anwendbare Garantien und verfügbare Informationen prüfen. Die Kartenfreigabe allein ersetzt diese Prüfung nicht.', true),
          textField('turnstileLegalBasis', 'Turnstile: Rechtsgrundlage und Erforderlichkeit', 'Nur bei geplanter oder aktiver Nutzung: konkrete Einbindung, Erforderlichkeit und mögliche Endgerätezugriffe prüfen. Keine automatische Aussage „immer ohne Einwilligung“ verwenden.', true),
          textField('turnstileTransferDetails', 'Turnstile: Verarbeitungsorte und Garantien', 'Die tatsächlich anwendbaren Verträge, Empfänger, Speicherorte und internationalen Übermittlungsbedingungen ergänzen.', true),
        ],
      },
      {
        label: 'Prüfstand',
        description: 'Diese Bestätigungen dokumentieren Sachstände. Die separate Inhaberfreigabe, professionelle Prüfung der Rechtstexte und Websitefreigabe bleiben bestehen.',
        fields: [
          { name: 'legalDetailsConfirmed', label: 'Rechtsform, Vertretung und weitere Anbieterpflichten vollständig geprüft', type: 'checkbox', defaultValue: false, admin: { description: 'Erst bestätigen, wenn die Daten tatsächlich vorliegen und die Anwendbarkeit zusätzlicher Pflichtangaben geklärt ist. Das bloße Ausfüllen der Felder ist keine Bestätigung.' } },
          { name: 'processorArrangementsConfirmed', label: 'Dienstleisterverträge, Unterauftragnehmer und internationale Übermittlungen geprüft', type: 'checkbox', defaultValue: false, admin: { description: 'Erst bestätigen, wenn die produktiven Anbieter und erforderlichen Vereinbarungen feststehen. Dieser Haken aktiviert keine Integration und veröffentlicht keine Rechtstexte.' } },
        ],
      },
    ],
  }],
}
