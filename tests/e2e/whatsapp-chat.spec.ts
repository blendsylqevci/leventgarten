import { test, expect, type BrowserContext, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'

const widgetSelector = '[data-whatsapp-widget]'
const previewURL = 'http://127.0.0.1:3000'

/** Intercept every nonlocal request, including a popup's first navigation. No message leaves the test. */
async function watchRequests(context: BrowserContext) {
  const external: string[] = []
  const writes: string[] = []
  await context.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) writes.push(`${request.method()} ${url.href}`)
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
      external.push(url.href)
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html lang="de"><title>Lokaler WhatsApp-Linktest</title><link rel="icon" href="data:,"><body>Abgefangener Link. Keine Nachricht wurde versendet.</body></html>' })
    } else await route.continue()
  })
  return { external, writes }
}

async function chooseNecessary(context: BrowserContext) {
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: previewURL }])
}

async function storedState(page: Page) {
  return page.evaluate(() => ({
    cookies: document.cookie,
    local: Object.entries(localStorage).sort(([a], [b]) => a.localeCompare(b)),
    session: Object.entries(sessionStorage).sort(([a], [b]) => a.localeCompare(b)),
  }))
}

for (const choice of ['Nur notwendige', 'Alle erlauben']) {
  test(`local welcome appears after ${choice}, without a WhatsApp connection`, async ({ page, context }) => {
    const requests = await watchRequests(context)
    await page.goto('/referenzen')
    const banner = page.getByRole('complementary', { name: 'Cookie-Auswahl' })
    await expect(banner).toBeVisible()
    await expect(page.locator(widgetSelector)).toHaveCount(0)
    expect(requests.external).toEqual([])
    expect(requests.writes).toEqual([])

    await banner.getByRole('button', { name: choice, exact: true }).click()
    const widget = page.locator(widgetSelector)
    await expect(widget).toBeVisible()
    await expect(widget).toContainText('Willkommen bei Levent Garten!')
    await expect(widget).toContainText('Wie können wir Ihnen helfen?')
    await expect(widget.getByRole('button', { name: 'WhatsApp-Chat öffnen', exact: true })).toBeVisible()
    await expect(page.getByRole('dialog', { name: 'WhatsApp-Kontakt', exact: true })).toHaveCount(0)
    expect(requests.external).toEqual([])
    expect(requests.writes).toEqual([])
    expect((await context.cookies()).map(cookie => cookie.name)).toEqual(['levent_privacy'])

    await widget.getByRole('button', { name: 'Begrüßung ausblenden', exact: true }).click()
    await expect(widget.getByRole('button', { name: 'Begrüßung ausblenden', exact: true })).toHaveCount(0)
    await expect(widget.getByRole('button', { name: 'WhatsApp-Chat öffnen', exact: true })).toBeVisible()
  })
}

test('typing stays local; only an explicit click opens the correct prefilled WhatsApp conversation', async ({ page, context }) => {
  await chooseNecessary(context)
  const requests = await watchRequests(context)
  await page.goto('/referenzen')
  const before = await storedState(page)
  await page.getByRole('button', { name: 'WhatsApp-Chat öffnen', exact: true }).click()
  const panel = page.getByRole('dialog', { name: 'WhatsApp-Kontakt', exact: true })
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('button', { name: 'In WhatsApp weiter', exact: true })).toBeDisabled()
  const message = 'Guten Tag! Ich möchte eine Außenreinigung & Heckenpflege anfragen.\nKönnen Sie uns nächste Woche besuchen?'
  await panel.getByLabel('Ihre Nachricht', { exact: true }).fill('   ')
  await expect(panel.getByRole('button', { name: 'In WhatsApp weiter', exact: true })).toBeDisabled()
  await panel.getByLabel('Ihre Nachricht', { exact: true }).fill(message)
  await expect(panel.getByLabel('Ihre Nachricht', { exact: true })).toHaveAttribute('maxlength', '1500')
  await expect(panel).toContainText('Dort senden Sie sie ab.')
  const continueLink = panel.getByRole('link', { name: 'In WhatsApp weiter', exact: true })
  const destination = new URL((await continueLink.getAttribute('href'))!)
  expect(destination.origin).toBe('https://wa.me')
  expect(destination.pathname).toBe('/4917636153157')
  expect(destination.searchParams.get('text')).toBe(message)
  await expect(continueLink).toHaveAttribute('target', '_blank')
  await expect(continueLink).toHaveAttribute('rel', /noopener/)
  expect(await storedState(page)).toEqual(before)
  expect(requests.external).toEqual([])
  expect(requests.writes).toEqual([])

  const popupPromise = page.waitForEvent('popup')
  await continueLink.click()
  const popup = await popupPromise
  await popup.waitForLoadState('domcontentloaded')
  await expect(popup).toHaveTitle('Lokaler WhatsApp-Linktest')
  expect(new URL(popup.url()).searchParams.get('text')).toBe(message)
  expect(requests.external).toEqual([destination.href])
  expect(requests.writes).toEqual([])
  await popup.close()
  await expect(panel.getByLabel('Ihre Nachricht', { exact: true })).toHaveValue(message)
  await expect(panel).not.toContainText(/Nachricht (?:wurde )?gesendet|Erfolgreich gesendet|Zugestellt/)
  expect(await storedState(page)).toEqual(before)
})

