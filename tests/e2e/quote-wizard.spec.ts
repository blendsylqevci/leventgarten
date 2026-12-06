import { test, expect, type Page } from '@playwright/test'
import { customerTypes, frequencies, propertyTypes } from '../../src/lib/validation'
import { randomUUID } from 'node:crypto'

const next = (page: Page) => page.getByRole('button', { name: 'Weiter', exact: true }).click()
const summary = (page: Page) => page.getByRole('button', { name: 'Zur Zusammenfassung', exact: true }).click()
const futureDate = () => new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: 'http://127.0.0.1:3000' }])
})

async function reachReview(page: Page, email: string, photo = false) {
  await page.goto('/angebot-anfragen?leistung=gartenpflege')
  await next(page); await next(page)
  await page.getByLabel('Objektart').selectOption('Haus mit Garten')
  await page.getByLabel('Adresse oder Postleitzahl').fill('22926')
  await page.getByLabel('Was dürfen wir für Sie tun?').fill('Lokaler automatisierter Test einer Gartenpflege-Anfrage.')
  await next(page); await next(page)
  if (photo) { await page.locator('input[type=file]').setInputFiles('public/images/garden-care.webp'); await expect(page.locator('.upload-preview')).toHaveCount(1) }
  await next(page); await next(page)
  await page.getByLabel('Vorname', { exact: false }).fill('Lokaler')
  await page.getByLabel('Nachname', { exact: false }).fill('Formulartest')
  await page.getByLabel('E-Mail', { exact: false }).fill(email)
  await next(page)
  await expect(page.getByRole('heading', { name: 'Alles auf einen Blick.' })).toBeVisible()
}

