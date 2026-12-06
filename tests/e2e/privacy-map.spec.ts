import { test, expect, type BrowserContext } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'

async function watchExternalRequests(context: BrowserContext) {
  const requests: string[] = []
  await context.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') {
      requests.push(url.href)
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html lang="de"><title>Lokaler Kartentest</title><body>Karteninhalt für den Einwilligungstest.</body></html>' })
    } else await route.continue()
  })
  return requests
}

const mapFrame = 'iframe[title*="Levent Garten"]'

test('optional maps make no external requests before consent or after rejection; rejection persists', async ({ page, context }) => {
  const external = await watchExternalRequests(context)
  await page.goto('/kontakt')
  const banner = page.getByRole('complementary', { name: 'Cookie-Auswahl' })
  await expect(banner).toBeVisible()
  await expect(page.getByRole('button', { name: 'Google Maps laden' })).toBeVisible()
  await expect(page.locator(mapFrame)).toHaveCount(0)
  expect(external).toEqual([])
  const reject = banner.getByRole('button', { name: 'Nur notwendige' })
  const accept = banner.getByRole('button', { name: 'Alle erlauben' })
  expect(await reject.evaluate(el => getComputedStyle(el).backgroundColor)).toBe(await accept.evaluate(el => getComputedStyle(el).backgroundColor))
  await reject.click()
  await expect(banner).toHaveCount(0)
  const cookie = (await context.cookies()).find(item => item.name === 'levent_privacy')!
  expect(cookie.sameSite).toBe('Lax')
  expect(cookie.path).toBe('/')
  expect(cookie.expires - Date.now() / 1000).toBeGreaterThan(179 * 86400)
  expect(cookie.expires - Date.now() / 1000).toBeLessThanOrEqual(180 * 86400)
  expect(JSON.parse(decodeURIComponent(cookie.value)).maps).toBe(false)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Google Maps laden' })).toBeVisible()
  await expect(banner).toHaveCount(0)
  await expect(page.locator(mapFrame)).toHaveCount(0)
  expect(external).toEqual([])
})

test('explicit map consent loads the exact business; withdrawal removes the map and persists', async ({ page, context }) => {
  const external = await watchExternalRequests(context)
  await page.goto('/kontakt')
  await page.getByRole('complementary', { name: 'Cookie-Auswahl' }).getByRole('button', { name: 'Nur notwendige' }).click()
  await page.getByRole('button', { name: 'Google Maps laden' }).click()
  await expect(page.locator(mapFrame)).toHaveCount(1)
  await expect.poll(() => external.length).toBeGreaterThan(0)
  await expect(page.locator(mapFrame)).toHaveAttribute('src', /16977452464117378195/)
  const cookie = (await context.cookies()).find(item => item.name === 'levent_privacy')!
  expect(JSON.parse(decodeURIComponent(cookie.value)).maps).toBe(true)
  await page.reload()
  await expect(page.locator(mapFrame)).toHaveCount(1)
  await page.getByRole('button', { name: 'Cookie-Einstellungen', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: /Sie bestimmen/ })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('checkbox', { name: 'Google Maps', exact: true })).toBeChecked()
  await dialog.getByRole('checkbox', { name: 'Google Maps', exact: true }).uncheck()
  await dialog.getByRole('button', { name: 'Auswahl speichern' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.locator(mapFrame)).toHaveCount(0)
  const countAfterWithdrawal = external.length
  await page.reload()
  await expect(page.getByRole('button', { name: 'Google Maps laden' })).toBeVisible()
  await expect(page.locator(mapFrame)).toHaveCount(0)
  expect(external.length).toBe(countAfterWithdrawal)
})

test('invalid, outdated and expired choices never enable maps; preferences work by keyboard', async ({ page, context }) => {
  const external = await watchExternalRequests(context)
  const invalidValues = [
    'not-json',
    JSON.stringify({ version: 1, maps: true, updatedAt: Date.now() - 10000, expiresAt: Date.now() - 1 }),
    JSON.stringify({ version: 999, maps: true, updatedAt: Date.now(), expiresAt: Date.now() + 100000 }),
    JSON.stringify({ version: 1, maps: 'true', updatedAt: Date.now(), expiresAt: Date.now() + 100000 }),
  ]
  for (const value of invalidValues) {
    await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(value), url: 'http://127.0.0.1:3000', sameSite: 'Lax' }])
    await page.goto('/kontakt')
    await expect(page.getByRole('complementary', { name: 'Cookie-Auswahl' })).toBeVisible()
    await expect(page.locator(mapFrame)).toHaveCount(0)
  }
  expect(external).toEqual([])
  const preferences = page.getByRole('button', { name: 'Einstellungen', exact: true })
  await preferences.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: /Sie bestimmen/ })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('checkbox', { name: 'Google Maps', exact: true })).not.toBeChecked()
  expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Tab')
  expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(preferences).toBeFocused()
  expect(external).toEqual([])
})

