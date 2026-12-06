import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'
import { serviceSeeds } from '../../src/lib/catalog'

test.beforeEach(async ({ context }) => {
  // Unrelated flows use the same explicit rejection a visitor can choose.
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: 'http://127.0.0.1:3000' }])
})

test('each service explains the work, maintenance and preparation with a labelled comparison', async ({ page }) => {
  const uniqueHeadings = new Set<string>()
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  for (const service of serviceSeeds) {
    await page.goto(`/leistungen/${service.slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(service.title)
    const guide = page.locator('.service-guide')
    const copy = (await guide.innerText()).trim()
    expect(copy.split(/\s+/u).length, `${service.title} has substantial guidance`).toBeGreaterThan(400)
    uniqueHeadings.add((await guide.locator('#guide-importance-title').innerText()).trim())
    await expect(guide.locator('.guide-benefits article')).toHaveCount(4)
    await expect(guide.locator('.guide-steps li')).toHaveCount(4)
    await expect(guide.locator('.guide-care article')).toHaveCount(3)
    await expect(guide.locator('.guide-checklist li')).toHaveCount(4)
    await expect(page.locator('#fragen details')).toHaveCount(6)
    await expect(page.locator('.concept-disclosure')).toContainText('keine ausgeführten Kundenprojekte')
    expect(await page.locator('.concept-card').count(), service.title).toBeGreaterThanOrEqual(1)
    await expect(page.getByRole('slider').first()).toHaveAccessibleName(/Vorher-Nachher-Vergleich: KI-Konzept/)
    await guide.getByRole('link', { name: 'Ihre Vorbereitung' }).click()
    await expect(page).toHaveURL(/#vorbereitung$/)
    await expect(page.locator('#guide-preparation-title')).toBeInViewport()
  }
  expect(uniqueHeadings.size, 'each category has its own explanation').toBe(8)
  expect(pageErrors).toEqual([])
})

test('company history uses the supplied founder and seven-person team; audience guidance is specific', async ({ page }) => {
  await page.goto('/ueber-uns')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eine Idee. Ein Anfang. Ein Team.')
  await expect(page.locator('.company-growth-number strong').first()).toHaveText('Levent Abduallahu')
  await expect(page.locator('.company-growth-number > span')).toHaveText(['1', '7'])
  await expect(page.locator('.company-story-lead')).toContainText('Team mit sieben Menschen')
  await expect(page.locator('.company-chapter')).toHaveCount(3)
  await expect(page.locator('.company-values-grid article')).toHaveCount(4)
  await expect(page.locator('.company-story-photo img')).toHaveAttribute('alt', /^Konzeptbild:/)

  const headings = new Set<string>()
  for (const slug of ['privatkunden', 'gewerbekunden', 'hausverwaltungen', 'wohnanlagen']) {
    await page.goto(`/${slug}`)
    const importance = page.locator('.audience-importance-section')
    headings.add(await importance.getByRole('heading', { level: 2 }).innerText())
    const audienceCopy = (await page.locator('.audience-importance-section, .audience-process, .audience-checklist, .audience-faq').allInnerTexts()).join(' ')
    expect(audienceCopy.split(/\s+/u).length, slug).toBeGreaterThan(400)
    await expect(page.locator('.audience-focus-grid article')).toHaveCount(3)
    await expect(page.locator('.audience-process li')).toHaveCount(3)
    await expect(page.locator('.audience-checklist li')).toHaveCount(5)
    await expect(page.locator('.audience-faq details')).toHaveCount(4)
    await page.locator('.audience-faq summary').first().click()
    await expect(page.locator('.audience-faq details').first()).toHaveAttribute('open', '')
    await expect(page.locator('.audience-faq details p').first()).toBeVisible()
  }
  expect(headings.size).toBe(4)
})

test('concept comparisons respond to keyboard and pointer without entering the real portfolio', async ({ page }) => {
  await page.goto('/vorher-nachher')
  await expect(page.locator('.concept-card')).toHaveCount(5)
  await expect(page.locator('.concept-tag')).toHaveText(Array(5).fill('KI-generierte Illustration · kein Kundenprojekt'))
  const first = page.locator('.comparison').first()
  const slider = first.getByRole('slider')
  await expect(slider).toHaveValue('50')
  await slider.focus()
  await page.keyboard.press('Home')
  await expect(slider).toHaveValue('0')
  await expect(slider).toHaveAttribute('aria-valuetext', '0 Prozent Vorher-Bild')
  await expect(first.locator('.comparison-before')).toHaveCSS('clip-path', 'inset(0px 100% 0px 0px)')
  await page.keyboard.press('End')
  await expect(slider).toHaveValue('100')
  await expect(slider).toHaveAttribute('aria-valuetext', '100 Prozent Vorher-Bild')
  await expect(first.locator('.comparison-before')).toHaveCSS('clip-path', 'inset(0px 0% 0px 0px)')
  await page.keyboard.press('ArrowLeft')
  await expect(slider).toHaveValue('99')
  await slider.scrollIntoViewIfNeeded()
  const bounds = await slider.boundingBox()
  expect(bounds).not.toBeNull()
  await slider.click({ position: { x: bounds!.width * .25, y: bounds!.height / 2 } })
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(40)
  expect(Number(await slider.inputValue())).toBeGreaterThan(10)

  await page.goto('/referenzen')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unsere Arbeiten.')
  await expect(page.locator('.portfolio-draft-notice')).toContainText('Lokale Vorschau · noch nicht veröffentlicht.')
  await expect(page.locator('.portfolio-card')).toHaveCount(5)
  await expect(page.locator('.concept-card, .comparison')).toHaveCount(0)
  await expect(page.locator('video')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Zu den Vorher-Nachher-Beispielen' })).toHaveAttribute('href', '/vorher-nachher')
})

for (const path of ['/ueber-uns', '/leistungen/aussenreinigung', '/referenzen', '/vorher-nachher']) {
  test(`expanded page accessibility: ${path}`, async ({ page }) => {
    await page.goto(path)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(results.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) }))).toEqual([])
  })
}

async function prepareScreenshot(page: Page) {
  // Full-page captures must include images which were initially lazy-loaded.
  await page.evaluate(() => { for (const image of document.images) image.loading = 'eager' })
  await page.evaluate(async () => { await Promise.all(Array.from(document.images).map(image => image.decode().catch(() => undefined))) })
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
}

test('expanded pages fit mobile and desktop; capture the new editorial layouts', async ({ page }) => {
  test.setTimeout(120000)
  await mkdir('output/playwright', { recursive: true })
  const paths = ['/leistungen/aussenreinigung', '/ueber-uns', '/vorher-nachher', '/referenzen', '/privatkunden', '/gewerbekunden', '/hausverwaltungen', '/wohnanlagen']
  const names: Record<string, string> = { '/leistungen/aussenreinigung': 'expanded-service', '/ueber-uns': 'expanded-about', '/vorher-nachher': 'expanded-comparisons' }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    for (const path of paths) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} at ${width}px`).toBe(true)
      if (path === '/leistungen/aussenreinigung') {
        const photograph = await page.locator('.about-grid > .service-detail-photo').boundingBox()
        expect(photograph, 'the service photograph has a rendered box').not.toBeNull()
        expect(photograph!.width, `the service photograph fills its column at ${width}px`).toBeGreaterThan(300)
        expect(photograph!.height).toBeGreaterThan(300)
      }
      if (names[path]) {
        await prepareScreenshot(page)
        const brokenImages = await page.evaluate(() => Array.from(document.images).filter(image => !image.complete || image.naturalWidth === 0).map(image => image.getAttribute('alt')))
        expect(brokenImages, `${path} has complete images`).toEqual([])
        await page.screenshot({ path: `output/playwright/${names[path]}-${width === 390 ? 'mobile' : 'desktop'}.png`, fullPage: true })
      }
    }
  }
})
