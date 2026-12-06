# Levent Garten – rechtliche Vorbereitung der Website

Stand der technischen Prüfung und Quellenrecherche: **6. Dezember 2026**.

Die neuen Texte sind auf die vorhandenen Websitefunktionen zugeschnittene Entwürfe. Sie sind keine anwaltliche Freigabe und können weder Abmahnungen noch behördliche Maßnahmen ausschließen. Die bestehenden Freigaben `legalApproved`, `ownerReviewed` und `professionalReviewed` bleiben erforderlich. Fehlende Unternehmensangaben werden nicht aus der Gründergeschichte oder aus dem Markennamen abgeleitet.

## 1. Was tatsächlich feststeht

Vom Auftraggeber bestätigt sind die Geschäftsbezeichnung Levent Garten, Stormarnstraße 45, 22926 Ahrensburg, die Telefonnummer +49 176 36153157 und die Öffnungszeiten. Levent Abduallahu wurde als Gründer genannt; das heutige Team umfasst sieben Menschen. Damit sind weder die gegenwärtige Rechtsform noch der rechtliche Inhaber oder dessen Vertretungsmacht belegt.

Die technische Ausgangslage wurde anhand von `src/payload.config.ts`, `src/lib/submission.ts`, `src/lib/maintenance.ts`, den Formularrouten und ausschließlich der **Vorhandenheit** einschlägiger Konfigurationswerte geprüft. Geheimnisse wurden nicht ausgegeben.

| Funktion | Festgestellter Stand | Folge für den Datenschutztext |
| --- | --- | --- |
| Hosting / Datenbank | Lokale Vorschau; produktive Anbieter nicht bestätigt | Keine erfundene Angabe zu Hostingunternehmen, EU-Region oder Serverprotokollfrist |
| Kontakt / Angebot | Serverseitige Speicherung mit Vorgangsnummer und Bearbeitungsstatus | Zweck, Datenarten, Zugriff und Rechtsgrundlage beschreiben |
| Fotos aus Anfragen | Optional; bis zu drei Bilder; erneute JPEG-Verarbeitung; geschützter Dateibereich | Keine automatische Freigabe als Referenzbild; keine öffentliche Foto-URL zusagen |
| Interne Benachrichtigung | Resend technisch vorbereitet, aktuell ohne konfigurierte Zugangsdaten | Nur anzeigen, wenn Versand aktiviert ist; Benachrichtigung enthält Vorgangsnummer/Admin-Link, nicht den Nachrichtentext oder Kundenfotos |
| Objektspeicher | S3-kompatible Anbindung vorbereitet, aktuell nicht konfiguriert | S3 ist ein Protokoll; daraus darf kein konkreter Anbieter wie AWS abgeleitet werden |
| Turnstile | Einbindung vorbereitet, aktuell ohne Sitekey/Secret | Cloudflare-Abschnitt nur bei aktiver Einbindung; Rechtsgrundlage und Endgerätezugriffe gesondert prüfen |
| Analyse / Werbung | Keine Analytics- oder Werbetracker im Websitecode | Keine fiktiven Analytics-Anbieter und keine überflüssige Marketingkategorie |
| Schriften / Bilder | Selbst bereitgestellte Assets | Keine Verbindung zu einem externen Schriftendienst behaupten |
| Google Maps | Neue Einbindung hinter ausdrücklicher Kartenfreigabe; 3D nur bei entsprechendem API-Key | Optionaler Dienst; Freigabe, Widerruf und Google-Datenverarbeitung erklären |
| WhatsApp | Bewusster externer Klicklink | Kein Chat-SDK und keine Kontaktübermittlung allein durch Seitenaufruf; tatsächliche Kommunikation nach dem Wechsel gesondert erklären |
| Aufbewahrung | Technischer Ausgangswert 180 Tage für `completed`/`declined`, gemessen ab `updatedAt`; Bereinigung nur bei tatsächlicher Ausführung | Kein pauschales Versprechen einer bereits laufenden automatischen Löschung |

