import { test, expect } from '@playwright/test'

test.skip(process.env.FORMS_ENABLED !== 'false', 'Run against a local server started with FORMS_ENABLED=false.')

test('contact-only pages offer direct contact without loading forms or upload controls', async ({ page, context }) => {
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: 'http://127.0.0.1:3000' }])
  const externalRequests: string[] = []
  await context.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
      externalRequests.push(url.href)
      await route.abort()
    } else await route.continue()
  })

  for (const path of ['/kontakt', '/angebot-anfragen']) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    const contact = page.locator('.form-card')
    await expect(contact.getByRole('link', { name: 'Jetzt anrufen' })).toHaveAttribute('href', /^tel:\+49/)
    await expect(contact.getByRole('link', { name: 'E-Mail schreiben' })).toHaveAttribute('href', /^mailto:[^@]+@[^@]+$/)
    await expect(contact.getByRole('link', { name: 'WhatsApp öffnen' })).toHaveAttribute('href', /^https:\/\/wa\.me\/49/)
    await expect(page.locator('form, input[type="file"], .quote-steps')).toHaveCount(0)
    await expect(page.locator('script[src*="challenges.cloudflare.com"]')).toHaveCount(0)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /telefonisch, per E-Mail oder über WhatsApp/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  }
  expect(externalRequests).toEqual([])
})

test('disabled forms reject direct submissions and private endpoints stay non-indexable', async ({ request }) => {
  for (const path of ['/api/contact', '/api/enquiries']) {
    const response = await request.post(path, { headers: { Origin: 'http://127.0.0.1:3000' }, data: {} })
    expect(response.status()).toBe(503)
    expect(response.headers()['x-robots-tag']).toContain('noindex')
    expect(await response.json()).toEqual({ error: expect.stringContaining('derzeit nicht verfügbar') })
  }
  const admin = await request.get('/admin/login')
  expect(admin.status()).toBe(200)
  expect(admin.headers()['x-robots-tag']).toContain('noindex')
  const files = await request.get('/api/customer-files')
  expect([401, 403]).toContain(files.status())
  expect(files.headers()['x-robots-tag']).toContain('noindex')
})
