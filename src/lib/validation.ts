import { z } from 'zod'
export const isRealDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
export const frequencies = ['Einmalig', 'Regelmäßig', 'Wöchentlich', 'Alle zwei Wochen', 'Monatlich', 'Saisonabhängig'] as const
export const customerTypes = ['Privatkunde', 'Unternehmen', 'Hausverwaltung', 'Sonstiges'] as const
export const propertyTypes = ['Haus mit Garten', 'Gewerbeimmobilie', 'Mehrfamilienhaus', 'Wohnanlage', 'Sonstiges'] as const
export const contactFields = {
  firstName: z.string().trim().min(2, 'Bitte geben Sie Ihren Vornamen an.').max(80),
  lastName: z.string().trim().min(2, 'Bitte geben Sie Ihren Nachnamen an.').max(80),
  email: z.email('Bitte geben Sie eine gültige E-Mail-Adresse an.').max(200),
  phone: z.string().trim().max(40).refine(value => value === '' || (value.length >= 6 && /^[+\d\s()/.-]+$/.test(value)), 'Bitte geben Sie eine gültige Telefonnummer an oder lassen Sie das Feld leer.').default(''),
}
export const quoteSchema = z.object({
  services: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1, 'Bitte wählen Sie mindestens eine Leistung.').max(12),
  customerType: z.enum(customerTypes, { error: 'Bitte wählen Sie einen Kundentyp.' }),
  area: z.string().max(10).refine(v => v === '' || (/^\d+(?:[.,]\d{1,2})?$/.test(v) && Number(v.replace(',', '.')) > 0 && Number(v.replace(',', '.')) <= 1000000), 'Bitte geben Sie eine gültige Fläche an.'),
  propertyType: z.enum(propertyTypes, { error: 'Bitte wählen Sie eine Objektart aus der Liste.' }),
  location: z.string().trim().min(5, 'Bitte nennen Sie die Adresse oder Postleitzahl.').max(250),
  description: z.string().trim().min(15, 'Bitte beschreiben Sie Ihr Anliegen mit mindestens 15 Zeichen.').max(5000),
  frequency: z.enum(frequencies, { error: 'Bitte wählen Sie den gewünschten Rhythmus.' }),
  flexible: z.boolean(),
  preferredDate: z.string().max(10),
  ...contactFields,
  company: z.string().trim().max(200),
  additional: z.string().trim().max(3000),
  privacy: z.literal(true, { error: 'Bitte bestätigen Sie, dass Sie den Datenschutzhinweis gelesen haben.' }),
  website: z.string().max(0, 'Die Anfrage konnte nicht verarbeitet werden.'),
  idempotencyKey: z.uuid(),
  turnstileToken: z.string().max(2048),
}).refine(d => d.flexible || (isRealDate(d.preferredDate) && d.preferredDate >= new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })), { message: 'Bitte wählen Sie einen zukünftigen Termin oder „Flexibel“.', path: ['preferredDate'] })
export const contactSchema = z.object({ ...contactFields, message: z.string().trim().min(15, 'Bitte beschreiben Sie Ihr Anliegen mit mindestens 15 Zeichen.').max(5000), privacy: z.literal(true, { error: 'Bitte bestätigen Sie den Datenschutzhinweis.' }), website: z.string().max(0), idempotencyKey: z.uuid(), turnstileToken: z.string().max(2048) })
export type QuoteData = Omit<z.input<typeof quoteSchema>, 'propertyType'> & { propertyType: z.input<typeof quoteSchema>['propertyType'] | '' }
export const quoteInitial: QuoteData = { services: [], customerType: 'Privatkunde', area: '', propertyType: '', location: '', description: '', frequency: 'Einmalig', flexible: true, preferredDate: '', firstName: '', lastName: '', email: '', phone: '', company: '', additional: '', privacy: true, website: '', idempotencyKey: '', turnstileToken: '' }
export const MAX_FILE_BYTES = 1024 * 1024
export const MAX_FILES = 3
export const MAX_BODY_BYTES = 4 * 1024 * 1024
export const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
