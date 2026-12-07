import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: 'http://127.0.0.1:3000' }])
})

test('readable navigation fits the reviewed viewport; WhatsApp links target the confirmed number', async ({ page }) => {
  for (const width of [1112, 1280, 1440]) {
    await page.setViewportSize({ width, height: 910 }); await page.goto('/kontakt')
    const nav = page.getByRole('navigation', { name: 'Hauptnavigation', exact: true })
    const mobile = width <= 1200
    if (mobile) {
      await expect(nav).toBeHidden()
      await page.getByRole('button', { name: 'Menü öffnen' }).click()
    } else {
      await expect(nav).toBeVisible()
      const navBox = (await nav.boundingBox())!, cta = (await page.locator('.header-cta').boundingBox())!
      expect(navBox.x + navBox.width).toBeLessThan(cta.x)
    }
    const activeNav = mobile ? page.getByRole('navigation', { name: 'Mobile Hauptnavigation', exact: true }) : nav
    const metrics = await activeNav.getByRole('link', { name: 'Kontakt', exact: true }).evaluate(el => ({ size: parseFloat(getComputedStyle(el).fontSize), weight: Number(getComputedStyle(el).fontWeight) }))
    expect(metrics.size).toBeGreaterThanOrEqual(14); expect(metrics.size).toBeLessThanOrEqual(16); expect(metrics.weight).toBeGreaterThanOrEqual(600)
    if (mobile) await page.getByRole('button', { name: 'Menü schließen' }).click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  const whatsapp = page.locator('.contact-info a[href="https://wa.me/4917636153157"]')
  await expect(whatsapp).toContainText('+49 176 36153157')
  await expect(page.getByRole('link', { name: 'Lieber anrufen' })).toHaveAttribute('href', 'tel:+4917636153157')
  await expect(page.locator('.footer-phone')).toHaveAttribute('href', 'https://wa.me/4917636153157')
  await page.setViewportSize({ width: 1112, height: 910 }); await page.screenshot({ path: 'output/playwright/contact-navigation-1112.png' })
})

test('legal drafts disclose active features, retain missing facts and work on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/impressum', '/datenschutz']) {
    await page.goto(path)
    await expect(page.getByText('Entwurf – noch nicht zur Veröffentlichung freigegeben')).toBeVisible()
    await expect(page.locator('.legal-content-main')).toContainText('Noch zu bestätigen')
    await expect(page.locator('.legal-content-main')).toContainText('Noch zu ergänzen')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(audit.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([])
  }
  await expect(page.locator('.legal-content-main')).toContainText('Google Maps: optionale Standortkarte')
  await expect(page.locator('.legal-content-main')).toContainText('WhatsApp')
  await page.locator('.legal-cookie-control').getByRole('button').click()
  await expect(page.getByRole('dialog', { name: /Sie bestimmen/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.screenshot({ path: 'output/playwright/privacy-mobile.png', fullPage: true })
})

test('contact never confirms a response without a persisted reference, and retries with retained data', async ({ page, request }) => {
  await page.goto('/kontakt')
  await page.getByLabel('Vorname', { exact: false }).fill('Lokaler')
  await page.getByLabel('Nachname', { exact: false }).fill('Kontakttest')
  await page.getByLabel('E-Mail', { exact: false }).fill('contact-retry@example.invalid')
  await page.getByLabel('Ihre Nachricht').fill('Lokaler Funktionstest ohne optionale Telefonnummer.')
  await page.getByRole('checkbox', { name: /Ich habe/ }).check()
  await page.route('**/api/contact', route => route.fulfill({ status: 201, contentType: 'application/json', body: '{}' }))
  await page.getByRole('button', { name: 'Nachricht senden' }).click()
  await expect(page.locator('.form-error[role="alert"]')).toContainText('nicht übermittelt')
  await expect(page.getByRole('heading', { name: 'Vielen Dank für Ihre Nachricht!' })).toHaveCount(0)
  await expect(page.getByLabel('E-Mail', { exact: false })).toHaveValue('contact-retry@example.invalid')
  await expect(page.getByLabel('E-Mail', { exact: false })).toBeDisabled()
  await page.unroute('**/api/contact')
  await page.getByRole('button', { name: 'Nachricht senden' }).click()
  await expect(page.getByRole('heading', { name: 'Vielen Dank für Ihre Nachricht!' })).toBeVisible()
  const reference = await page.locator('.success-panel strong').textContent()
  const login = await request.post('/api/users/login', { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })
  expect(login.ok()).toBe(true)
  const auth = { Authorization: `JWT ${(await login.json()).token}` }
  const saved = await (await request.get(`/api/contact-messages?where[reference][equals]=${reference}`, { headers: auth })).json()
  expect(saved.docs).toHaveLength(1); expect(saved.docs[0].email).toBe('contact-retry@example.invalid'); expect(saved.docs[0].phone).toBe('')
  await request.delete(`/api/contact-messages/${saved.docs[0].id}`, { headers: auth })
})

test('legal information is editable later in the CMS without fabricated facts or approvals', async ({ page }) => {
  await page.goto('/admin/login')
  await page.getByLabel(/E-Mail/).fill(process.env.ADMIN_EMAIL!)
  await page.getByLabel(/Passwort/).fill(process.env.ADMIN_PASSWORD!)
  await page.getByRole('button', { name: /Anmelden|Einloggen/ }).click()
  await expect(page.getByText('Unternehmen & Website', { exact: true }).first()).toBeVisible()
  await page.goto('/admin/globals/company')
  await expect(page.getByLabel('Vollständiger rechtlicher Name', { exact: true })).toHaveValue('')
  await page.getByRole('heading', { name: 'Impressum & Datenschutz – Angaben ergänzen', exact: true }).scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'Anbieter & Impressum', exact: true }).click()
  await expect(page.getByLabel('Rechtsform', { exact: true })).toHaveValue('')
  await expect(page.getByLabel('Inhaber / vertretungsberechtigte Person', { exact: true })).toHaveValue('')
  await page.getByRole('button', { name: 'Dienstleister', exact: true }).click()
  await expect(page.getByLabel('Vollständiger Name des Dienstleisters', { exact: true })).toHaveCount(4)
  await page.getByRole('button', { name: 'Speicherung & externe Dienste', exact: true }).click()
  await expect(page.getByLabel('Löschfrist der Serverprotokolle', { exact: true })).toHaveValue('')
  await page.getByRole('button', { name: 'Prüfstand', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: 'Rechtsform, Vertretung und weitere Anbieterpflichten vollständig geprüft', exact: true })).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Veröffentlichung der Website vom Inhaber freigegeben', exact: true })).not.toBeChecked()
})
