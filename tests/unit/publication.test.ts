import { describe, expect, it } from 'vitest'
import { enforcePublication, adminOnly, requestStaff, publishedOrEditor } from '../../src/cms/access'
type HookArgs = Parameters<typeof enforcePublication>[0]
const check = (data: Record<string, unknown>, collection = 'services', role = 'admin', originalDoc?: Record<string, unknown>) => enforcePublication({ data, originalDoc, collection: { slug: collection }, req: { user: { role } } } as HookArgs)
describe('publication boundaries', () => {
  it('keeps unconfirmed services in draft', () => { expect(() => check({ _status: 'published', verified: true })).toThrow(/Leistung/); expect(() => check({ _status: 'draft' })).not.toThrow() })
  it('requires explicit verification', () => { expect(() => check({ _status: 'published', capabilityConfirmed: true })).toThrow(/Richtigkeit/) })
  it('prevents editors publishing', () => { expect(() => check({ _status: 'published', verified: true, capabilityConfirmed: true }, 'services', 'editor')).toThrow(/Administrator/) })
  it('requires every specialist prerequisite', () => { const s = { _status: 'published', verified: true, capabilityConfirmed: true, subservices: [{ confirmed: true, specialized: true }] }; expect(() => check(s)).toThrow(/Baumarbeiten/); expect(() => check({ ...s, qualificationsConfirmed: true, equipmentConfirmed: true, legalConditionsConfirmed: true })).not.toThrow() })
  it('does not allow revoking approval on published content', () => { expect(() => check({ verified: false }, 'services', 'admin', { _status: 'published', verified: true, capabilityConfirmed: true })).toThrow() })
  it('requires owner and professional legal review', () => { expect(() => check({ _status: 'published', verified: true, ownerReviewed: true }, 'legal-pages')).toThrow(/Rechtstexte/) })
  it('requires original project image evidence', () => { expect(() => check({ _status: 'published', verified: true }, 'projects')).toThrow(/Originalfotos/) })
  it('separates editorial and enquiry roles', () => { const request = (role?: string) => ({ req: { user: role ? { role } : null } }) as Parameters<typeof adminOnly>[0]; expect(adminOnly(request('editor'))).toBe(false); expect(requestStaff(request('editor'))).toBe(false); expect(requestStaff(request('staff'))).toBe(true); expect(publishedOrEditor(request())).toEqual({ _status: { equals: 'published' }, verified: { equals: true } }) })
})
