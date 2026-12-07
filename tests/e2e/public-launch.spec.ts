import { test, expect } from '@playwright/test'

const origin = process.env.PUBLIC_LAUNCH_TEST_ORIGIN
test.skip(!origin, 'Requires a contact-only server with launchApproved=true, SITE_LIVE=true and LOCAL_PREVIEW=false.')
test.use({ baseURL: origin || 'http://127.0.0.1:3001' })

test('authorized website displays the real homepage and direct contact on desktop and mobile', async ({ page, context }, testInfo) => {
  const externalRequests: string[] = []
  await context.route('**/*', async route => {
    if (new URL(route.request().url()).origin !== origin) {
      externalRequests.push(route.request().url())
      await route.abort()
    } else await route.continue()
  })
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport)
    expect((await page.goto('/'))?.status()).toBe(200)
    await expect(page.locator('.hero h1')).toBeVisible()
    await expect(page.locator('header')).toBeVisible()
    await expect(page.locator('body')).not.toContainText('Unsere Website wird derzeit vorbereitet.')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /^index, follow/)
    await expect(page.locator('.hero-note')).toContainText('Konzeptbild')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.screenshot({ path: testInfo.outputPath(`homepage-${viewport.width}.png`), fullPage: true })
  }
  for (const path of ['/kontakt', '/angebot-anfragen']) {
    expect((await page.goto(path))?.status()).toBe(200)
    const contact = page.locator('.form-card')
    await expect(contact.getByRole('link', { name: 'Jetzt anrufen' })).toHaveAttribute('href', 'tel:+4917636153157')
    await expect(contact.getByRole('link', { name: 'E-Mail schreiben' })).toHaveAttribute('href', 'mailto:info@leventgarten.de')
    await expect(contact.getByRole('link', { name: 'WhatsApp öffnen' })).toHaveAttribute('href', /^https:\/\/wa\.me\/4917636153157/)
    await expect(page.locator('form, input[type="file"]')).toHaveCount(0)
  }
  expect(externalRequests).toEqual([])
})

test('pending legal content and private routes remain excluded from search', async ({ page, request }) => {
  for (const path of ['/impressum', '/datenschutz']) {
    expect((await page.goto(path))?.status()).toBe(200)
    await expect(page.getByRole('heading', { name: 'Diese Informationen werden derzeit ergänzt.' })).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  }
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).toContain('<url>')
  expect(sitemap).toContain('/kontakt</loc>')
  expect(sitemap).not.toMatch(/\/(impressum|datenschutz|admin|api)(<|\/)/)
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Allow: /')
  expect(robots).toContain('Disallow: /admin')
  const admin = await request.get('/admin/login')
  expect(admin.headers()['x-robots-tag']).toContain('noindex')
  for (const path of ['/api/contact-messages', '/api/customer-files']) {
    const response = await request.get(path)
    expect([401, 403]).toContain(response.status())
    expect(response.headers()['x-robots-tag']).toContain('noindex')
  }
})

test('all eight published categories appear in cards, menus, footer, service pages and sitemap', async ({ page, context, request }, testInfo) => {
  test.setTimeout(120_000)
  const categories = [
    { slug: 'gartenpflege', title: 'Gartenpflege', shortTitle: 'Gartenpflege' },
    { slug: 'gartengestaltung', title: 'Gartengestaltung', shortTitle: 'Gartengestaltung' },
    { slug: 'aussenreinigung', title: 'Außenreinigung', shortTitle: 'Außenreinigung' },
    { slug: 'baum-und-heckenpflege', title: 'Baum- und Heckenpflege', shortTitle: 'Baum & Hecke' },
    { slug: 'garten-und-landschaftsbau', title: 'Garten- und Landschaftsbau', shortTitle: 'Garten & Landschaftsbau' },
    { slug: 'gebaeudereinigung', title: 'Gebäudereinigung', shortTitle: 'Gebäudereinigung' },
    { slug: 'winterdienst', title: 'Winterdienst', shortTitle: 'Winterdienst' },
    { slug: 'objektpflege', title: 'Objektpflege & Hausmeisterservice', shortTitle: 'Objektpflege' },
  ]
  const allowedOrigin = new URL(origin!).origin
  await context.route('**/*', async route => {
    const incoming = route.request()
    if (new URL(incoming.url()).origin !== allowedOrigin || !['GET', 'HEAD'].includes(incoming.method())) {
      await route.abort()
    } else await route.continue()
  })

  await page.setViewportSize({ width: 1440, height: 1000 })
  expect((await page.goto('/'))?.status()).toBe(200)
  const cards = page.locator('.service-grid .service-tile')
  const footer = page.locator('.footer-top > div').filter({ has: page.getByRole('heading', { name: 'Unsere Leistungen', exact: true }) })
  await expect(cards).toHaveCount(categories.length)
  await expect(footer.locator('a')).toHaveCount(categories.length)
  for (const category of categories) {
    const href = `/leistungen/${category.slug}`
    await expect(page.locator(`.service-grid .service-tile[href="${href}"] h3`)).toHaveText(category.shortTitle)
    await expect(footer.getByRole('link', { name: category.shortTitle, exact: true })).toHaveAttribute('href', href)
  }

  await page.getByRole('button', { name: 'Leistungen', exact: true }).click()
  const desktopMenu = page.locator('#services-menu .mega-links')
  await expect(desktopMenu.locator('a')).toHaveCount(categories.length)
  for (const category of categories) {
    const link = desktopMenu.locator(`a[href="/leistungen/${category.slug}"]`)
    await expect(link).toBeVisible()
    await expect(link).toContainText(category.shortTitle)
  }
  await page.keyboard.press('Escape')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Menü öffnen', exact: true }).click()
  await page.locator('.mobile-panel summary').click()
  const mobileCategories = page.locator('.mobile-panel details a[href^="/leistungen/"]')
  await expect(mobileCategories).toHaveCount(categories.length)
  for (const category of categories) {
    const link = page.locator(`.mobile-panel details a[href="/leistungen/${category.slug}"]`)
    await expect(link).toBeVisible()
    await expect(link).toHaveText(category.shortTitle)
  }
  await page.screenshot({ path: testInfo.outputPath('published-categories-mobile-menu.png'), fullPage: true })
  await page.getByRole('button', { name: 'Menü schließen', exact: true }).click()

  const sitemapResponse = await request.get('/sitemap.xml')
  expect(sitemapResponse.status()).toBe(200)
  const sitemap = await sitemapResponse.text()
  for (const category of categories) {
    expect((await page.goto(`/leistungen/${category.slug}`))?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(category.title)
    expect(sitemap).toContain(`/leistungen/${category.slug}</loc>`)
  }
})
