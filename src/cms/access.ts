import type { Access, CollectionBeforeChangeHook } from 'payload'

export const adminOnly: Access = ({ req }) => req.user?.role === 'admin'
export const contentEditor: Access = ({ req }) => ['admin', 'editor'].includes(req.user?.role ?? '')
export const requestStaff: Access = ({ req }) => ['admin', 'staff'].includes(req.user?.role ?? '')
export const publishedOrEditor: Access = ({ req }) => contentEditor({ req }) ? true : { _status: { equals: 'published' }, verified: { equals: true } }
export const enforcePublication: CollectionBeforeChangeHook = ({ data, originalDoc, req, collection }) => {
  const doc = { ...originalDoc, ...data }
  if (doc._status !== 'published') return data
  if (req.user && req.user.role !== 'admin') throw new Error('Nur Administratoren können Inhalte veröffentlichen.')
  if (!doc.verified) throw new Error('Bitte bestätigen Sie die sachliche Richtigkeit vor der Veröffentlichung.')
  if (collection.slug === 'services') {
    if (!doc.capabilityConfirmed) throw new Error('Die angebotene Leistung muss vom Unternehmen bestätigt sein.')
    const specialized = doc.subservices?.some((item: { confirmed?: boolean; specialized?: boolean }) => item.confirmed && item.specialized)
    if (specialized && !(doc.qualificationsConfirmed && doc.equipmentConfirmed && doc.legalConditionsConfirmed)) throw new Error('Spezialisierte Baumarbeiten benötigen bestätigte Qualifikation, Ausrüstung und rechtliche Prüfung.')
  }
  if (collection.slug === 'legal-pages' && !(doc.ownerReviewed && doc.professionalReviewed)) throw new Error('Rechtstexte benötigen die Prüfung durch Inhaber und Rechtsberatung.')
  if (['projects', 'comparisons'].includes(collection.slug) && !doc.imageRightsConfirmed) throw new Error('Bitte bestätigen Sie die Herkunft und Nutzungsrechte der Originalfotos.')
  return data
}
