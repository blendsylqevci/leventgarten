# Lokaler Import der bereitgestellten Projektmedien

`scripts/import-project-media.ts` legt ausschließlich lokale CMS-Entwürfe an. Vor dem ersten Lauf die lokale Datenbank und `.local/media`, `.local/project-videos` sowie einen gegebenenfalls vorhandenen Importbericht sichern.

```sh
NODE_ENV=production npm run media:import
```

`NODE_ENV=production` verhindert hier die automatische Schemaanpassung durch Payload. Der Import erfordert gleichzeitig `LOCAL_PREVIEW=true`, eine lokale `SITE_URL`, die lokale PostgreSQL-Datenbank `levent_garten` auf Port `55432`, deaktivierten Livebetrieb und keinen Vercel- oder S3-Betrieb. Die Umgebung wird über das bestehende npm-Skript geladen. Es erfolgt keine Veröffentlichung, keine Nachricht und keine Änderung an Leistungsfreigaben.

Der Import prüft die zehn Originalfotos, alle 30 optimierten Bildvarianten sowie Originalvideo und Webvideo anhand ihrer Größen und SHA-256-Prüfsummen in den Manifesten unter `Levent Punimet - Web`. Für das Videostandbild wird die im Videomanifest vorhandene Größe geprüft; seine SHA-256-Prüfsumme wird für weitere Läufe im Importbericht festgehalten. Verwendet werden ausschließlich die großen WebP-Varianten, das bereits optimierte MP4 und sein WebP-Vorschaubild. Die Originaldateien und eingebetteten Schriftzüge bleiben unverändert.

| Projektentwurf | Kategorie | Originaldateien |
| --- | --- | --- |
| `aussenreinigung-steinstreifen` | Außenreinigung | IMG_0540 vorher → IMG_0539 nachher; vom Auftraggeber bestätigt |
| `aussenreinigung-pflasterweg` | Außenreinigung | IMG_0564 vorher → IMG_0590 nachher; vom Auftraggeber bestätigt |
| `aussenreinigung-terrasse` | Außenreinigung | IMG_0630, IMG_0631, IMG_0632; Reihenfolge nach Beschriftungen im Original |
| `aussenreinigung-fassade` | Außenreinigung | IMG_0633, IMG_0634, IMG_0635; neutrale Galerie ohne behauptetes Vergleichspaar |
| `gartenrundgang-baum-hecke` | Baum & Hecke | Gartenrundgang; Kategorie entsprechend der Quelldateizuordnung |

Es entstehen 11 Medieneinträge einschließlich Videostandbild, ein Videoentwurf, zwei Vergleichsentwürfe und fünf Projektentwürfe. Alle Prüf- und Rechtefreigaben bleiben aus. Die Tonspur ist noch nicht inhaltlich geprüft; der Videotext beschreibt ausschließlich sichtbare Szenen. Vor einer öffentlichen Verwendung sind die tatsächliche Projektzuordnung, Nutzungsrechte, Einwilligungen und gegebenenfalls Sprache und Untertitel zu prüfen. Das Vorschauvideo bestätigt keine Befähigung zu spezialisierten Baumarbeiten.

Unmittelbar nach jedem erfolgreich angelegten Datensatz wird dessen ID in `.local/project-media-import.json` mit Prüfstand `pending` gesichert. Nach dem erneuten Lesen aus dem CMS und der Dateiprüfung wird der Stand `verified` gesetzt. Der Bericht enthält IDs, stabile Slugs beziehungsweise Dateinamen, Kategorien, Quelldateien und Prüfsummen. `fileSha256` bezeichnet die hochgeladene Webdatei; `storedFile.sha256` bezeichnet die tatsächlich gespeicherte CMS-Datei. Payload kodiert auch statische WebP-Dateien intern erneut. Deshalb werden bei Bildern Format, vollständige Dekodierung, unveränderte Abmessungen und entfernte EXIF-/XMP-/IPTC-Metadaten geprüft; die gespeicherte Prüfsumme wird separat festgehalten. Videos müssen unverändert und bytegenau gespeichert werden.

Ein Wiederholungslauf verwendet nur unveränderte, diesem Bericht zugehörige Entwürfe erneut. Bereits gesicherte, noch unvollständig geprüfte eigene Datensätze werden erneut geprüft. Fremde Datensätze werden nicht automatisch übernommen. Der Import aktualisiert oder löscht keine vorhandenen CMS-Datensätze.

Bei fremden Namenskollisionen, bearbeiteten oder freigegebenen Datensätzen, veränderten Manifesten oder verwaisten Uploaddateien bricht der Import ab. Den Bericht nicht einfach löschen, um einen solchen Konflikt zu umgehen. Ursache und Datenbestand prüfen; nach einem unterbrochenen Lauf können vollständige Datensätze bereits gespeichert sein. Der Bericht markiert den Abschluss erst nach Prüfung sämtlicher 19 Datensätze.
