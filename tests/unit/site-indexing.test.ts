import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const cms = vi.hoisted(() => ({
  findGlobal: vi.fn(),
}))
vi.mock('payload', () => ({ getPayload: vi.fn(async () => cms) }))
vi.mock('@payload-config', () => ({ default: {} }))

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  vi.stubEnv('SITE_URL', 'https://www.leventgarten.de')
  vi.stubEnv('SITE_LIVE', 'true')
  vi.stubEnv('LOCAL_PREVIEW', 'false')
  vi.stubEnv('VERCEL', undefined)
  cms.findGlobal.mockResolvedValue({ launchApproved: true, legalApproved: false })
})
afterEach(() => vi.unstubAllEnvs())

describe('site indexing after an authorized contact-only launch', () => {
  it('allows the launched site to be indexed while legal review remains pending', async () => {
    const { canIndex } = await import('../../src/lib/content')
    expect(await canIndex()).toBe(true)
    expect(cms.findGlobal).toHaveBeenCalledWith({ slug: 'company', depth: 1, draft: false })
  })

  it.each([false, undefined])('requires launch approval even when legal review is complete (%s)', async launchApproved => {
    cms.findGlobal.mockResolvedValue({ launchApproved, legalApproved: true })
    const { canIndex } = await import('../../src/lib/content')
    expect(await canIndex()).toBe(false)
  })

  it.each([undefined, '', 'false', 'TRUE'])('requires explicit search indexing activation (%s)', async siteLive => {
    vi.stubEnv('SITE_LIVE', siteLive)
    const { canIndex } = await import('../../src/lib/content')
    expect(await canIndex()).toBe(false)
  })

  it('keeps local draft previews out of search even when the site is approved', async () => {
    vi.stubEnv('SITE_URL', 'http://127.0.0.1:3000')
    vi.stubEnv('LOCAL_PREVIEW', 'true')
    const { canIndex } = await import('../../src/lib/content')
    expect(await canIndex()).toBe(false)
    expect(cms.findGlobal).toHaveBeenCalledWith({ slug: 'company', depth: 1, draft: true })
  })
})
