import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const origin = process.env.REELS_TEST_ORIGIN || 'http://127.0.0.1:3000'
test.use({ baseURL: origin })

test.beforeEach(async ({ context }) => {
  await context.route('**/*', async route => {
    const request = route.request()
    if (new URL(request.url()).origin !== new URL(origin).origin || !['GET', 'HEAD'].includes(request.method())) await route.abort()
    else await route.continue()
  })
})

async function homepage(page: Page) {
  expect((await page.goto('/'))?.status()).toBe(200)
  await page.getByRole('button', { name: 'Nur notwendige', exact: true }).click()
  await page.getByRole('button', { name: 'Begrüßung ausblenden', exact: true }).click()
  await expect(page.locator('.project-reels .reel-card')).toHaveCount(4)
}

test('portrait reels load posters only and remain usable across desktop, tablet and mobile', async ({ page }, testInfo) => {
  const videoRequests: string[] = []
  const failedImages: { url: string; error: string }[] = []
  page.on('response', response => {
    if (response.request().resourceType() === 'image' && response.status() >= 400) failedImages.push({ url: response.url(), error: `HTTP ${response.status()}` })
  })
  page.on('requestfailed', request => {
    if (request.resourceType() === 'image') failedImages.push({ url: request.url(), error: request.failure()?.errorText || 'Request failed' })
  })
  const posterState = () => rail.locator('img').evaluateAll(images => images.map(element => {
    const image = element as HTMLImageElement
    const bounds = image.closest('.reels-rail')!.getBoundingClientRect()
    const box = image.getBoundingClientRect()
    return { visible: box.right > bounds.left + 1 && box.left < bounds.right - 1, complete: image.complete, width: image.naturalWidth, src: image.currentSrc || image.src }
  }))
  page.on('request', request => {
    if (request.resourceType() === 'media' || /\.mp4(?:\?|$)|\/api\/project-videos\/file\//.test(request.url())) videoRequests.push(request.url())
  })
  await homepage(page)
  const section = page.locator('.project-reels')
  const rail = page.locator('.reels-rail')
  for (const width of [1440, 1112, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 })
    await section.scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `viewport ${width}`).toBe(true)
    await expect(page.locator('.reel-frame img').first()).toHaveCSS('object-fit', 'contain')
    try {
      await expect.poll(async () => {
        const visible = (await posterState()).filter(image => image.visible)
        return visible.length > 0 && visible.every(image => image.complete && image.width > 0)
      }, { timeout: 30000, message: `Visible reel posters decode at ${width}px` }).toBe(true)
    } finally {
      await testInfo.attach(`poster-image-responses-${width}`, { body: JSON.stringify({ failedImages, posters: await posterState().catch(() => []) }, null, 2), contentType: 'application/json' })
    }
    if (width === 1440 || width === 900) {
      const expected = width === 1440 ? 3 : 2
      await expect.poll(() => rail.evaluate(element => {
        const bounds = element.getBoundingClientRect()
        return Array.from(element.children).filter(child => {
          const card = child.getBoundingClientRect()
          return card.left >= bounds.left - 2 && card.right <= bounds.right + 2
        }).length
      })).toBe(expected)
    }
    if (width === 1440 || width === 390) await section.screenshot({ path: testInfo.outputPath(`reels-${width}.png`) })
  }
  await expect(page.locator('video')).toHaveCount(0)
  expect(videoRequests).toEqual([])
  const counter = page.locator('.reels-counter')
  const before = await counter.textContent()
  await page.getByRole('button', { name: 'Weitere Videos', exact: true }).click()
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeGreaterThan(10)
  await expect(counter).not.toHaveText(before!)
  await expect(page.getByRole('button', { name: 'Vorherige Videos', exact: true })).toBeEnabled()
  const accessibility = await new AxeBuilder({ page }).include('.project-reels').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(accessibility.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) }))).toEqual([])
})

test('a selected reel plays in one native dialog and Escape unloads it and restores focus', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await homepage(page)
  const trigger = page.locator('.reel-trigger').first()
  await trigger.click()
  const dialog = page.locator('.reel-dialog')
  const player = dialog.locator('video')
  await expect(dialog).toBeVisible()
  await expect(page.locator('video')).toHaveCount(1)
  await expect(player).toHaveAttribute('controls', '')
  await expect(player).toHaveAttribute('playsinline', '')
  await expect(player).toHaveCSS('object-fit', 'contain')
  await expect.poll(() => player.evaluate(element => (element as HTMLVideoElement).currentTime), { timeout: 30000 }).toBeGreaterThan(.2)
  const dimensions = await player.evaluate(element => {
    const video = element as HTMLVideoElement
    return { width: video.videoWidth, height: video.videoHeight, muted: video.muted, error: video.error?.message }
  })
  expect(dimensions.width).toBeGreaterThan(0)
  expect(dimensions.height).toBeGreaterThan(dimensions.width)
  expect(dimensions.muted).toBe(true)
  expect(dimensions.error).toBeUndefined()
  await expect(dialog.getByRole('button', { name: 'Video schließen' })).toBeFocused()
  await page.keyboard.press('Tab')
  expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true)
  await dialog.locator('summary').click()
  await expect(dialog.locator('.reel-transcript p').first()).toBeVisible()
  await dialog.screenshot({ path: testInfo.outputPath('reel-dialog-mobile.png') })
  const handle = await player.elementHandle()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.locator('video')).toHaveCount(0)
  await expect(trigger).toBeFocused()
  expect(await handle!.evaluate(element => ({ paused: (element as HTMLVideoElement).paused, sources: Array.from(element.querySelectorAll('source')).map(source => source.getAttribute('src')) }))).toEqual({ paused: true, sources: [null] })
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden')
})

test('the video gallery exposes five approved projects and portrait detail playback keeps its native shape', async ({ page, request }, testInfo) => {
  test.setTimeout(90000)
  await homepage(page)
  await page.locator('.reel-trigger').first().click()
  const projectHref = await page.locator('.reel-dialog').getByRole('link', { name: 'Zum Projekt', exact: true }).getAttribute('href')
  await page.keyboard.press('Escape')
  await page.locator('.reels-all').click()
  await expect(page).toHaveURL(/\/referenzen\?format=videos$/)
  const published = page.locator('.portfolio-card').filter({ hasNot: page.locator('.portfolio-draft-tag') })
  await expect(published).toHaveCount(5)
  const paths = await published.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')!))
  expect(new Set(paths).size).toBe(5)
  expect(paths).toContain(projectHref)
  for (const path of paths) expect((await request.get(path)).status(), path).toBe(200)
  await page.setViewportSize({ width: 390, height: 844 })
  expect((await page.goto(projectHref!))?.status()).toBe(200)
  const portrait = page.locator('.project-video-portrait').first()
  const player = portrait.locator('video')
  await portrait.scrollIntoViewIfNeeded()
  await expect(player).toBeVisible()
  await expect(player).toHaveCSS('object-fit', 'contain')
  await expect(player).not.toHaveAttribute('autoplay', '')
  const shape = await player.evaluate(element => ({ width: Number(element.getAttribute('width')), height: Number(element.getAttribute('height')), ratio: getComputedStyle(element).aspectRatio }))
  expect(shape.width).toBeGreaterThan(0)
  expect(shape.height).toBeGreaterThan(shape.width)
  expect(shape.ratio).toBe(`${shape.width} / ${shape.height}`)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await portrait.screenshot({ path: testInfo.outputPath('portrait-project-video.png') })
})
