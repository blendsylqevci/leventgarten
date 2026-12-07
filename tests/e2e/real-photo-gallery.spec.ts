import { test, expect, type Page } from '@playwright/test'

const testOrigin = new URL(process.env.PHOTO_TEST_ORIGIN || 'http://127.0.0.1:3000').origin
const screenshotDirectory = `output/playwright/${process.env.PHOTO_TEST_ORIGIN ? 'real-photos-production' : 'real-photos'}`
test.use({ baseURL: testOrigin, serviceWorkers: 'block' })

async function prepareCapture(page: Page) {
  const greeting = page.getByRole('button', { name: 'Begrüßung ausblenden' })
  if (await greeting.isVisible()) await greeting.click()
  await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur() })
}

test.beforeEach(async ({ context }) => {
  await context.route('**/*', route => {
    const request = route.request()
    return new URL(request.url()).origin === testOrigin && ['GET', 'HEAD'].includes(request.method()) ? route.continue() : route.abort()
  })
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: testOrigin }])
})

test('homepage shows the three selected original photographs and all eight services', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.home-photo-grid article')).toHaveCount(3)
  await expect(page.locator('.home-project-photos').getByRole('link', { name: 'Alle 10 Projektfotos ansehen' })).toHaveAttribute('href', '/galerie')
  const originalImages = page.locator('.home-photo-grid img, .about-visual.real-project-visual>img, .quality-image.real-project-visual>img')
  await expect(originalImages).toHaveCount(5)
  for (const image of await originalImages.all()) {
    await image.scrollIntoViewIfNeeded()
    await image.evaluate(element => (element as HTMLImageElement).decode())
    expect(await image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(image).toHaveCSS('object-fit', 'contain')
    await expect(image).not.toHaveAttribute('alt', /Konzeptbild/i)
  }
  await expect(page.locator('.about-visual .real-photo-note')).toHaveText('Originalaufnahme · Levent Garten')
  await expect(page.locator('.quality-image .real-photo-note')).toHaveText('Originalaufnahme · Levent Garten')
  await expect(page.locator('#leistungen .service-tile')).toHaveCount(8)
  await expect(page.locator('#leistungen .service-tile[href="/leistungen/aussenreinigung"] .service-image-note')).toHaveText('Originalaufnahme · Levent Garten')
  await expect(page.locator('#leistungen .service-tile[href="/leistungen/gartenpflege"] .service-image-note')).toHaveText('Videostandbild · Levent Garten')
  await expect(page.locator('.hero .photo-note')).toContainText('Konzeptbild')
  await prepareCapture(page)
  await page.locator('.home-project-photos').screenshot({ path: `${screenshotDirectory}/home-photos-desktop.png`, style: '.site-header { visibility: hidden; }' })
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (width === 390) {
      await prepareCapture(page)
      await page.locator('.home-project-photos').screenshot({ path: `${screenshotDirectory}/home-photos-mobile.png`, style: '.site-header { visibility: hidden; }' })
    }
  }
})

test('all ten approved photos appear without cropping and project filters work', async ({ page }) => {
  await page.goto('/galerie')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unsere Arbeit.Foto für Foto.')
  await expect(page.locator('.photo-gallery-card')).toHaveCount(10)
  for (const image of await page.locator('.photo-gallery-grid img').all()) {
    await image.scrollIntoViewIfNeeded()
    await image.evaluate(element => (element as HTMLImageElement).decode())
    expect(await image.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    await expect(image).toHaveCSS('object-fit', 'contain')
  }
  const filters = page.getByRole('group', { name: 'Fotos nach Projekt filtern' })
  await filters.getByRole('button').nth(1).click()
  await expect(page.locator('.photo-gallery-card')).toHaveCount(2)
  await filters.getByRole('button', { name: 'Alle Fotos', exact: true }).click()
  await expect(page.locator('.photo-gallery-card')).toHaveCount(10)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await prepareCapture(page)
  await page.screenshot({ path: `${screenshotDirectory}/gallery-desktop.png`, fullPage: true })
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (width === 390) {
      await prepareCapture(page)
      await page.screenshot({ path: `${screenshotDirectory}/gallery-mobile.png`, fullPage: true })
    }
  }
})

test('photo dialog supports keyboard navigation, Escape and focus restoration', async ({ page }) => {
  await page.goto('/galerie')
  const trigger = page.locator('.photo-gallery-trigger').first()
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Foto schließen' })).toBeFocused()
  await expect(dialog.locator('img')).toHaveCSS('object-fit', 'contain')
  await dialog.locator('img').evaluate(element => (element as HTMLImageElement).decode())
  await dialog.screenshot({ path: `${screenshotDirectory}/dialog.png` })
  const firstAlt = await dialog.locator('img').getAttribute('alt')
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('.photo-gallery-controls>span')).toHaveText('2 / 10')
  expect(await dialog.locator('img').getAttribute('alt')).not.toBe(firstAlt)
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.locator('.photo-gallery-controls>span')).toHaveText('1 / 10')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await dialog.getByRole('button', { name: 'Nächstes Foto' }).click()
  await expect(dialog.locator('.photo-gallery-controls>span')).toHaveText('2 / 10')
  await dialog.getByRole('button', { name: 'Foto schließen' }).click()
  await expect(trigger).toBeFocused()
})

test('real service photos and video stills retain accurate disclosures', async ({ page }) => {
  await page.goto('/leistungen/aussenreinigung')
  await expect(page.locator('.page-hero .photo-note')).toHaveText('Originalaufnahme · Levent Garten')
  await expect(page.locator('.page-hero>img')).not.toHaveAttribute('alt', /Konzeptbild/i)
  await page.goto('/leistungen/gartenpflege')
  await expect(page.locator('.page-hero .photo-note')).toHaveText('Videostandbild · Levent Garten')
  await page.goto('/leistungen/gartengestaltung')
  await expect(page.locator('.page-hero .photo-note')).toContainText('Konzeptbild')
  await page.goto('/referenzen')
  await page.getByRole('link', { name: 'Fotogalerie ansehen' }).click()
  await expect(page).toHaveURL(/\/galerie$/)
})
