import { legalConfigurationField } from './lib/legal-fields'
import path from 'node:path'
import { buildConfig, type CollectionConfig, type Field } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { pgTable, text, integer, timestamp } from '@payloadcms/db-postgres/drizzle/pg-core'
import { s3Storage } from '@payloadcms/storage-s3'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { de } from '@payloadcms/translations/languages/de'
import sharp from 'sharp'
import { adminOnly, contentEditor, requestStaff, publishedOrEditor, enforcePublication } from './cms/access'
import { cmsEmail } from './cms/email'
import { validateVideoUpload, verifyProjectMedia } from './cms/project-media'
import { privateBlobAdapter } from './cms/private-blob-storage'

const title: Field = { name: 'title', label: 'Titel', type: 'text', required: true }
const slug: Field = { name: 'slug', type: 'text', required: true, unique: true, index: true, validate: (value: unknown) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Bitte einen gültigen URL-Pfad verwenden.' }
const description: Field = { name: 'description', label: 'Kurzbeschreibung', type: 'textarea', required: true }
const body: Field = { name: 'body', label: 'Inhalt (Absätze durch Leerzeile trennen)', type: 'textarea' }
const image: Field = { name: 'image', label: 'Bilddatei im Projekt (alternativ zur Mediathek)', type: 'text' }
const media: Field = { name: 'media', label: 'Bild aus der Mediathek', type: 'upload', relationTo: 'media' }
const verified: Field = { name: 'verified', label: 'Inhalt vom Unternehmen geprüft und freigegeben', type: 'checkbox', defaultValue: false, access: { update: ({ req }) => req.user?.role === 'admin' } }
const seo: Field = { name: 'seo', type: 'group', fields: [{ name: 'title', type: 'text', label: 'SEO-Titel' }, { name: 'description', type: 'textarea', label: 'SEO-Beschreibung' }] }
const faq: Field = { name: 'faq', label: 'Fragen und Antworten', type: 'array', fields: [{ name: 'question', label: 'Frage', type: 'text', required: true }, { name: 'answer', label: 'Antwort', type: 'textarea', required: true }] }
function editorial(collectionSlug: string, singular: string, plural: string, fields: Field[]): CollectionConfig {
  return { slug: collectionSlug, labels: { singular, plural }, admin: { useAsTitle: 'title', group: 'Website-Inhalte' }, versions: { drafts: true, maxPerDoc: 20 }, access: { read: publishedOrEditor, create: contentEditor, update: contentEditor, delete: adminOnly }, hooks: { beforeChange: [enforcePublication, verifyProjectMedia] }, fields: [title, slug, ...fields, verified, seo] }
}
const submissions = (collectionSlug: string, label: string): CollectionConfig => ({
  slug: collectionSlug, labels: { singular: label, plural: label === 'Angebotsanfrage' ? 'Angebotsanfragen' : 'Kontaktnachrichten' },
  admin: { group: 'Kundenanfragen', useAsTitle: 'reference', defaultColumns: ['reference', 'email', 'status', 'createdAt'] },
  access: { read: requestStaff, create: () => false, update: requestStaff, delete: adminOnly },
  fields: [
    { name: 'reference', label: 'Vorgangsnummer', type: 'text', required: true, unique: true },
    { name: 'idempotencyKey', type: 'text', required: true, unique: true, admin: { hidden: true } },
    { name: 'email', label: 'E-Mail', type: 'email', required: true },
    { name: 'firstName', label: 'Vorname', type: 'text', required: true },
    { name: 'lastName', label: 'Nachname', type: 'text', required: true },
    { name: 'phone', label: 'Telefon', type: 'text' },
    { name: 'details', label: 'Anfragedetails', type: 'json', required: true },
    { name: 'files', label: 'Fotos', type: 'relationship', relationTo: 'customer-files', hasMany: true },
    { name: 'privacyVersion', label: 'Datenschutzhinweis-Version', type: 'text', required: true },
    { name: 'status', label: 'Bearbeitungsstatus', type: 'select', defaultValue: 'new', options: [
      { label: 'Neu', value: 'new' }, { label: 'In Bearbeitung', value: 'processing' }, { label: 'Kontakt aufgenommen', value: 'contacted' }, { label: 'Angebot erstellt', value: 'quoted' }, { label: 'Angenommen', value: 'accepted' }, { label: 'Abgelehnt', value: 'declined' }, { label: 'Abgeschlossen', value: 'completed' },
    ] },
    { name: 'notificationStatus', label: 'E-Mail-Benachrichtigung', type: 'select', defaultValue: 'pending', options: [{ label: 'Ausstehend', value: 'pending' }, { label: 'Versand angenommen', value: 'sent' }, { label: 'Nicht konfiguriert', value: 'unconfigured' }, { label: 'Fehler', value: 'failed' }] },
    { name: 'notificationAttempts', type: 'number', defaultValue: 0 },
    { name: 'notificationID', type: 'text' },
    { name: 'notes', label: 'Interne Notizen', type: 'textarea' },
  ],
})

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
  email: cmsEmail,
  serverURL: process.env.SITE_URL || 'http://localhost:3000',
  admin: { user: 'users', meta: { titleSuffix: '— Levent Garten' }, importMap: { baseDir: path.resolve('src') } },
  i18n: { supportedLanguages: { de }, fallbackLanguage: 'de' },
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL, max: 10 }, migrationDir: path.resolve('src/migrations'), push: process.env.NODE_ENV !== 'production', afterSchemaInit: [({ schema }) => ({ ...schema, tables: { ...schema.tables, levent_rate_limits: pgTable('levent_rate_limits', { key: text('key').primaryKey(), hits: integer('hits').notNull().default(1), expires_at: timestamp('expires_at', { withTimezone: true }).notNull() }) } })] }),
  sharp,
  typescript: { outputFile: path.resolve('src/payload-types.ts') },
  upload: { limits: { fileSize: 8 * 1024 * 1024 } },
  cors: [process.env.SITE_URL || 'http://localhost:3000'],
  csrf: [process.env.SITE_URL || 'http://localhost:3000'],
  collections: [
    { slug: 'users', labels: { singular: 'Benutzer', plural: 'Benutzer' }, auth: { tokenExpiration: 7200, maxLoginAttempts: 5, lockTime: 600000, cookies: { sameSite: 'Strict', secure: process.env.SITE_URL?.startsWith('https:') ?? false } }, admin: { useAsTitle: 'email', group: 'Administration' }, access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly, admin: ({ req }) => Boolean(req.user) }, fields: [{ name: 'role', label: 'Rolle', type: 'select', required: true, defaultValue: 'editor', options: [{ label: 'Administrator', value: 'admin' }, { label: 'Redaktion', value: 'editor' }, { label: 'Anfragenverwaltung', value: 'staff' }], access: { update: ({ req }) => req.user?.role === 'admin' } }] },
    { slug: 'media', labels: { singular: 'Medium', plural: 'Mediathek' }, admin: { group: 'Website-Inhalte' }, access: { read: () => true, create: contentEditor, update: contentEditor, delete: adminOnly }, upload: { staticDir: path.resolve('.local/media'), mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], imageSizes: [{ name: 'card', width: 900 }, { name: 'hero', width: 2000 }] }, fields: [{ name: 'alt', label: 'Alternativtext', type: 'text', required: true }, { name: 'provenance', label: 'Quelle / Nutzungsrechte', type: 'textarea', required: true }, { name: 'conceptual', label: 'Konzeptbild (kein Kundenprojekt)', type: 'checkbox', defaultValue: true }] },
    {
      ...editorial('project-videos', 'Projektvideo', 'Projektvideos', [
        description,
        { name: 'poster', label: 'Vorschaubild (Originalfoto)', type: 'upload', relationTo: 'media', required: true },
        { name: 'provenance', label: 'Quelle / Nutzungsrechte / Einwilligungen', type: 'textarea', required: true },
        { name: 'realProjectConfirmed', label: 'Video zeigt ein tatsächlich ausgeführtes eigenes Projekt', type: 'checkbox', defaultValue: false },
        { name: 'rightsConfirmed', label: 'Nutzungsrechte, Musikrechte und erforderliche Einwilligungen bestätigt', type: 'checkbox', defaultValue: false },
        { name: 'transcript', label: 'Textbeschreibung des Ablaufs und gegebenenfalls gesprochener Inhalt', type: 'textarea', required: true },
        { name: 'containsSpeech', label: 'Video enthält Sprache', type: 'checkbox', defaultValue: false },
        { name: 'captionsVtt', label: 'Deutsche Untertitel (WebVTT)', type: 'textarea', admin: { description: 'Bei Sprache erforderlich. Mit WEBVTT beginnen, danach Zeitmarken und Untertiteltext einfügen.' } },
      ]),
      admin: { useAsTitle: 'title', group: 'Website-Inhalte', description: 'Kurze Originalclips als MP4 oder WebM, höchstens 8 MB. H.264/AAC in MP4 bietet breite Browserunterstützung. Erst nach Prüfung öffentlich sichtbar.' },
      upload: { staticDir: path.resolve('.local/project-videos'), mimeTypes: ['video/mp4', 'video/webm'], filesRequiredOnCreate: true },
      hooks: { beforeValidate: [validateVideoUpload], beforeChange: [enforcePublication, verifyProjectMedia] },
    },
    { slug: 'customer-files', labels: { singular: 'Kundenfoto', plural: 'Kundenfotos (privat)' }, admin: { group: 'Kundenanfragen' }, access: { read: requestStaff, create: () => false, update: () => false, delete: adminOnly }, upload: { staticDir: path.resolve('.local/uploads'), mimeTypes: ['image/jpeg'], filesRequiredOnCreate: true }, fields: [{ name: 'reference', type: 'text', required: true }] },
    editorial('services', 'Leistung', 'Leistungen', [
      { name: 'shortTitle', type: 'text', label: 'Kurztitel', required: true }, { name: 'eyebrow', type: 'text', label: 'Kleine Überschrift' }, { name: 'headline', type: 'text', label: 'Hauptüberschrift', required: true }, description, body, image, media, { name: 'imageAlt', label: 'Alternativtext', type: 'text' },
      { name: 'order', type: 'number', defaultValue: 0 }, { name: 'parent', label: 'Übergeordnete Kategorie (für Einzelleistungen)', type: 'relationship', relationTo: 'services' },
      { name: 'capabilityConfirmed', type: 'checkbox', label: 'Leistung wird tatsächlich angeboten', defaultValue: false },
      { name: 'qualificationsConfirmed', type: 'checkbox', label: 'Erforderliche Qualifikationen für Baumarbeiten geprüft' },
      { name: 'equipmentConfirmed', type: 'checkbox', label: 'Erforderliche Ausrüstung für Baumarbeiten bestätigt' },
      { name: 'legalConditionsConfirmed', type: 'checkbox', label: 'Rechtliche Voraussetzungen für Baumarbeiten geprüft' },
      { name: 'subservices', type: 'array', label: 'Einzeltätigkeiten', fields: [{ name: 'name', type: 'text', required: true }, { name: 'confirmed', type: 'checkbox', defaultValue: false, label: 'Veröffentlichen: Tätigkeit bestätigt' }, { name: 'specialized', type: 'checkbox', defaultValue: false, label: 'Spezialisierte Baumtätigkeit' }] },
      { name: 'benefits', label: 'Vorteile', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] }, faq,
    ]),
    editorial('pages', 'Inhaltsseite', 'Inhaltsseiten', [description, { name: 'headline', type: 'text' }, { name: 'eyebrow', type: 'text' }, body, image, media, faq]),
    editorial('projects', 'Projekt', 'Referenzprojekte', [description, body, media, { name: 'imageRightsConfirmed', type: 'checkbox', label: 'Reales eigenes Projekt und Bildrechte bestätigt' }, { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true }, { name: 'gallery', type: 'array', label: 'Projektfotos', fields: [{ name: 'photo', type: 'upload', relationTo: 'media', required: true }, { name: 'caption', label: 'Bildunterschrift', type: 'text' }] }, { name: 'videos', label: 'Projektvideos', type: 'relationship', relationTo: 'project-videos', hasMany: true }, { name: 'comparison', type: 'relationship', relationTo: 'comparisons' }]),
    editorial('comparisons', 'Vorher-Nachher-Vergleich', 'Vorher & Nachher', [description, { name: 'before', type: 'upload', relationTo: 'media', required: true }, { name: 'after', type: 'upload', relationTo: 'media', required: true }, { name: 'imageRightsConfirmed', type: 'checkbox', label: 'Identisches reales Objekt, Originalbilder und Bildrechte bestätigt' }]),
    editorial('packages', 'Pflegepaket', 'Pflegepakete', [description, { name: 'frequency', label: 'Bestätigter Pflegerhythmus', type: 'text' }, { name: 'features', label: 'Leistungsumfang', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] }]),
    editorial('testimonials', 'Bewertung', 'Kundenbewertungen', [{ name: 'quote', label: 'Originalwortlaut', type: 'textarea', required: true }, { name: 'customerName', label: 'Freigegebener Anzeigename', type: 'text', required: true }, { name: 'source', label: 'Quellennachweis / Einwilligung', type: 'textarea', required: true }]),
    editorial('areas', 'Einsatzgebiet', 'Einsatzgebiete', [description, body, { name: 'postalCodes', type: 'text', label: 'Bestätigte Postleitzahlen' }, { name: 'radiusKm', type: 'number', label: 'Bestätigter Einsatzradius', min: 0 }, image, media]),
    editorial('articles', 'Ratgeberbeitrag', 'Ratgeber', [description, body, image, media, { name: 'publishedAt', label: 'Veröffentlichungsdatum', type: 'date' }]),
    editorial('faqs', 'FAQ', 'Häufige Fragen', [{ name: 'answer', type: 'textarea', required: true }, { name: 'service', type: 'relationship', relationTo: 'services' }, { name: 'order', type: 'number', defaultValue: 0 }]),
    editorial('legal-pages', 'Rechtstext', 'Rechtstexte', [body, { name: 'ownerReviewed', type: 'checkbox', label: 'Angaben vom Inhaber geprüft' }, { name: 'professionalReviewed', type: 'checkbox', label: 'Rechtliche Prüfung abgeschlossen' }, { name: 'version', type: 'text', required: true }]),
    submissions('quote-requests', 'Angebotsanfrage'), submissions('contact-messages', 'Kontaktnachricht'),
  ],
  globals: [{ slug: 'company', label: 'Unternehmen & Website', access: { read: () => true, update: adminOnly }, versions: { drafts: true }, fields: [
    { name: 'name', label: 'Markenname', type: 'text', required: true, defaultValue: 'Levent Garten' },
    { name: 'legalName', label: 'Vollständiger rechtlicher Name', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'phone', label: 'Telefon', type: 'text' }, { name: 'email', label: 'E-Mail', type: 'email' },
    { name: 'street', label: 'Straße', type: 'text' }, { name: 'postalCode', label: 'Postleitzahl', type: 'text' }, { name: 'city', label: 'Ort', type: 'text' },
    { name: 'hours', label: 'Öffnungszeiten', type: 'array', fields: [{ name: 'days', type: 'text', required: true, label: 'Tage' }, { name: 'hours', type: 'text', required: true, label: 'Uhrzeit' }] },
    { name: 'socialLinks', type: 'array', label: 'Soziale Netzwerke', fields: [{ name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', required: true }] },
    { name: 'mapsUrl', label: 'Externer Kartenlink', type: 'text' },
    { name: 'heroEyebrow', type: 'text', label: 'Startseite: kleine Überschrift' }, { name: 'heroHeadline', type: 'textarea', label: 'Startseite: Überschrift (eine Zeile pro Absatz)' }, { name: 'heroDescription', type: 'textarea', label: 'Startseite: Beschreibung' }, { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'aboutText', type: 'textarea', label: 'Unternehmensvorstellung' },
    { name: 'sections', label: 'Startseiten-Bereiche', type: 'group', fields: ['services', 'about', 'segments', 'quality', 'process', 'faq', 'projects', 'comparisons', 'packages', 'testimonials', 'areas'].map(name => ({ name, type: 'checkbox' as const, defaultValue: true })) },
    legalConfigurationField,
    { name: 'launchApproved', type: 'checkbox', label: 'Veröffentlichung der Website vom Inhaber freigegeben', defaultValue: false },
    { name: 'legalApproved', type: 'checkbox', label: 'Datenschutz, Pflichtangaben und externe Dienste rechtlich geprüft', defaultValue: false },
    { name: 'retentionDays', type: 'number', label: 'Aufbewahrung abgeschlossener Anfragen (Tage)', min: 1, max: 3650, defaultValue: 180 }, seo,
  ] }],
  plugins: process.env.S3_BUCKET ? [s3Storage({ bucket: process.env.S3_BUCKET, config: { endpoint: process.env.S3_ENDPOINT, region: process.env.S3_REGION || 'eu-central-1', forcePathStyle: true, credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID || '', secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '' } }, collections: { media: { prefix: 'public-media' }, 'project-videos': { prefix: 'project-videos' }, 'customer-files': { prefix: 'private-requests' } } })] : [cloudStoragePlugin({
    enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    alwaysInsertFields: true,
    collections: {
      media: { adapter: privateBlobAdapter({ token: process.env.BLOB_READ_WRITE_TOKEN }), prefix: 'media' },
      'project-videos': { adapter: privateBlobAdapter({ token: process.env.BLOB_READ_WRITE_TOKEN }), prefix: 'project-videos' },
    },
  })],
})