### Vorübergehender geschützter Vorschauzugang

Zusätzlich zur lokalen Ansicht besteht eine ausdrücklich angeforderte, zeitlich begrenzte Vorschau über einen Cloudflare-Tunnel. Der Quelltext `.local/phone-preview-form.mjs` wurde geprüft; die Datei mit Zugangsdaten wurde nicht ausgegeben. Dieser Zugang ist kein produktives Hosting. Bei einem Aufruf über `trycloudflare.com` verarbeitet Cloudflare Verbindungsinformationen. Der Entwurf erklärt dies **bedingt auf diesen Zugangsweg**, ohne zu behaupten, jeder lokale Seitenaufruf laufe über Cloudflare.

Das vorgeschaltete Cookie `levent_preview_session` enthält einen zufälligen Sitzungsschlüssel, ist `HttpOnly` und `SameSite=Lax` sowie beim HTTPS-Zugang `Secure`. Es endet zum ursprünglichen globalen Ablauf der maximal vierstündigen Freigabe; eine spätere Anmeldung verlängert die Freigabe nicht. Der Proxy begrenzt Loginversuche kurzzeitig anhand der Verbindungsadresse und leitet nur freigegebene öffentliche GET-/HEAD-Routen weiter. Formulareinsendungen, Administration und andere APIs sind über den Vorschauzugang gesperrt. Cookies werden nicht an den lokalen Anwendungsserver weitergereicht.

