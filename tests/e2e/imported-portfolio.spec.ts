import { test, expect } from '@playwright/test'

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: 'http://127.0.0.1:3000' }])
})

test('supplied photos and video follow their service and media filters', async ({ page }) => {
  await page.goto('/referenzen')
  await expect(page.locator('.portfolio-card')).toHaveCount(5)
  await expect(page.locator('.portfolio-card .portfolio-draft-tag')).toHaveCount(5)
  const categories = page.getByRole('navigation', { name: 'Arbeiten nach Leistung filtern' })
  const formats = page.getByRole('navigation', { name: 'Arbeiten nach Medienart filtern' })
  await categories.getByRole('link', { name: 'Außenreinigung', exact: true }).click()
  await expect(page.locator('.portfolio-card')).toHaveCount(4)
  await expect(page.locator('.portfolio-card-categories')).toHaveText(Array(4).fill('Außenreinigung'))
  await formats.getByRole('link', { name: 'Mit Video', exact: true }).click()
  await expect(page.locator('.portfolio-card')).toHaveCount(0)
  await expect(page.locator('.portfolio-filter-empty')).toBeVisible()
  await categories.getByRole('link', { name: 'Baum & Hecke', exact: true }).click()
  await expect(page.locator('.portfolio-card')).toHaveCount(1)
  await expect(page.locator('.portfolio-media-tag')).toHaveText('Video')
  await formats.getByRole('link', { name: 'Mit Fotos', exact: true }).click()
  await expect(page.locator('.portfolio-card')).toHaveCount(0)
  await categories.getByRole('link', { name: 'Alle Arbeiten', exact: true }).click()
  await expect(page.locator('.portfolio-card')).toHaveCount(4)

  for (const [service, count] of [['aussenreinigung', 4], ['baum-und-heckenpflege', 1]] as const) {
    await page.goto(`/leistungen/${service}`)
    await expect(page.locator('.service-projects .portfolio-card')).toHaveCount(count)
    await expect(page.locator('.service-projects .text-link')).toHaveAttribute('href', `/referenzen?kategorie=${service}`)
  }
  await page.goto('/leistungen/gartenpflege')
  await expect(page.locator('.service-projects')).toHaveCount(0)
})

test('all ten photos decode without cropping and confirmed pairs keep their order', async ({ page }) => {
  test.setTimeout(90000)
  let photoCount = 0
  for (const [slug, count] of [['aussenreinigung-steinstreifen', 2], ['aussenreinigung-pflasterweg', 2], ['aussenreinigung-terrasse', 3], ['aussenreinigung-fassade', 3]] as const) {
    await page.goto(`/referenzen/${slug}`)
    const photos = page.locator('.project-photo-grid img')
    await expect(photos).toHaveCount(count)
    for (const photo of await photos.all()) {
      await photo.scrollIntoViewIfNeeded()
      await photo.evaluate(element => (element as HTMLImageElement).decode())
      expect(await photo.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      await expect(photo).toHaveCSS('object-fit', 'contain')
      photoCount++
    }
    if (slug === 'aussenreinigung-steinstreifen' || slug === 'aussenreinigung-pflasterweg') {
      const before = slug === 'aussenreinigung-steinstreifen' ? '0540' : '0564'
      const after = slug === 'aussenreinigung-steinstreifen' ? '0539' : '0590'
      await expect(page.locator('.comparison-before img')).toHaveAttribute('src', new RegExp(before))
      await expect(page.locator('.comparison > img')).toHaveAttribute('src', new RegExp(after))
    } else await expect(page.locator('.comparison')).toHaveCount(0)
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  expect(photoCount).toBe(10)
})

test('local video loads on demand, plays and seeks while CMS draft APIs stay private', async ({ page, request }) => {
  const mediaRequests: string[] = []
  page.on('request', req => { if (req.url().includes('/api/local-project-preview/video')) mediaRequests.push(req.url()) })
  await page.goto('/referenzen/gartenrundgang-baum-hecke')
  const video = page.locator('video')
  await expect(video).toHaveAttribute('preload', 'none')
  await expect(video).not.toHaveAttribute('autoplay', '')
  await video.scrollIntoViewIfNeeded()
  expect(mediaRequests).toEqual([])
  await video.evaluate(element => { const player = element as HTMLVideoElement; player.muted = true; return player.play() })
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(.2)
  expect(await video.evaluate(element => ({ width: (element as HTMLVideoElement).videoWidth, height: (element as HTMLVideoElement).videoHeight, error: (element as HTMLVideoElement).error }))).toEqual({ width: 1280, height: 720, error: null })
  await video.evaluate(element => new Promise<void>(resolve => { const player = element as HTMLVideoElement; player.addEventListener('seeked', () => resolve(), { once: true }); player.currentTime = 35 }))
  await video.evaluate(element => (element as HTMLVideoElement).pause())
  const range = await request.get('/api/local-project-preview/video', { headers: { range: 'bytes=0-99' } })
  expect(range.status()).toBe(206)
  expect((await range.body()).length).toBe(100)
  expect((await request.get('/api/local-project-preview/video?file=anything')).status()).toBe(404)
  for (const [collection, slug] of [['projects', 'gartenrundgang-baum-hecke'], ['project-videos', 'gartenrundgang-baum-hecke-video'], ['comparisons', 'aussenreinigung-steinstreifen-vergleich']]) {
    const response = await request.get(`/api/${collection}?where[slug][equals]=${slug}`)
    expect(response.ok()).toBe(true)
    expect((await response.json()).docs).toEqual([])
  }
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
