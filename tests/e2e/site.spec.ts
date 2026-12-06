import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'
import { serviceSeeds } from '../../src/lib/catalog'

test.beforeEach(async ({ context }) => {
  // Unrelated flows use the same explicit rejection a visitor can choose.
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: 'http://127.0.0.1:3000' }])
})

test('homepage, navigation, draft boundaries and accessibility', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message))
  await page.goto('/'); await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Ihr Garten.*Unsere Leidenschaft.*Ihr Wohlfühlort/s)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await page.getByRole('button', { name: 'Leistungen', exact: true }).click()
  await expect(page.locator('#services-menu')).toBeVisible(); await expect(page.locator('#services-menu .mega-links a')).toHaveCount(8)
  await page.keyboard.press('Escape'); await expect(page.locator('#services-menu')).toBeHidden()
  await page.locator('summary').filter({ hasText: 'Was kostet eine professionelle Gartenpflege?' }).click()
  await expect(page.getByText(/Der Aufwand hängt von Fläche/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Das sagen unsere Kunden.' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Veränderungen, die man sieht.' })).toHaveCount(0)
  const accessibility = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(accessibility.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([])
  expect(errors).toEqual([])
  await mkdir('output/playwright', { recursive: true }); await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await page.screenshot({ path: 'output/playwright/home-desktop-full.png', fullPage: true }); await page.screenshot({ path: 'output/playwright/home-desktop.png' })
})
test('all requested pages and service links resolve; nonexistent records return 404', async ({ page, request }) => {
  const paths = ['/leistungen', ...serviceSeeds.map(s => `/leistungen/${s.slug}`), '/privatkunden', '/gewerbekunden', '/hausverwaltungen', '/wohnanlagen', '/referenzen', '/vorher-nachher', '/ueber-uns', '/einsatzgebiete', '/ratgeber', '/kontakt', '/angebot-anfragen', '/impressum', '/datenschutz']
  for (const path of paths) { const response = await request.get(path); expect(response.status(), path).toBe(200) }
  for (const path of ['/referenzen/nicht-vorhanden', '/einsatzgebiete/berlin', '/ratgeber/nicht-vorhanden', '/leistungen/nicht-bestaetigt']) expect((await request.get(path)).status(), path).toBe(404)
  await page.goto('/leistungen/gartenpflege'); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gartenpflege'); await page.getByRole('link', { name: 'Individuelles Angebot anfragen' }).click(); await expect(page.getByRole('checkbox', { name: 'Gartenpflege', exact: true })).toBeChecked()
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('<loc>'); expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /')
})
test('mobile navigation, intentional layouts and no horizontal overflow', async ({ page }) => {
  for (const width of [320, 390, 768, 1920, 3840]) {
    await page.setViewportSize({ width, height: 900 }); await page.goto('/'); await page.waitForLoadState('networkidle'); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `viewport ${width}`).toBe(true)
  }
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/'); await page.getByRole('button', { name: 'Menü öffnen' }).click(); await expect(page.getByRole('dialog')).toBeVisible()
  await page.locator('.mobile-panel summary').click(); await page.locator('.mobile-panel').getByRole('link', { name: 'Gartengestaltung', exact: true }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gartengestaltung'); await expect(page.getByRole('dialog')).toBeHidden()
  await page.goto('/'); await page.screenshot({ path: 'output/playwright/home-mobile-full.png', fullPage: true }); await page.screenshot({ path: 'output/playwright/home-mobile.png' })
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze(); expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([])
})
test('eight-stage quote persists, validates, uploads a private image and returns from review edits', async ({ page, request }) => {
  await page.goto('/angebot-anfragen'); await page.getByRole('button', { name: 'Weiter', exact: true }).click(); await expect(page.locator('.field-error')).toContainText('mindestens eine Leistung')
  await page.getByRole('checkbox', { name: 'Gartenpflege', exact: true }).check(); await page.getByRole('button', { name: 'Weiter', exact: true }).click(); await page.getByRole('button', { name: 'Weiter', exact: true }).click()
  await page.getByLabel('Objektart').selectOption('Haus mit Garten'); await page.getByLabel('Adresse oder Postleitzahl').fill('22926'); await page.getByLabel('Was dürfen wir für Sie tun?').fill('Lokaler automatisierter Test: Pflege einer kleinen Rasenfläche.'); await page.getByRole('button', { name: 'Weiter', exact: true }).click()
  await page.getByRole('radio', { name: 'Monatlich', exact: true }).check(); await page.getByRole('button', { name: 'Weiter', exact: true }).click()
  await page.locator('input[type=file]').setInputFiles('public/images/garden-care.webp'); await expect(page.locator('.upload-preview')).toHaveCount(1); await page.getByRole('button', { name: 'Weiter', exact: true }).click(); await page.getByRole('button', { name: 'Weiter', exact: true }).click()
  await page.getByLabel('Vorname', { exact: false }).fill('Lokaler'); await page.getByLabel('Nachname', { exact: false }).fill('Funktionstest'); await page.getByLabel('E-Mail', { exact: false }).fill('e2e@example.invalid'); await page.getByLabel('Telefonnummer', { exact: false }).fill('+49 000 000000'); await page.getByRole('button', { name: 'Weiter', exact: true }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Alles auf einen Blick.' })).toBeVisible(); await page.getByRole('button', { name: 'Häufigkeit ändern' }).click(); await expect(page.getByRole('radio', { name: 'Monatlich', exact: true })).toBeChecked(); await page.getByRole('button', { name: 'Zur Zusammenfassung', exact: true }).click(); await expect(page.getByRole('heading', { name: 'Alles auf einen Blick.' })).toBeVisible()
  await page.getByRole('checkbox', { name: /Ich habe die/ }).check(); await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await page.screenshot({ path: 'output/playwright/quote-review.png', fullPage: true }); await page.getByRole('button', { name: 'Anfrage unverbindlich senden' }).click(); await expect(page.getByRole('heading', { name: 'Vielen Dank für Ihre Anfrage!' })).toBeVisible({ timeout: 30000 })
  const ref = (await page.locator('.success-panel strong').textContent())!
  const login = await request.post('/api/users/login', { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } }); expect(login.ok()).toBe(true)
  const token = (await login.json()).token; const auth = { Authorization: `JWT ${token}` }
  const response = await request.get(`/api/quote-requests?where[reference][equals]=${ref}`, { headers: auth }); const doc = (await response.json()).docs[0]; expect(doc.email).toBe('e2e@example.invalid'); expect(doc.status).toBe('new'); expect(doc.files).toHaveLength(1)
  const privateURL = doc.files[0].url; const anonymous = await page.request.get(privateURL, { headers: { Authorization: '' } }); expect([401, 403]).toContain(anonymous.status())
  await request.delete(`/api/quote-requests/${doc.id}`, { headers: auth }); await request.delete(`/api/customer-files/${doc.files[0].id}`, { headers: auth })
})
test('contact submission and protected CMS', async ({ page, request, browser }) => {
  await page.goto('/kontakt'); await page.getByLabel('Vorname', { exact: false }).fill('Lokaler'); await page.getByLabel('Nachname', { exact: false }).fill('Kontakttest'); await page.getByLabel('E-Mail', { exact: false }).fill('contact-e2e@example.invalid'); await page.getByLabel('Telefonnummer', { exact: false }).fill('+49 000 000000'); await page.getByLabel('Ihre Nachricht').fill('Lokaler automatisierter Test des Kontaktformulars.'); await page.getByRole('checkbox', { name: /Ich habe/ }).check(); await page.getByRole('button', { name: 'Nachricht senden' }).click(); await expect(page.getByRole('heading', { name: 'Vielen Dank für Ihre Nachricht!' })).toBeVisible()
  const anon = await browser.newContext(); const result = await anon.request.get('http://127.0.0.1:3000/api/quote-requests'); expect([401, 403]).toContain(result.status()); await anon.close()
  await page.goto('/admin'); await expect(page.getByRole('button', { name: /Anmelden|Einloggen/ })).toBeVisible(); await page.getByLabel(/E-Mail/).fill(process.env.ADMIN_EMAIL!); await page.getByLabel(/Passwort/).fill(process.env.ADMIN_PASSWORD!); await page.getByRole('button', { name: /Anmelden|Einloggen/ }).click(); await expect(page.getByText('Leistungen', { exact: true }).first()).toBeVisible({ timeout: 30000 }); await page.screenshot({ path: 'output/playwright/cms-dashboard.png', fullPage: true })
  const login = await request.post('/api/users/login', { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } }); const auth = { Authorization: `JWT ${(await login.json()).token}` }
  const services = await (await request.get('/api/services?limit=100', { headers: auth })).json(); expect(services.docs).toHaveLength(8); expect(services.docs.every((s: { _status: string }) => s._status === 'draft')).toBe(true)
  const deniedPublish = await request.patch(`/api/services/${services.docs[0].id}`, { headers: auth, data: { _status: 'published' } }); expect(deniedPublish.ok()).toBe(false)
  const contacts = await (await request.get('/api/contact-messages?where[email][equals]=contact-e2e%40example.invalid', { headers: auth })).json(); for (const c of contacts.docs) await request.delete(`/api/contact-messages/${c.id}`, { headers: auth })
})
test('server rejects forged, malformed and oversized requests', async ({ request }) => {
  const noOrigin = await request.post('/api/contact', { data: {} }); expect(noOrigin.status()).toBe(403)
  const invalid = await request.post('/api/contact', { headers: { Origin: 'http://127.0.0.1:3000' }, data: { email: 'x' } }); expect(invalid.status()).toBe(400)
  const large = await request.post('/api/contact', { headers: { Origin: 'http://127.0.0.1:3000', 'Content-Type': 'application/json' }, data: 'x'.repeat(25000) }); expect(large.status()).toBe(413)
  const publicServices = await request.get('/api/services'); expect((await publicServices.json()).docs).toEqual([])
})