Die Vorschau-Datenschutzerklärung enthält die zugehörigen Informationen und einen Link zur [Cloudflare-Datenschutzerklärung](https://www.cloudflare.com/privacypolicy/). Der Zugangsschutz sollte bereits am Anmeldebildschirm knapp über Cloudflare und das erforderliche Sitzungscookie informieren; ein dort lediglich verlinkter, selbst erst nach Anmeldung erreichbarer Datenschutzhinweis wäre nicht ausreichend verständlich. Diese temporäre Transportbeschreibung ist bei einem späteren produktiven Hosting erneut zu prüfen und aus der Produktivfassung auszublenden.

## 2. Unverzichtbare Angaben des Unternehmens

Vor Veröffentlichung müssen die folgenden Angaben bestätigt und in CMS beziehungsweise `LegalRuntimeConfig` eingetragen sein:

1. Vollständiger rechtlicher Anbietername. Bei einem Einzelunternehmen grundsätzlich der Name der natürlichen Person; eine Geschäftsbezeichnung allein genügt nicht als verlässliche Identifikation. Bei juristischen Personen Rechtsform und Vertretung ergänzen.
2. Ladungsfähige Geschäftsanschrift und **öffentliche geschäftliche E-Mail-Adresse**. Der bestätigte Telefonkontakt ersetzt die E-Mail-Angabe des § 5 DDG nicht.
3. Rechtsform und Inhaber beziehungsweise vertretungsberechtigte Person; nicht automatisch aus „Gründer Levent Abduallahu“ übernehmen.
4. Vorhandene Registerdaten, Umsatzsteuer-Identifikationsnummer oder Wirtschafts-Identifikationsnummer. Nur tatsächlich zugeteilte und einschlägige Angaben einsetzen; keine private Steuer-ID als Ersatz veröffentlichen.
5. Für die tatsächlich angebotenen Tätigkeiten prüfen, ob Zulassungs-, Kammer-, Berufs- oder Aufsichtsangaben erforderlich sind. Keine Meisterqualifikation, Eintragung oder Berechtigung erfinden.

Diese Prüfung folgt den Anbieterpflichten in [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html). Die generierte Entwurfsanzeige bleibt aktiv, solange zentrale Angaben fehlen; `reviewed: true` allein blendet fehlende Fakten nicht aus.

## 3. Cookie-Auswahl und externe Karten

Die implementierte Auswahl verwendet das eigene Cookie **`levent_privacy`** mit maximal **180 Tagen** Laufzeit. Es speichert `version`, die boolesche Kartenfreigabe `maps`, `updatedAt` und `expiresAt`; es enthält keine persönliche Besucher-ID. Eigenschaften: Host-only, `Path=/`, `SameSite=Lax`, bei HTTPS `Secure`.

Es gibt eine erforderliche Kategorie für die Datenschutzauswahl und eine optionale Kategorie für Google Maps. Die Ablehnung muss ebenso leicht erreichbar sein wie die Zustimmung; keine vorangekreuzte Kartenfreigabe. Vor einer Zustimmung dürfen auch keine Google-Karten-Skripte, eingebetteten Frames oder Kartenbilder vorgeladen werden. „Cookie-Einstellungen“ im Seitenfuß erlaubt eine neue Auswahl. Ein Widerruf entfernt die eingebettete Karte und ihren darin gekapselten 3D-Code.

Die Erforderlichkeit der Auswahl-Speicherung wird auf [§ 25 Abs. 2 Nr. 2 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html) gestützt. Optionale Zugriffe benötigen grundsätzlich die vorherige Einwilligung nach § 25 Abs. 1 TDDDG. Die zusätzliche Verarbeitung personenbezogener Daten ist gesondert nach DSGVO zu beurteilen. Die [Orientierungshilfe der Datenschutzkonferenz](https://www.bfdi.bund.de/SharedDocs/Downloads/DE/DSK/Orientierungshilfen/OH_Digitale-Dienste.pdf?__blob=publicationFile&v=1) erläutert diese Unterscheidung.

Die 180 Tage sind eine konkrete Produktentscheidung, keine vom Gesetz vorgeschriebene Standardlaufzeit. Die technische Speicherung der Auswahl ist kein Ersatz für die organisatorische Dokumentation der Einwilligungslösung.

## 4. Datenschutztext und tatsächlicher Betrieb

[Art. 13 DSGVO](https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX:32016R0679) verlangt unter anderem Verantwortlichen, Zwecke und Rechtsgrundlagen, Empfänger, gegebenenfalls Drittlandübermittlungen, Speicherfristen oder deren Kriterien sowie Betroffenenrechte. Die Entwürfe ordnen vertragsbezogene Anfragen Art. 6 Abs. 1 Buchst. b zu; allgemeine Kommunikation und technische Sicherheitszwecke werden mit ihrem berechtigten Interesse nach Buchst. f beschrieben. Die Kenntnisnahme eines Datenschutzhinweises ist keine Werbeeinwilligung.

Für den produktiven Betrieb fehlen insbesondere:

- Hosting- und Datenbankanbieter mit vollständigen Namen, Anschriften, Regionen, Unterauftragnehmern und tatsächlichen Logfristen.
- Anbieter und Zugriffsregeln des privaten Dateispeichers; Sicherungs- und Löschverfahren müssen Originaldateien und Backups berücksichtigen.
- E-Mail-Dienst und Benachrichtigungsempfänger; Verfahren für normale geschäftliche E-Mail-Kommunikation außerhalb des Websitecodes.
- Passende Auftragsverarbeitungsverträge und konkrete internationale Übermittlungsgrundlagen. Eine EU-Speicherregion allein belegt nicht, dass es keine Drittlandzugriffe gibt.
- Freigegebenes Löschkonzept für offene und erledigte Anfragen, Fotos, Sicherheitskennungen, Backups, E-Mail und WhatsApp. Gesetzlich aufzubewahrende Unterlagen müssen gesondert behandelt werden.
- Tatsächliche Einrichtung, Überwachung und Prüfung der Löschläufe. Der bestehende Wartungsbefehl ist standardmäßig ein Lesetest; eine nicht eingerichtete Ausführung darf nicht als automatische Löschung beschrieben werden.

Die Pflicht zur Benennung eines Datenschutzbeauftragten ist anhand der Tätigkeiten zu prüfen. Die bloße Teamzahl sieben entscheidet nicht alle Fälle; [§ 38 BDSG](https://www.gesetze-im-internet.de/bdsg_2018/__38.html) enthält sowohl eine Personenschwelle als auch von ihr unabhängige Tatbestände.

## 5. Besonderheiten externer Anbieter

**Google Maps:** Erst nach Kartenfreigabe laden. Die aktuelle [Google-Datenschutzerklärung](https://policies.google.com/privacy?hl=de) benennt für Nutzer im EWR grundsätzlich Google Ireland Limited und beschreibt auch internationale Datenverarbeitung. Die tatsächlichen Vertrags- und Übermittlungsbedingungen der konkret verwendeten Karten-API sind vor Freigabe zu dokumentieren. Die Zustimmung zum Kartenaufruf ist kein pauschaler Nachweis, dass jede Drittlandübermittlung rechtmäßig ist.

**WhatsApp:** Der Link darf auf der Website ohne vorab geladenes Meta-SDK umgesetzt bleiben. Nach dem Wechsel gelten die Verarbeitungen des Dienstes; die Website-Erklärung informiert zusätzlich über die Bearbeitung eingehender Nachrichten. Die [WhatsApp-Datenschutzrichtlinie für den EWR](https://www.whatsapp.com/legal/privacy-policy-eea?lang=de) nennt WhatsApp Ireland Limited und globale Verarbeitungen. Vor geschäftlichem Einsatz sind das konkrete Konto/Gerät, Adressbuchzugriff, Backups, Zugriffsberechtigungen und die Löschung betrieblicher Kommunikation zu klären. Keine private Kontaktliste ungeprüft synchronisieren.

**Turnstile:** Der [Cloudflare-Hinweis](https://www.cloudflare.com/turnstile-privacy-policy/) unterscheidet die Auftragsverarbeitung zum Schutz einer Kundenwebsite von der eigenen Verantwortlichkeit für Verbesserungen der Erkennung. Deshalb nicht pauschal „anonym“, „ohne Datenübermittlung“ oder „immer ohne Einwilligung erlaubt“ schreiben. Die aktive Einbindung erfordert eine Prüfung der konkreten Erforderlichkeit, Rechtsgrundlage, Cookies/Endgerätezugriffe und Transfers. Das Konfigurationsobjekt hält offene Fragen sichtbar.

## 6. Verbraucherstreitbeilegung

Nach [§ 36 VSBG](https://www.gesetze-im-internet.de/vsbg/__36.html) hängt die allgemeine Information zur Teilnahmebereitschaft unter anderem davon ab, ob am **31. Dezember des Vorjahres** mehr als zehn Personen beschäftigt wurden. Eine heutige Teamangabe von sieben beantwortet diese Frage nicht. Eine gesetzliche oder freiwillige Teilnahmeverpflichtung ist gesondert zu prüfen; in diesem Fall sind zuständige Stelle, Anschrift, Website und Teilnahmeerklärung erforderlich. Nach Entstehen einer nicht beigelegten Streitigkeit kann die gesonderte Information in Textform nach [§ 37 VSBG](https://www.gesetze-im-internet.de/vsbg/__37.html) erforderlich sein.

Die frühere EU-Online-Streitbeilegungsplattform wurde zum **20. Juli 2025** eingestellt. Deshalb wird kein veralteter OS-Plattform-Link oder dazugehöriger Pflichttext ergänzt. [Europäische Kommission: Einstellung der ODR-Plattform](https://consumer-redress.ec.europa.eu/site-relocation_en).

## 7. Barrierefreiheit und Vertragsablauf

Die Website enthält derzeit eine unverbindliche Anfrage, keinen Checkout und keine bestätigte Onlinebuchung. Das ist bei der BFSG-Prüfung relevant, ersetzt sie aber nicht: Die Definition elektronischer Geschäftsverkehr ist nicht auf Zahlungsseiten beschränkt. Die [BMAS-Leitlinien](https://www.bundesfachstelle-barrierefreiheit.de/SharedDocs/Downloads/DE/Externe-Veroeffentlichungen/bmas-leitlinien-bfsg.pdf?__blob=publicationFile) nennen auch Terminbuchungen als mögliches Beispiel.

Die Ausnahme für Dienstleistungen von Kleinstunternehmen in [§ 3 Abs. 3 BFSG](https://www.gesetze-im-internet.de/bfsg/__3.html) setzt die Definition nach [§ 2 Nr. 17 BFSG](https://www.gesetze-im-internet.de/bfsg/__2.html) voraus: weniger als zehn Personen und zusätzlich die einschlägige Umsatz- oder Bilanzgrenze. Umsatz/Bilanz und korrekte Beschäftigtenberechnung sind nicht bestätigt. Daher keine pauschale BFSG-Ausnahme und keine unbelegte vollständige Konformitätserklärung veröffentlichen. Die bereits vorhandenen Tastatur-, Formular- und Kontrastprüfungen bleiben unabhängig davon sinnvoll.

Eine zusätzliche AGB-Seite wird nicht allein deshalb benötigt, weil ein Anfrageformular existiert. Falls künftig verbindliche Buchungen oder Vertragsschlüsse über Website, E-Mail oder Messenger vorgesehen sind, sind Informationspflichten, Vertragsablauf und gegebenenfalls Widerrufsrechte konkret zu prüfen. Der Entwurf fügt weder erfundene Vertragsbedingungen noch einen pauschalen Ausschluss gesetzlicher Rechte hinzu.

## 8. Schnittstelle und Freigabeablauf

`src/lib/legal-content.ts` exportiert `LegalRuntimeConfig`, `LegalCompany`, `buildLegalDocument()` und `getMissingLegalInputs()`. `LegalContent` erhält `kind`, `company`, `config` und optional `cookieControl` für den Einstellungsbutton. Dienstleisterabschnitte werden anhand tatsächlich aktiver Flags gerendert; unkonfigurierte Resend-, S3- oder Turnstile-Dienste werden nicht als aktive Verarbeitung ausgegeben.

`LegalProvider` verlangt Name, Anschrift und Verarbeitungsregion; optionale Felder beschreiben Speicherdauer, Transferbedingungen und Datenschutzhinweis-URL. Texte und Konfiguration müssen beim Wechsel eines Anbieters gemeinsam geprüft werden.

Sechs fokussierte Unit-Checks in `tests/unit/legal-content.test.ts` prüfen insbesondere, dass bekannte Markendaten keine unbekannte rechtliche Identität ersetzen, ein Review-Flag fehlende Pflichtangaben nicht überdeckt, deaktivierte Dienstleister nicht als aktive Verarbeitung erscheinen und der temporäre Cloudflare-Hinweis nur für die Vorschaufassung enthalten ist. Typecheck und fokussierter Lint sind bestanden. Eine rechtliche Inhaltsfreigabe folgt daraus nicht.

Vor dem öffentlichen Start: fehlende Fakten ergänzen, den tatsächlichen Datenfluss einschließlich externer Dienste im Browser prüfen, Verträge und Löschbetrieb bestätigen, Texte fachlich prüfen und erst danach die vorhandenen Freigabefelder setzen. Diese Dokumentation erteilt selbst keine Freigabe und ändert keine CMS-Freigabefelder.

## 9. Vorbereitete CMS-Felder später ausfüllen

Die noch fehlenden Daten können später in **Unternehmen & Website → Impressum & Datenschutz – Angaben ergänzen** eingetragen werden. Alle neuen Felder sind optional, damit bestehende Unternehmensdaten ohne erfundene Angaben gespeichert bleiben können. Leere Felder bleiben in der rechtlichen Entwurfsprüfung als offen erkennbar.

| CMS-Bereich | Inhalt |
| --- | --- |
| Allgemeine Unternehmensfelder | Vollständiger rechtlicher Anbietername, öffentliche geschäftliche E-Mail und bestätigte Kontaktanschrift |
| Anbieter & Impressum | Rechtsform, Inhaber/Vertretung, gegebenenfalls Register und Identifikationsnummern, Aufsicht/Berufsrecht, geprüfter Streitbeilegungshinweis und Datenschutzkontakt |
| Dienstleister | Jeweils Name, Anschrift, Verarbeitungsregion, Datenschutzhinweis-Link, Fristen und Übermittlungsangaben für Hosting, Datenbank, E-Mail und Dateispeicher |
| Speicherung & externe Dienste | Tatsächliche Serverlogfrist, veröffentlichtes Löschkonzept sowie geprüfte Maps-/Turnstile-Bedingungen |
| Prüfstand | Zwei zunächst deaktivierte Bestätigungen für vollständige Anbieterprüfung und Dienstleister-/Übermittlungsprüfung |

Nur zur Veröffentlichung geeignete Informationen eintragen. Keine API-Schlüssel, Passwörter, Zugangsdaten oder internen Vertragsdateien in diesen Feldern speichern. Der Unternehmensdatensatz ist öffentlich lesbar; die Felder dienen der Veröffentlichung transparenter rechtlicher Angaben.

`src/lib/legal-fields.ts` exportiert das Payload-Feld `legalConfigurationField` und den Helfer `companyLegalRuntime(company)`. Der Helfer überträgt ausschließlich die vorgesehenen Text-, Dienstleister- und Sachstandsangaben. Er aktiviert keine Dienste und überträgt keine Website- oder Rechtstextfreigaben. Aktive Integrationen werden weiterhin aus der tatsächlichen technischen Konfiguration ermittelt. Auch ein teilweise ausgefüllter Anbieter wird nicht mit erfundenen Adress- oder Regionswerten vervollständigt.

Nach dem Eintragen werden die Entwürfe auf Impressum und Datenschutz erneut geprüft. Vorhandene professionell freigegebene CMS-Rechtstexte bleiben eigenständige Dokumente und werden nicht stillschweigend durch neue Stammdaten überschrieben. Bei Änderungen an Anbieter oder Datenverarbeitung sind daher gegebenenfalls auch diese Rechtstexte erneut zu prüfen. Die vier ergänzenden Unit-Checks in `tests/unit/legal-fields.test.ts` prüfen leere Bestandsdaten, die Trennung von Fakten und Freigaben, unvollständige Anbieter sowie sichere Datenschutzhinweis-Links.

In der lokalen Vorschau werden auch gespeicherte Unternehmensentwürfe gelesen. Zum Übertragen der aktuellen Angaben in noch ungeprüfte CMS-Rechtstexte kann lokal `npm run legal:prepare` ausgeführt werden. Der Befehl erstellt ausschließlich Entwürfe und überspringt bereits geprüfte oder veröffentlichte Rechtstexte. Die erzeugte Textfassung ist eine Arbeitsgrundlage; offene Hinweise und Entwurfskennzeichnungen sind vor einer fachlich freigegebenen Veröffentlichung redaktionell zu bearbeiten. Das Speichern eines Unternehmensentwurfs veröffentlicht die Website nicht.

Die zusätzlichen Felder sind durch die additive Migration `20261206_153407_legal_configuration` abgedeckt. Sie wurde auf der separaten lokalen Migrationsdatenbank angewandt. Vor der Ergänzung des vorhandenen lokalen CMS wurde eine Sicherung unter `.local/before-legal-configuration.dump` erstellt. Die bisher gespeicherten Kontaktdaten und Veröffentlichungsfreigaben wurden nicht überschrieben.
