import type { Company } from '@/payload-types'

export type LegalCompany = Pick<Company, 'name' | 'legalName' | 'street' | 'postalCode' | 'city' | 'phone' | 'email' | 'retentionDays'>
export type LegalProvider = {
  name: string
  address: string
  processingRegion: string
  privacyURL?: string
  retention?: string
  transferDetails?: string
}
export type LegalRuntimeConfig = {
  reviewed?: boolean
  preview?: boolean
  formsEnabled?: boolean
  legalForm?: string
  representative?: string
  register?: string
  registerNumber?: string
  vatID?: string
  businessID?: string
  supervisoryAuthority?: string
  professionalInformation?: string
  additionalImprint?: string
  disputeResolution?: string
  legalDetailsConfirmed?: boolean
  dataProtectionContact?: string
  hosting?: LegalProvider
  database?: LegalProvider
  mail?: LegalProvider
  storage?: LegalProvider
  mailEnabled?: boolean
  storageEnabled?: boolean
  mapsEnabled?: boolean
  maps3DEnabled?: boolean
  mapsTransferDetails?: string
  whatsappEnabled?: boolean
  turnstileEnabled?: boolean
  turnstileLegalBasis?: string
  turnstileTransferDetails?: string
  accessLogRetention?: string
  retentionPolicy?: string
  processorArrangementsConfirmed?: boolean
  consentCookieName?: string
  consentDays?: number
}

export type LegalSection = {
  id: string
  title: string
  paragraphs?: string[]
  facts?: { label: string; value: string }[]
  items?: string[]
  links?: { label: string; href: string }[]
  draftNote?: string
}
export type LegalDocument = {
  title: string
  intro: string
  updated: string
  draft: boolean
  missing: string[]
  sections: LegalSection[]
}

export const legalSources = {
  ddg: 'https://www.gesetze-im-internet.de/ddg/__5.html',
  tdddg: 'https://www.gesetze-im-internet.de/ttdsg/__25.html',
  gdpr: 'https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX:32016R0679',
  vsbg: 'https://www.gesetze-im-internet.de/vsbg/__36.html',
  google: 'https://policies.google.com/privacy?hl=de',
  whatsapp: 'https://www.whatsapp.com/legal/privacy-policy-eea?lang=de',
  cloudflare: 'https://www.cloudflare.com/turnstile-privacy-policy/',
  supervisoryAuthority: 'https://www.datenschutzzentrum.de/meldungen/',
} as const

function completeProvider(provider?: LegalProvider) {
  return Boolean(provider?.name.trim() && provider.address.trim() && provider.processingRegion.trim())
}

/** Missing business facts remain explicit. A founder story is not a legal-entity record. */
export function getMissingLegalInputs(company: LegalCompany, config: LegalRuntimeConfig, kind: 'impressum' | 'datenschutz'): string[] {
  const missing: string[] = []
  if (!company.legalName?.trim()) missing.push('Vollständiger rechtlicher Name des Anbieters bzw. Verantwortlichen')
  if (!company.email?.trim()) missing.push('Öffentliche geschäftliche E-Mail-Adresse')
  if (!company.street || !company.postalCode || !company.city) missing.push('Vollständige ladungsfähige Anschrift')
  if (!config.legalForm?.trim()) missing.push('Bestätigte Rechtsform des Anbieters')
  if (!config.representative?.trim()) missing.push('Bestätigter Inhaber bzw. vertretungsberechtigte Person')
  if (!config.legalDetailsConfirmed) missing.push('Rechtsform, Vertretung und gegebenenfalls weitere Pflichtangaben prüfen')
  if (kind === 'datenschutz') {
    if (!completeProvider(config.hosting)) missing.push('Produktiver Hostinganbieter und Speicherorte')
    if (!completeProvider(config.database)) missing.push('Betreiber und Standort der produktiven Datenbank')
    if (!config.accessLogRetention?.trim()) missing.push('Tatsächliche Löschfrist der Serverprotokolle')
    if (!config.retentionPolicy?.trim()) missing.push('Freigegebene und tatsächlich umgesetzte Aufbewahrungs- und Löschregeln')
    if (!config.processorArrangementsConfirmed) missing.push('Auftragsverarbeitung, Unterauftragnehmer und mögliche Drittlandübermittlungen prüfen')
    if (config.formsEnabled !== false && config.mailEnabled && !completeProvider(config.mail)) missing.push('Aktiven E-Mail-Dienstleister mit Verarbeitungsorten und Fristen ergänzen')
    if (config.storageEnabled && !completeProvider(config.storage)) missing.push('Aktiven Datei-Speicheranbieter mit Verarbeitungsorten ergänzen')
    if (config.formsEnabled !== false && config.turnstileEnabled && (!config.turnstileLegalBasis || !config.turnstileTransferDetails)) missing.push('Rechtsgrundlage und Übermittlungsbedingungen der aktiven Turnstile-Prüfung bestätigen')
    if (config.mapsEnabled && !config.mapsTransferDetails) missing.push('Übermittlungsbedingungen der aktivierbaren Google-Karte bestätigen')
  }
  return missing
}