test('mobile wizard exposes eight accessible steps, every option, validation and photo controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/angebot-anfragen')
  await expect(page.locator('.quote-steps li')).toHaveCount(8)
  await expect(page.getByRole('button', { name: /Schritt 8:/ })).toBeDisabled()
  await expect(page.locator('.quote-confirmation-marker')).toHaveText('Bestätigung nach dem Absenden')
  for (const label of await page.locator('.quote-step-label').all()) await expect(label).toBeVisible()
  await next(page)
  await expect(page.locator('#quote-services-error')).toContainText('mindestens eine Leistung')
  await expect(page.locator('input[name=services]').first()).toBeFocused()
  await page.getByRole('checkbox', { name: 'Gartenpflege', exact: true }).check()
  await page.getByRole('checkbox', { name: 'Außenreinigung', exact: true }).check()
  await page.getByRole('checkbox', { name: 'Außenreinigung', exact: true }).uncheck()
  await next(page)
  for (const type of customerTypes) { await page.getByRole('radio', { name: type, exact: true }).check(); await expect(page.getByRole('radio', { name: type, exact: true })).toBeChecked() }
  await page.getByRole('radio', { name: 'Hausverwaltung', exact: true }).check()
  await next(page)
  await page.getByLabel('Ungefähre Fläche').fill('-5')
  await next(page)
  await expect(page.getByLabel('Ungefähre Fläche')).toBeFocused()
  await expect(page.locator('#quote-area-error')).toBeVisible()
  await page.getByLabel('Ungefähre Fläche').fill('125,5')
  await next(page)
  const select = page.getByRole('combobox', { name: 'Objektart' })
  await expect(select).toBeFocused()
  await expect(select).toHaveAttribute('aria-invalid', 'true')
  // Native macOS selects use type-ahead reliably; Home/ArrowDown can leave the disabled placeholder selected.
  await select.press('g')
  await expect(select).toHaveValue('Gewerbeimmobilie')
  await select.press('Tab')
  for (const property of propertyTypes) { await select.selectOption(property); await expect(select).toHaveValue(property) }
  await select.selectOption('Wohnanlage')
  await page.getByLabel('Adresse oder Postleitzahl').fill('22')
  await page.getByLabel('Was dürfen wir für Sie tun?').fill('Kurz')
  await next(page)
  await expect(page.getByLabel('Adresse oder Postleitzahl')).toBeFocused()
  await page.getByLabel('Adresse oder Postleitzahl').fill('22926')
  await page.getByLabel('Was dürfen wir für Sie tun?').fill('Lokaler Test: Pflege der gemeinsam genutzten Außenflächen.')
  await page.screenshot({ path: 'output/playwright/quote-mobile-dropdown.png', fullPage: true })
  await next(page)
  for (const frequency of frequencies) { await page.getByRole('radio', { name: frequency, exact: true }).check(); await expect(page.getByRole('radio', { name: frequency, exact: true })).toBeChecked() }
  await page.getByRole('radio', { name: 'Alle zwei Wochen', exact: true }).check()
  await next(page)
  const upload = page.locator('input[type=file]')
  await upload.setInputFiles({ name: 'not-a-photo.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') })
  await expect(page.locator('#quote-files-error')).toContainText('JPG')
  await upload.setInputFiles('public/images/garden-care.webp')
  await expect(page.locator('.upload-preview')).toHaveCount(1)
  await page.getByRole('button', { name: 'Foto 1 entfernen' }).click()
  await expect(page.locator('.upload-preview')).toHaveCount(0)
  await upload.setInputFiles(['public/images/garden-care.webp', 'public/images/garden-day.webp', 'public/images/property.webp'])
  await expect(page.locator('.upload-preview')).toHaveCount(3)
  await upload.setInputFiles('public/images/garden-care.webp')
  await expect(page.locator('#quote-files-error')).toContainText('drei Fotos')
  await page.getByRole('button', { name: 'Foto 3 entfernen' }).click()
  await page.getByRole('button', { name: 'Foto 2 entfernen' }).click()
  await next(page)
  await page.getByRole('radio', { name: 'Ich habe einen Wunschtermin' }).check()
  await next(page)
  await expect(page.getByLabel('Ihr Wunschtermin')).toBeFocused()
  await page.getByLabel('Ihr Wunschtermin').fill('2020-01-01')
  await next(page)
  await expect(page.locator('#quote-preferredDate-error')).toContainText('zukünftigen Termin')
  await page.getByLabel('Ihr Wunschtermin').fill(futureDate())
  await page.getByRole('radio', { name: 'Ich bin zeitlich flexibel' }).check()
  await expect(page.locator('input[type=date]')).toHaveCount(0)
  await page.getByRole('radio', { name: 'Ich habe einen Wunschtermin' }).check()
  await expect(page.getByLabel('Ihr Wunschtermin')).toHaveValue(futureDate())
  await next(page)
  await next(page)
  await expect(page.getByLabel('Vorname', { exact: false })).toBeFocused()
  await page.getByLabel('Vorname', { exact: false }).fill('Lokaler')
  await page.getByLabel('Nachname', { exact: false }).fill('Test')
  await page.getByLabel('E-Mail', { exact: false }).fill('invalid')
  await page.getByLabel('Telefonnummer', { exact: false }).fill('abc123')
  await next(page)
  await expect(page.getByLabel('E-Mail', { exact: false })).toBeFocused()
  await page.getByLabel('E-Mail', { exact: false }).fill('mobile-wizard@example.invalid')
  await page.getByLabel('Telefonnummer', { exact: false }).fill('')
  await next(page)
  await expect(page.locator('.step-kicker')).toHaveText('SCHRITT 08 VON 08')
  await expect(page.getByRole('button', { name: /Schritt 1:/ })).toBeEnabled()
  await expect(page.locator('.quote-review')).toContainText('125,5 m²')
  await page.getByRole('button', { name: 'Anfrage unverbindlich senden' }).click()
  await expect(page.locator('#quote-privacy-error')).toBeVisible()
  await expect(page.getByRole('checkbox', { name: /Ich habe die/ })).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('all review edit buttons return directly to summary and completed steps preserve valid data', async ({ page }) => {
  await reachReview(page, 'review-wizard@example.invalid')
  for (const label of ['Leistungen', 'Kundentyp', 'Ihr Objekt', 'Häufigkeit', 'Fotos', 'Wunschtermin', 'Kontakt']) {
    await page.getByRole('button', { name: `${label} ändern`, exact: true }).click()
    await expect(page.locator('.quote-editing-note')).toBeVisible()
    if (label === 'Ihr Objekt') {
      await page.getByLabel('Was dürfen wir für Sie tun?').fill('Kurz')
      await summary(page)
      await expect(page.getByLabel('Was dürfen wir für Sie tun?')).toBeFocused()
      await page.getByLabel('Was dürfen wir für Sie tun?').fill('Überarbeiteter lokaler Test zur Pflege der Rasenfläche.')
    }
    if (label === 'Häufigkeit') await page.getByRole('radio', { name: 'Monatlich', exact: true }).check()
    await summary(page)
    await expect(page.getByRole('heading', { name: 'Alles auf einen Blick.' })).toBeVisible()
  }
  await page.getByRole('button', { name: /Schritt 3: Ihr Objekt/ }).click()
  await expect(page.getByRole('combobox', { name: 'Objektart' })).toHaveValue('Haus mit Garten')
  await summary(page)
  await expect(page.locator('.quote-review')).toContainText('Monatlich')
  await page.getByRole('button', { name: 'Zurück', exact: true }).click()
  await expect(page.getByLabel('E-Mail', { exact: false })).toHaveValue('review-wizard@example.invalid')
  await next(page)
  await page.screenshot({ path: 'output/playwright/quote-desktop-review-v2.png', fullPage: true })
})