test('closing preserves the in-memory draft, Escape restores focus and reload clears the text', async ({ page, context }) => {
  await chooseNecessary(context)
  const requests = await watchRequests(context)
  await page.goto('/referenzen')
  const initialStorage = await storedState(page)
  const launcher = page.locator(widgetSelector).getByRole('button', { name: 'WhatsApp-Chat öffnen', exact: true })
  await launcher.click()
  const panel = page.getByRole('dialog', { name: 'WhatsApp-Kontakt', exact: true })
  const draft = 'Bitte beraten Sie mich zur Pflege meiner Terrasse.'
  await panel.getByLabel('Ihre Nachricht', { exact: true }).fill(draft)
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(launcher).toBeFocused()
  await launcher.click()
  await expect(panel.getByLabel('Ihre Nachricht', { exact: true })).toHaveValue(draft)
  await panel.getByRole('button', { name: 'WhatsApp-Chat schließen', exact: true }).click()
  await expect(launcher).toBeFocused()
  await launcher.click()
  await expect(panel.getByLabel('Ihre Nachricht', { exact: true })).toHaveValue(draft)
  expect(await storedState(page)).toEqual(initialStorage)
  await page.reload()
  await launcher.click()
  await expect(panel.getByLabel('Ihre Nachricht', { exact: true })).toHaveValue('')
  expect(requests.external).toEqual([])
  expect(requests.writes).toEqual([])
})

for (const width of [320, 390, 1112]) {
  test(`WhatsApp panel is accessible and fits ${width}px`, async ({ page, context }) => {
    await chooseNecessary(context)
    const requests = await watchRequests(context)
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    await page.goto('/leistungen/aussenreinigung')
    await page.getByRole('button', { name: 'WhatsApp-Chat öffnen', exact: true }).click()
    const panel = page.getByRole('dialog', { name: 'WhatsApp-Kontakt', exact: true })
    await expect(panel).toBeVisible()
    await panel.getByLabel('Ihre Nachricht', { exact: true }).fill('Ich möchte meine Terrasse reinigen lassen.')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const bounds = await panel.boundingBox()
    expect(bounds).not.toBeNull()
    expect(bounds!.x).toBeGreaterThanOrEqual(0)
    const siteHeaderBottom = await page.locator('.site-header').evaluate(element => element.getBoundingClientRect().bottom)
    expect(bounds!.y).toBeGreaterThanOrEqual(siteHeaderBottom)
    const closeBounds = await panel.getByRole('button', { name: 'WhatsApp-Chat schließen', exact: true }).boundingBox()
    expect(closeBounds).not.toBeNull()
    expect(closeBounds!.y).toBeGreaterThanOrEqual(bounds!.y)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(width === 320 ? 568 : 844)
    expect(await panel.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
    const audit = await new AxeBuilder({ page }).include(widgetSelector).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(audit.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) }))).toEqual([])
    await mkdir('output/playwright', { recursive: true })
    await page.screenshot({ path: `output/playwright/whatsapp-chat-${width}.png` })
    expect(requests.external).toEqual([])
    expect(requests.writes).toEqual([])
  })
}