function contactFacts(company: LegalCompany) {
  return [
    { label: 'Rechtlicher Anbieter', value: company.legalName?.trim() || 'Noch zu bestätigen' },
    { label: 'Geschäftsbezeichnung', value: company.name },
    { label: 'Anschrift', value: [company.street, [company.postalCode, company.city].filter(Boolean).join(' '), 'Deutschland'].filter(Boolean).join('\n') },
    { label: 'Telefon', value: company.phone || 'Noch zu ergänzen' },
    { label: 'E-Mail', value: company.email || 'Noch zu ergänzen' },
  ]
}

function providerFacts(provider: LegalProvider) {
  return [
    { label: 'Dienstleister', value: provider.name },
    { label: 'Anschrift', value: provider.address },
    { label: 'Verarbeitungsort', value: provider.processingRegion },
    ...(provider.retention ? [{ label: 'Aufbewahrung', value: provider.retention }] : []),
    ...(provider.transferDetails ? [{ label: 'Internationale Übermittlungen', value: provider.transferDetails }] : []),
  ]
}

function providerLink(provider?: LegalProvider) {
  return provider?.privacyURL ? [{ label: `Datenschutzhinweise von ${provider.name}`, href: provider.privacyURL }] : undefined
}

export function buildLegalDocument(kind: 'impressum' | 'datenschutz', company: LegalCompany, config: LegalRuntimeConfig = {}): LegalDocument {
  const missing = getMissingLegalInputs(company, config, kind)
  const draft = !config.reviewed || missing.length > 0
  const updated = '7. Dezember 2026'
  if (kind === 'impressum') {
    const sections: LegalSection[] = [
      { id: 'anbieter', title: 'Angaben zum Anbieter', facts: contactFacts(company), links: [{ label: 'Rechtsgrundlage: § 5 DDG', href: legalSources.ddg }] },
      { id: 'rechtsform', title: 'Rechtsform und Vertretung', facts: [
        { label: 'Rechtsform', value: config.legalForm || 'Noch zu bestätigen' },
        { label: 'Inhaber / vertretungsberechtigte Person', value: config.representative || 'Noch zu bestätigen' },
      ] },
    ]
    const registrations = [
      ...(config.register ? [{ label: 'Register und Registergericht', value: config.register }] : []),
      ...(config.registerNumber ? [{ label: 'Registernummer', value: config.registerNumber }] : []),
      ...(config.vatID ? [{ label: 'Umsatzsteuer-Identifikationsnummer', value: config.vatID }] : []),
      ...(config.businessID ? [{ label: 'Wirtschafts-Identifikationsnummer', value: config.businessID }] : []),
    ]
    if (registrations.length || !config.legalDetailsConfirmed) sections.push({ id: 'weitere-angaben', title: 'Weitere Pflichtangaben', facts: registrations, draftNote: !config.legalDetailsConfirmed ? 'Vor Freigabe ist zu klären, ob Registerangaben, Umsatzsteuer- oder Wirtschafts-Identifikationsnummer sowie berufs- oder aufsichtsrechtliche Angaben erforderlich sind. Es werden keine nicht bestätigten Nummern oder Zuständigkeiten eingesetzt.' : undefined })
    if (config.supervisoryAuthority || config.professionalInformation) sections.push({ id: 'beruf', title: 'Aufsicht und berufsrechtliche Angaben', paragraphs: [config.supervisoryAuthority, config.professionalInformation].filter((item): item is string => Boolean(item)) })
    if (config.disputeResolution || !config.legalDetailsConfirmed) sections.push({ id: 'streitbeilegung', title: 'Verbraucherstreitbeilegung', paragraphs: config.disputeResolution ? [config.disputeResolution] : undefined, draftNote: !config.disputeResolution ? 'Die Teilnahmebereitschaft oder Teilnahmepflicht an einem Verbraucherschlichtungsverfahren und die anwendbaren Informationspflichten sind noch zu bestätigen. Aus der aktuellen Teamgröße allein lässt sich die gesetzliche Ausnahme nicht ableiten.' : undefined, links: [{ label: '§ 36 VSBG', href: legalSources.vsbg }] })
    if (config.additionalImprint) sections.push({ id: 'ergaenzende-angaben', title: 'Ergänzende Angaben', paragraphs: config.additionalImprint.split('\n\n') })
    sections.push({ id: 'bildhinweise', title: 'Hinweis zu Bildern und Projektaufnahmen', paragraphs: ['Die entsprechend gekennzeichneten Gartenbilder und Vorher-Nachher-Beispiele sind KI-generierte Illustrationen. Sie zeigen keine ausgeführten Kundenprojekte und keine eigenen Mitarbeitenden. Freigegebene Originalaufnahmen ausgeführter Arbeiten werden gesondert in der Projektgalerie dargestellt.'] })
    return { title: 'Impressum', intro: 'Informationen zum Anbieter dieser Website und zu den Möglichkeiten der Kontaktaufnahme.', updated, draft, missing, sections }
  }

  const consentName = config.consentCookieName || 'levent_privacy'
  const consentDays = config.consentDays || 180
  const formsEnabled = config.formsEnabled !== false
  const sections: LegalSection[] = [
    { id: 'verantwortlicher', title: '1. Verantwortlicher und Kontakt', paragraphs: ['Verantwortlich für die Verarbeitung personenbezogener Daten auf dieser Website ist der nachfolgend benannte Anbieter. Für Fragen zum Datenschutz und zur Ausübung Ihrer Rechte können Sie die angegebenen Kontaktdaten verwenden.'], facts: contactFacts(company), ...(config.dataProtectionContact ? { items: [`Kontakt für Datenschutzanliegen: ${config.dataProtectionContact}`] } : {}) },
    { id: 'ueberblick', title: '2. Welche Datenverarbeitung stattfindet', paragraphs: [`Sie können sich über unsere Leistungen informieren, ohne ein Kundenkonto anzulegen. ${formsEnabled ? 'Bei einer Nachricht oder Angebotsanfrage über die Website verarbeiten wir die von Ihnen mitgeteilten Kontakt- und Projektdaten. Fotos können Sie freiwillig ergänzen.' : 'Wenn Sie uns telefonisch oder per E-Mail kontaktieren, verarbeiten wir die von Ihnen mitgeteilten Kontakt- und Projektdaten. Auf dieser Website sind keine Kontaktformulare oder Foto-Uploads aktiviert.'} Wir verwenden auf dieser Website keine Analyse- oder Werbetracker. Schriften, Gestaltungselemente und die Gartenillustrationen werden über die Website bereitgestellt, ohne Google Fonts oder vergleichbare externe Schriftendienste aufzurufen.`], ...(config.preview ? { draftNote: 'Diese Fassung beschreibt den derzeitigen Entwicklungsstand. Die lokale Vorschau verwendet eine lokale Datenbank und lokalen Dateispeicher. Produktive Dienstleister, Verträge und endgültige Löschregeln sind vor dem öffentlichen Betrieb einzutragen und zu prüfen.' } : {}) },
    { id: 'bereitstellung', title: '3. Bereitstellung der Website und Serverprotokolle', paragraphs: ['Beim Abruf der Website werden technisch notwendige Verbindungsdaten verarbeitet. Dazu können insbesondere IP-Adresse, Zeitpunkt, angefragte Seite oder Datei, übertragene Datenmenge, Antwortstatus sowie vom Browser übermittelte Geräte- und Browserangaben gehören. Diese Verarbeitung dient der Auslieferung der Website, der Fehleranalyse und dem Schutz vor Missbrauch.', 'Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO. Unser berechtigtes Interesse liegt in einem verfügbaren und sicheren Internetangebot.'], facts: config.hosting ? providerFacts(config.hosting) : undefined, items: config.accessLogRetention ? [`Löschung der Serverprotokolle: ${config.accessLogRetention}`] : undefined, links: providerLink(config.hosting), draftNote: !config.hosting || !config.accessLogRetention ? 'Hostingunternehmen, konkrete Protokolldaten, Speicherorte und tatsächliche Löschfristen sind noch zu bestätigen. Eine pauschale oder nicht technisch umgesetzte Löschfrist wird nicht zugesagt.' : undefined },
    ...(formsEnabled ? [
    { id: 'anfragen', title: '4. Kontakt- und Angebotsanfragen', paragraphs: ['Wenn Sie uns über ein Formular kontaktieren, erhalten wir die dort angegebenen Namen und Kontaktdaten sowie Ihre Nachricht. Bei einer Angebotsanfrage kommen die ausgewählten Leistungen, Angaben zu Objekt, Standort, Fläche, gewünschtem Rhythmus und Termin sowie gegebenenfalls Unternehmensangaben und weitere Hinweise hinzu. Wir verwenden diese Daten, um Ihr Anliegen einzuordnen, Rückfragen zu stellen und ein mögliches Angebot vorzubereiten.', 'Soweit Ihre Anfrage einem möglichen Vertrag mit Ihnen dient, erfolgt die Verarbeitung zur Durchführung vorvertraglicher Maßnahmen auf Ihre Anfrage gemäß Art. 6 Abs. 1 Buchst. b DSGVO. Bei sonstigen Anliegen oder geschäftlichen Ansprechpartnern stützen wir die Bearbeitung auf Art. 6 Abs. 1 Buchst. f DSGVO; das berechtigte Interesse besteht in der sachgerechten Beantwortung und Organisation der Kommunikation.', 'Die mit Pflichtfeldhinweisen versehenen Angaben werden für den jeweiligen Formularweg benötigt. Ohne diese Angaben lässt sich das Formular nicht absenden; Sie können uns alternativ telefonisch kontaktieren. Freiwillige Angaben können Sie weglassen. Die Kenntnisnahme des Datenschutzhinweises ist keine Einwilligung in Werbung und wird nicht als solche verwendet.', 'Anfragen werden mit einer Vorgangsnummer, dem Eingangszeitpunkt und einem Bearbeitungsstatus gespeichert. Berechtigte Mitarbeitende können die Angaben zur Bearbeitung einsehen. Eine technische Kennung verhindert, dass dieselbe Übermittlung mehrfach als neue Anfrage angelegt wird.'], facts: config.database ? providerFacts(config.database) : undefined, links: providerLink(config.database), draftNote: !config.database ? 'Betreiber, Speicherregion, Sicherungen und Zugriffsregelungen der produktiven Datenbank sind noch zu ergänzen.' : undefined },
    { id: 'fotos', title: '5. Freiwillig übermittelte Fotos', paragraphs: ['Sie können einer Angebotsanfrage bis zu drei Fotos hinzufügen, damit wir die Situation vor Ort besser einschätzen können. Bitte übermitteln Sie nur für die Anfrage erforderliche Aufnahmen und vermeiden Sie erkennbare unbeteiligte Personen, Kennzeichen oder private Unterlagen.', 'Die Bilder werden für die Übermittlung verkleinert und serverseitig erneut als JPEG verarbeitet. Die übermittelten Fotos sind dem geschützten Anfragebereich zugeordnet und werden nicht automatisch in der öffentlichen Projektgalerie veröffentlicht. Der Zweck und die Rechtsgrundlage entsprechen der Bearbeitung Ihrer Anfrage. Eine Nutzung für Referenzen oder Werbung ist damit nicht vereinbart.'], ...(config.storageEnabled ? { facts: config.storage ? providerFacts(config.storage) : undefined, links: providerLink(config.storage), draftNote: !config.storage ? 'Der Dateispeicher ist aktiviert; sein Anbieter, die Zugriffsregelungen, Speicherorte und Vertragsbedingungen sind noch vollständig einzutragen.' : undefined } : {}) },
    { id: 'sicherheit', title: '6. Schutz vor missbräuchlichen Anfragen', paragraphs: ['Unsere Formulare prüfen die Herkunft und Größe einer Anfrage, die Eingaben und hochgeladenen Dateiformate. Wiederholte Anfragen werden zeitlich begrenzt, um Überlastung und Spam zu reduzieren. Im vorgesehenen Hostingbetrieb kann hierfür eine mit einem geheimen Zusatz berechnete, zeitabhängige Kennung aus der IP-Adresse verwendet werden. Die Anfragengrenze bezieht sich auf ein Zeitfenster von 15 Minuten. Die Kennung wird nicht für Werbung oder zur Erstellung eines Besuchsprofils verwendet.', 'Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO. Das berechtigte Interesse ist der Schutz der Formulare und der gespeicherten Anfragen vor Missbrauch.'], draftNote: !config.retentionPolicy ? 'Die operative Bereinigung abgelaufener Sicherheitskennungen muss zusammen mit dem Löschkonzept vor dem produktiven Einsatz geprüft werden. Das Zeitfenster der Sperre ist keine Zusage einer bereits eingerichteten automatischen Datenlöschung.' : undefined },
    ] : [{ id: 'direkter-kontakt', title: '4. Kontakt per Telefon und E-Mail', paragraphs: [
      'Wenn Sie uns telefonisch oder per E-Mail kontaktieren, verarbeiten wir Ihre Kontaktdaten und die von Ihnen mitgeteilten Angaben, um Ihr Anliegen zu beantworten, Rückfragen zu stellen und gegebenenfalls ein Angebot vorzubereiten. Welche Angaben Sie übermitteln, bestimmen Sie selbst.',
      'Soweit Ihre Anfrage einem möglichen Vertrag mit Ihnen dient, erfolgt die Verarbeitung zur Durchführung vorvertraglicher Maßnahmen auf Ihre Anfrage gemäß Art. 6 Abs. 1 Buchst. b DSGVO. Bei sonstigen Anliegen oder geschäftlichen Ansprechpartnern stützen wir die Bearbeitung auf Art. 6 Abs. 1 Buchst. f DSGVO; das berechtigte Interesse besteht in der sachgerechten Beantwortung und Organisation der Kommunikation.',
      'Ein E-Mail-Link öffnet Ihr eigenes E-Mail-Programm. Die Nachricht wird erst versandt, wenn Sie sie dort absenden. Für Ihren Telefon- oder E-Mail-Dienst gelten zusätzlich die Datenschutzhinweise des jeweiligen Anbieters.',
    ] }]),
    { id: 'cookies', title: `${formsEnabled ? '7' : '5'}. Cookies und Ihre Datenschutzauswahl`, paragraphs: [`Wir speichern Ihre Auswahl zu optionalen Diensten im eigenen Cookie „${consentName}“. Es enthält die gewählte Kartenfreigabe, die Version der Auswahl sowie den Zeitpunkt und das Ablaufdatum. Es enthält keine von uns vergebene persönliche Besucherkennung. Die Speicherdauer beträgt bis zu ${consentDays} Tage; Sie können das Cookie auch zuvor in Ihrem Browser löschen.`, 'Das Speichern Ihrer Auswahl ist erforderlich, damit wir Ihre Entscheidung bei weiteren Seitenaufrufen berücksichtigen können. Dafür berufen wir uns auf § 25 Abs. 2 Nr. 2 TDDDG; soweit personenbezogene Daten verarbeitet werden, auf Art. 6 Abs. 1 Buchst. f DSGVO und unser Interesse, Ihre Datenschutzauswahl verlässlich umzusetzen.', 'Optionale Dienste können Sie ablehnen oder über „Cookie-Einstellungen“ im Seitenfuß später freigeben und wieder deaktivieren. Ein Widerruf wirkt für die Zukunft. Bereits rechtmäßig erfolgte Verarbeitungen werden dadurch nicht rückwirkend unzulässig. Für Karten erforderliche Cookies oder vergleichbare Zugriffe werden nur nach Ihrer entsprechenden Auswahl zugelassen.'], facts: [{ label: 'Cookie', value: consentName }, { label: 'Anbieter', value: company.name }, { label: 'Zweck', value: 'Datenschutzauswahl merken und anwenden' }, { label: 'Laufzeit', value: `Bis zu ${consentDays} Tage` }, { label: 'Kategorie', value: 'Erforderlich' }], links: [{ label: '§ 25 TDDDG', href: legalSources.tdddg }] },
  ]
  if (config.preview) sections.splice(2, 0, {
    id: 'geschuetzte-vorschau', title: 'Zeitlich begrenzte geschützte Vorschau',
    paragraphs: [
      'Wenn Sie diese Entwicklungsfassung über eine vorübergehend bereitgestellte Adresse unter trycloudflare.com aufrufen, vermittelt Cloudflare die Verbindung zum lokalen Vorschau-Server. Dabei werden Verbindungsdaten, insbesondere Ihre IP-Adresse und Browserinformationen, durch Cloudflare verarbeitet. Anbieter ist Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, USA. Diese zeitlich begrenzte Ansicht ist keine dauerhafte Veröffentlichung der Unternehmenswebsite.',
      'Nach erfolgreicher Passworteingabe setzt der vorgeschaltete Zugangsschutz das Cookie „levent_preview_session“. Es enthält einen zufälligen Sitzungsschlüssel und endet spätestens mit dem festgelegten Ablauf der Vorschau, höchstens vier Stunden nach deren Freigabe. Die Laufzeit beginnt nicht bei jeder Anmeldung erneut. Das Cookie ist für diesen ausdrücklich gewünschten geschützten Zugang erforderlich; es wird nicht zur Besuchsanalyse oder Werbung verwendet. Es ist für JavaScript nicht lesbar und wird beim HTTPS-Zugang nur verschlüsselt übertragen.',
      'Die Vorschau dient ausschließlich der Ansicht. Formularübermittlungen, Verwaltungszugriff und sonstige nicht freigegebene Schnittstellen sind über diesen Zugang gesperrt. Zum Schutz der Anmeldung werden Fehlversuche kurzzeitig anhand der Verbindungsadresse begrenzt. Die erforderliche Sitzungsspeicherung beruht auf § 25 Abs. 2 Nr. 2 TDDDG; die Zugriffssicherung dient dem berechtigten Interesse an einer geschützten Projektabstimmung nach Art. 6 Abs. 1 Buchst. f DSGVO.',
    ],
    links: [{ label: 'Cloudflare-Datenschutzhinweise', href: 'https://www.cloudflare.com/privacypolicy/' }],
  })
  if (!formsEnabled && config.storageEnabled) sections.push({
    id: 'medienspeicher', title: 'Bereitstellung von Website-Medien',
    paragraphs: ['Bilder und freigegebene Projektmedien der Website werden über den eingerichteten Dateispeicher bereitgestellt. Ein Upload von Kundenfotos über die Website ist nicht aktiviert.'],
    facts: config.storage ? providerFacts(config.storage) : undefined, links: providerLink(config.storage),
    draftNote: !config.storage ? 'Der Dateispeicher ist aktiviert; sein Anbieter, die Zugriffsregelungen, Speicherorte und Vertragsbedingungen sind noch vollständig einzutragen.' : undefined,
  })
  if (formsEnabled && config.turnstileEnabled) sections.push({ id: 'turnstile', title: '8. Sicherheitsprüfung mit Cloudflare Turnstile', paragraphs: ['Die Formulare verwenden Cloudflare Turnstile, um automatisierte und missbräuchliche Zugriffe zu erkennen. Dabei verarbeitet Cloudflare technische Signale wie IP-Adresse, Browserkennung, TLS-Merkmale sowie den Bezug zur aufgerufenen Website. Unser Server überprüft das von der Prüfung erzeugte Token.', 'Anbieter ist Cloudflare, Inc. Cloudflare unterscheidet zwischen der Verarbeitung zum Schutz der Kundenwebsite und der Verarbeitung zur Verbesserung der eigenen Erkennung. Details dazu beschreibt der verlinkte Turnstile-Datenschutzhinweis.', ...(config.turnstileLegalBasis ? [`Rechtsgrundlage und Erforderlichkeit: ${config.turnstileLegalBasis}`] : []), ...(config.turnstileTransferDetails ? [`Verarbeitungsorte und Übermittlungsbedingungen: ${config.turnstileTransferDetails}`] : [])], links: [{ label: 'Cloudflare: Datenschutzhinweis zu Turnstile', href: legalSources.cloudflare }], draftNote: !config.turnstileLegalBasis || !config.turnstileTransferDetails ? 'Vor Freigabe sind die konkrete Einbindung, Erforderlichkeit, Rechtsgrundlage, ein möglicher Endgerätezugriff sowie internationale Übermittlungen und Verträge zu prüfen. Die allgemeine Cookie-Auswahl ersetzt diese Prüfung nicht.' : undefined })
  if (formsEnabled && config.mailEnabled) sections.push({ id: 'email', title: 'E-Mail-Benachrichtigungen und Kommunikation', paragraphs: ['Beim Eingang einer Formularanfrage wird eine interne Benachrichtigung an die zuständige geschäftliche Empfängeradresse versandt. Diese enthält die Vorgangsnummer und einen Link zum geschützten Verwaltungsbereich; Nachrichtentext und Kundenfotos werden dieser Benachrichtigung nicht beigefügt. Der Versanddienst verarbeitet die für Versand und Zustellung erforderlichen Absender-, Empfänger- und technischen Daten. Die Rechtsgrundlage entspricht der Bearbeitung Ihrer Anfrage.'], facts: config.mail ? providerFacts(config.mail) : undefined, links: providerLink(config.mail), draftNote: !config.mail ? 'Der E-Mail-Versand ist aktiviert. Anbieter, Vertragsgrundlage, Verarbeitungsregionen, Speicherfristen und mögliche Übermittlungen sind noch zu ergänzen.' : undefined })
  if (config.mapsEnabled) sections.push({ id: 'karten', title: 'Google Maps: optionale Standortkarte', paragraphs: [`Die Standortkarte${config.maps3DEnabled ? ' einschließlich einer optionalen 3D-Ansicht' : ''} wird erst geladen, wenn Sie Google Maps über die Datenschutzauswahl oder direkt am Kartenbereich erlauben. Ohne Freigabe wird keine eingebettete Google-Karte geladen. Sie können die Adresse weiterhin als Text lesen und den externen Kartenlink bewusst öffnen.`, 'Bei aktivierter Karte stellt Ihr Browser eine Verbindung zu Google her. Dabei können unter anderem IP-Adresse, Browser- und Geräteinformationen, die aufgerufene Seite sowie Ihre Interaktionen mit der Karte verarbeitet werden. Google kann eigene Kennungen und Cookies verwenden und Daten mit einem vorhandenen Google-Konto verknüpfen. Für Personen im Europäischen Wirtschaftsraum ist grundsätzlich Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland, zuständig.', 'Die Freigabe beruht auf Ihrer Einwilligung gemäß Art. 6 Abs. 1 Buchst. a DSGVO und, soweit Informationen auf Ihrem Gerät gespeichert oder ausgelesen werden, § 25 Abs. 1 TDDDG. Sie können sie jederzeit über „Cookie-Einstellungen“ im Seitenfuß widerrufen. Die eingebettete Karte wird dann entfernt. Die weitere Verarbeitung bereits an Google übermittelter Daten richtet sich auch nach den Einstellungen und Löschmöglichkeiten bei Google.', 'Google verarbeitet Daten auch außerhalb der Europäischen Union. Einzelheiten zu Verarbeitungszwecken, Speicherdauer und internationalen Übermittlungen finden Sie in den Google-Datenschutzhinweisen.', ...(config.mapsTransferDetails ? [config.mapsTransferDetails] : [])], draftNote: !config.mapsTransferDetails ? 'Die konkreten Empfänger, Übermittlungsgrundlagen und verfügbaren Garantien der Kartenintegration sind vor Freigabe der Website zu bestätigen.' : undefined, links: [{ label: 'Google-Datenschutzerklärung', href: legalSources.google }] })
  if (config.whatsappEnabled) sections.push({ id: 'whatsapp', title: 'Kontakt über WhatsApp', paragraphs: ['Unser Kontaktfenster ist eine lokale Eingabehilfe für WhatsApp. Beim Besuch der Website, beim Öffnen des Fensters und beim Schreiben darin wird keine Verbindung zu WhatsApp hergestellt. Der eingegebene Text bleibt bis zum Neuladen oder Verlassen der Website im Arbeitsspeicher Ihres Browsers und wird von diesem Kontaktfenster nicht an unseren Server gesendet. Erst mit „In WhatsApp weiter“ öffnen Sie WhatsApp beziehungsweise dessen Website oder App; dabei wird Ihr Text als vorausgefüllte Nachricht übergeben. Sie senden die Nachricht anschließend selbst in WhatsApp ab. Auch unsere übrigen WhatsApp-Schaltflächen öffnen den externen Kontaktweg erst nach Ihrem Klick. Die Nutzung ist freiwillig; alternativ können Sie uns telefonisch oder per E-Mail kontaktieren.', 'Wenn Sie uns über WhatsApp schreiben, verarbeiten wir die von Ihnen übermittelten Nachrichten, Ihre Telefonnummer und gegebenenfalls sichtbare Profilangaben zur Bearbeitung Ihres Anliegens. Für vertragsbezogene Anfragen gilt Art. 6 Abs. 1 Buchst. b DSGVO, für sonstige Kommunikation Art. 6 Abs. 1 Buchst. f DSGVO und unser Interesse an der Beantwortung Ihrer Nachricht.', 'Für die Bereitstellung von WhatsApp im Europäischen Wirtschaftsraum ist WhatsApp Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Irland, zuständig. WhatsApp verarbeitet eigene Geräte-, Verbindungs- und Nutzungsdaten; internationale Übermittlungen können stattfinden. Informationen hierzu und zu den dortigen Einstellungs- und Löschmöglichkeiten finden Sie in der Datenschutzrichtlinie von WhatsApp. Bitte senden Sie über diesen Kontaktweg keine sensiblen Unterlagen.'], links: [{ label: 'WhatsApp-Datenschutzrichtlinie für den EWR', href: legalSources.whatsapp }] })
  sections.push(
    { id: 'empfaenger', title: 'Empfänger und internationale Datenverarbeitung', paragraphs: ['Innerhalb des Unternehmens erhalten nur die zur Bearbeitung oder technischen Betreuung berechtigten Personen Zugriff auf Anfragen. Technische Dienstleister können Daten im Rahmen ihrer jeweiligen Aufgaben verarbeiten. Maßgeblich sind die in den vorstehenden Abschnitten genannten tatsächlich eingesetzten Anbieter.', 'Eine Übermittlung außerhalb der Europäischen Union oder des Europäischen Wirtschaftsraums benötigt eine hierfür tragfähige Grundlage. Welche Empfänger, Länder und Garantien für den jeweiligen aktiven Dienst gelten und wie Sie Informationen darüber erhalten, muss mit der konkreten Konfiguration übereinstimmen.'], draftNote: !config.processorArrangementsConfirmed ? 'Die produktiven Anbieter, Verträge zur Auftragsverarbeitung, Unterauftragnehmer und Übermittlungsgrundlagen sind noch nicht abschließend bestätigt. Eine pauschale Zusage, alle Daten blieben in Deutschland oder der EU, wird daher nicht gemacht.' : undefined },
    { id: 'speicherdauer', title: 'Aufbewahrung und Löschung', paragraphs: config.retentionPolicy ? config.retentionPolicy.split('\n\n') : [`Anfragen werden nur so lange benötigt, wie ihre Bearbeitung und gegebenenfalls die weitere Geschäftsbeziehung es erfordern. Für Unterlagen, die gesetzlichen Aufbewahrungspflichten unterliegen oder zur Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen benötigt werden, ist eine gesonderte Beurteilung erforderlich. Löschfristen für Anfrageinhalte${formsEnabled ? ', Fotos' : ''}, Protokolle, Sicherungen und externe Kommunikationskanäle müssen aufeinander abgestimmt sein.`], draftNote: !config.retentionPolicy ? formsEnabled ? `Der technische Ausgangswert für abgeschlossene oder abgelehnte Anfragen beträgt ${company.retentionDays || 180} Tage seit der letzten Aktualisierung. Dieser Wert ist noch keine rechtlich freigegebene Aufbewahrungsregel. Die regelmäßige Ausführung der Bereinigung, gesetzliche Ausnahmen, Sicherungen und die Behandlung noch offener Anfragen sind vor dem Produktivbetrieb zu bestätigen.` : 'Die Aufbewahrungs- und Löschregeln für Telefonnotizen, E-Mails, Protokolle, Sicherungen und weitere Kontaktwege sind noch zu bestätigen. Eine bereits eingerichtete automatische Datenlöschung wird nicht zugesagt.' : undefined },
    { id: 'verwaltung', title: 'Geschützter Verwaltungsbereich', paragraphs: [`Der Verwaltungsbereich ist für berechtigte Mitarbeitende vorgesehen. Nach der Anmeldung wird ein erforderliches Authentifizierungscookie verwendet, um die Sitzung zuzuordnen. Die konfigurierte Anmeldedauer beträgt bis zu zwei Stunden. Die Verarbeitung dient der Zugriffskontrolle und der Verwaltung von Websiteinhalten${formsEnabled ? ' und Anfragen' : ''}; Grundlage sind Art. 6 Abs. 1 Buchst. f DSGVO und für den erforderlichen Endgerätezugriff § 25 Abs. 2 Nr. 2 TDDDG.`] },
    { id: 'rechte', title: 'Ihre Datenschutzrechte', items: ['Sie können Auskunft über die Verarbeitung Ihrer personenbezogenen Daten sowie die Berichtigung unrichtiger Daten verlangen.', 'Unter den gesetzlichen Voraussetzungen bestehen Rechte auf Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit.', 'Soweit wir eine Verarbeitung auf eine Einwilligung stützen, können Sie diese mit Wirkung für die Zukunft widerrufen.', 'Bei einer Verarbeitung auf Grundlage berechtigter Interessen können Sie aus Gründen Ihrer besonderen Situation Widerspruch einlegen.'], paragraphs: ['Wenden Sie sich hierfür an den im ersten Abschnitt genannten Verantwortlichen. Es findet durch diese Website keine automatisierte Entscheidung über einen Vertragsschluss mit rechtlicher oder ähnlich erheblicher Wirkung statt.'], links: [{ label: 'DSGVO: insbesondere Art. 15–22', href: legalSources.gdpr }] },
    { id: 'beschwerde', title: 'Beschwerde bei einer Aufsichtsbehörde', paragraphs: ['Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren, insbesondere in dem Mitgliedstaat Ihres Aufenthaltsorts, Ihres Arbeitsplatzes oder des vermuteten Verstoßes. Für nichtöffentliche Stellen mit Hauptsitz in Schleswig-Holstein ist das Unabhängige Landeszentrum für Datenschutz Schleswig-Holstein zuständig.'], links: [{ label: 'ULD Schleswig-Holstein: Beschwerde und Kontakt', href: legalSources.supervisoryAuthority }] },
    { id: 'aenderungen', title: 'Änderungen dieser Hinweise', paragraphs: ['Wenn sich Funktionen, Dienstleister oder Verarbeitungszwecke ändern, werden diese Hinweise entsprechend angepasst. Der oben angegebene Stand erleichtert Ihnen die Einordnung. Für neue optionale Dienste wird, soweit erforderlich, vor ihrer Aktivierung eine eigene Entscheidung eingeholt.'] },
  )
  return { title: 'Datenschutzerklärung', intro: 'Hier erfahren Sie, welche Daten bei der Nutzung unserer Website und bei einer Anfrage verarbeitet werden und welche Möglichkeiten Sie haben.', updated, draft, missing, sections }
}