test('uncertain response retries the same stored request, prevents double clicks and keeps photos private', async ({ page, playwright, request, baseURL }) => {
  test.setTimeout(120000)
  if (baseURL !== 'http://127.0.0.1:3000' || process.env.LOCAL_PREVIEW !== 'true' || process.env.SITE_LIVE === 'true' || process.env.VERCEL || (process.env.RESEND_API_KEY && process.env.NOTIFICATION_EMAIL && process.env.EMAIL_FROM)) throw new Error('Persistence test requires the isolated local preview without outbound email.')
  const admin = await playwright.request.newContext({ baseURL })
  const email = `wizard-${randomUUID()}@example.invalid`
  let headers: Record<string, string> = {}
  let reference = ''
  const keys: string[] = []
  let releaseResponse: (() => void) | undefined
  const heldResponse = new Promise<void>(resolve => { releaseResponse = resolve })
  try {
    await page.addInitScript(() => { Object.defineProperty(Crypto.prototype, 'randomUUID', { value: undefined, configurable: true }) })
    await reachReview(page, email, true)
    await page.getByRole('checkbox', { name: /Ich habe die/ }).check()
    await page.route('**/api/enquiries', async route => {
      const encoded = route.request().postData() || ''
      const json = encoded.match(/name="data"\r\n\r\n([^\r\n]+)/)?.[1]
      if (!json) throw new Error('Expected the wizard JSON data in the multipart request.')
      keys.push(JSON.parse(json).idempotencyKey)
      const response = await route.fetch()
      expect(response.status()).toBe(201)
      reference = (await response.json()).reference
      if (keys.length === 1) { await heldResponse; await route.abort('failed') }
      else await route.fulfill({ response })
    })
    await page.getByRole('button', { name: 'Anfrage unverbindlich senden' }).evaluate(element => { const button = element as HTMLButtonElement; button.click(); button.click() })
    await expect.poll(() => keys.length).toBe(1)
    await expect(page.getByRole('button', { name: 'Bitte warten …' })).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Kontakt ändern' })).toBeDisabled()
    await expect(page.getByRole('button', { name: /Schritt 1:/ })).toBeDisabled()
    releaseResponse!()
    await expect(page.locator('.form-error')).toContainText('Speicherstatus ist noch unklar')
    await expect(page.getByRole('heading', { name: 'Vielen Dank für Ihre Anfrage!' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Kontakt ändern' })).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Anfrage erneut senden' })).toBeEnabled()
    await page.getByRole('button', { name: 'Anfrage erneut senden' }).click()
    await expect(page.getByRole('heading', { name: 'Vielen Dank für Ihre Anfrage!' })).toBeVisible()
    expect(keys).toHaveLength(2)
    expect(keys[0]).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/)
    expect(keys[1]).toBe(keys[0])
    await expect(page.locator('.success-panel strong')).toHaveText(reference)
    await expect(page.locator('.quote-confirmation-marker')).toHaveText('Anfrage bestätigt')
    const login = await admin.post('/api/users/login', { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })
    expect(login.ok()).toBe(true)
    headers = { Authorization: `JWT ${(await login.json()).token}` }
    const result = await admin.get(`/api/quote-requests?where[email][equals]=${encodeURIComponent(email)}`, { headers })
    const docs = (await result.json()).docs
    expect(docs).toHaveLength(1)
    expect(docs[0].phone).toBe('')
    expect(docs[0].files).toHaveLength(1)
    expect([401, 403]).toContain((await request.get(docs[0].files[0].url)).status())
    await expect(page.getByRole('link', { name: 'Zur Startseite', exact: true })).toHaveAttribute('href', '/')
  } finally {
    releaseResponse?.()
    // Lookup is restricted to this run's unpredictable test address, never a shared fixture email.
    if (!headers.Authorization) {
      const login = await admin.post('/api/users/login', { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })
      if (login.ok()) headers = { Authorization: `JWT ${(await login.json()).token}` }
    }
    if (headers.Authorization) {
      const result = await admin.get(`/api/quote-requests?where[email][equals]=${encodeURIComponent(email)}`, { headers })
      for (const doc of (await result.json()).docs || []) {
        expect((await admin.delete(`/api/quote-requests/${doc.id}`, { headers })).ok()).toBe(true)
        for (const photo of doc.files || []) expect((await admin.delete(`/api/customer-files/${typeof photo === 'object' ? photo.id : photo}`, { headers })).ok()).toBe(true)
      }
    }
    await admin.dispose()
  }
})