test('withdrawing map consent also removes maps from another open tab', async ({ page, context }) => {
  await watchExternalRequests(context)
  await page.goto('/kontakt')
  await page.getByRole('complementary', { name: 'Cookie-Auswahl' }).getByRole('button', { name: 'Alle erlauben' }).click()
  await expect(page.locator(mapFrame)).toHaveCount(1)
  const other = await context.newPage()
  await other.goto('/kontakt')
  await expect(other.locator(mapFrame)).toHaveCount(1)
  await page.getByRole('button', { name: 'Cookie-Einstellungen', exact: true }).click()
  await page.getByRole('dialog', { name: /Sie bestimmen/ }).getByRole('button', { name: 'Nur notwendige' }).click()
  await expect(page.locator(mapFrame)).toHaveCount(0)
  await expect(other.locator(mapFrame)).toHaveCount(0)
  await other.close()
})

for (const width of [390, 1112]) {
  test(`privacy banner and preferences are accessible at ${width}px`, async ({ page, context }) => {
    const external = await watchExternalRequests(context)
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/kontakt')
    const banner = page.getByRole('complementary', { name: 'Cookie-Auswahl' })
    await expect(banner).toBeVisible()
    await expect(banner.getByRole('button', { name: 'Nur notwendige', exact: true })).toBeVisible()
    await expect(banner.getByRole('button', { name: 'Alle erlauben', exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'page has no horizontal overflow').toBe(true)
    expect(await banner.evaluate(el => el.scrollWidth <= el.clientWidth), 'banner has no horizontal overflow').toBe(true)
    const duplicateIDs = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id)
      return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))]
    })
    expect(duplicateIDs).toEqual([])
    const bannerAudit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(bannerAudit.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([])
    await mkdir('output/playwright', { recursive: true })
    await page.screenshot({ path: `output/playwright/privacy-banner-${width}.png` })

    const preferences = banner.getByRole('button', { name: 'Einstellungen', exact: true })
    await preferences.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: /Sie bestimmen/ })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('checkbox', { name: 'Google Maps', exact: true })).not.toBeChecked()
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth), 'dialog has no horizontal overflow').toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const closeButton = dialog.getByRole('button', { name: 'Datenschutzeinstellungen schließen' })
    await closeButton.focus()
    await page.keyboard.press('Shift+Tab')
    await expect(dialog.getByRole('link', { name: 'Impressum', exact: true })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(closeButton).toBeFocused()
    const focusableCount = await dialog.locator('button, input, a[href]').count()
    for (let index = 0; index < focusableCount + 2; index++) {
      await page.keyboard.press('Tab')
      expect(await dialog.evaluate(el => el.contains(document.activeElement)), `focus remains in modal at Tab ${index + 1}`).toBe(true)
    }
    const dialogAudit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(dialogAudit.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([])
    await page.screenshot({ path: `output/playwright/privacy-preferences-${width}.png` })
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(preferences).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Datenschutzeinstellungen schließen' }).click()
    await expect(dialog).toBeHidden()
    expect(external).toEqual([])
  })
}

test('location maps fit the home and service-area columns at tablet width', async ({ page, context }) => {
  const external = await watchExternalRequests(context)
  await page.setViewportSize({ width: 768, height: 1024 })
  for (const [path, artifact] of [['/', 'home'], ['/einsatzgebiete', 'areas']]) {
    await page.goto(path)
    const reject = page.getByRole('complementary', { name: 'Cookie-Auswahl' }).getByRole('button', { name: 'Nur notwendige' })
    if (await reject.isVisible()) await reject.click()
    const map = page.getByRole('region', { name: /Unser Standort.*in Ahrensburg/ })
    await expect(map).toBeVisible()
    await expect(page.locator('#location-map-title')).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} has no horizontal overflow at 768px`).toBe(true)
    expect(await map.evaluate(el => el.scrollWidth <= el.clientWidth), `${path} map fits its column`).toBe(true)
    await expect(map.getByRole('button', { name: 'Google Maps laden' })).toBeVisible()
    await mkdir('output/playwright', { recursive: true })
    await map.screenshot({ path: `output/playwright/location-map-${artifact}-768.png` })
  }
  expect(external).toEqual([])
})
