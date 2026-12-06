import { test, expect, type APIRequestContext, type APIResponse } from '@playwright/test'
import { randomUUID } from 'node:crypto'

/**
 * This creates clearly labelled synthetic test cards, never fake garden photographs.
 * Publication runs only in the exact local preview and every created ID is removed.
 */
test.beforeEach(async ({ context }) => {
  // Unrelated flows use the same explicit rejection a visitor can choose.
  await context.addCookies([{ name: 'levent_privacy', value: encodeURIComponent(JSON.stringify({ version: 1, maps: false, updatedAt: Date.now(), expiresAt: Date.now() + 86400000 })), url: 'http://127.0.0.1:3000' }])
})

test('real-project media lifecycle: draft privacy, publication gates and playable video', async ({ page, request, playwright, baseURL }) => {
  test.setTimeout(120000)
  if (baseURL !== 'http://127.0.0.1:3000' || process.env.LOCAL_PREVIEW !== 'true' || process.env.SITE_LIVE === 'true' || process.env.VERCEL) {
    throw new Error('This temporary publishing test is restricted to the loopback local preview.')
  }
  const admin = await playwright.request.newContext({ baseURL })
  const created: { collection: 'media' | 'project-videos' | 'projects'; id: number }[] = []
  let authorization: Record<string, string> = {}
  const unique = `local-media-test-${randomUUID()}`
  const title = `Temporärer Medientest ${unique}`
  const captions = 'WEBVTT\n\n00:00.000 --> 00:02.000\nLokaler Videotest. Kein Kundenprojekt.\n'

  async function createdDocument(response: APIResponse, collection: typeof created[number]['collection']) {
    expect(response.ok(), `Creating temporary ${collection} fixture returned ${response.status()}`).toBe(true)
    const body = await response.json()
    const doc = body.doc || body
    expect(typeof doc.id).toBe('number')
    created.push({ collection, id: doc.id })
    return doc
  }
  async function notPublic(context: APIRequestContext, path: string) {
    expect([401, 403, 404], path).toContain((await context.get(path)).status())
  }

  try {
    const login = await admin.post('/api/users/login', { data: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })
    expect(login.ok(), 'The local test administrator must be able to authenticate.').toBe(true)
    const token = (await login.json()).token
    const headers = { Authorization: `JWT ${token}` }
    authorization = headers

    await page.goto('/')
    const fixture = await page.evaluate(async () => {
      const canvas = document.createElement('canvas')
      canvas.width = 640; canvas.height = 360
      const ctx = canvas.getContext('2d')!
      const draw = (progress: number) => {
        ctx.fillStyle = '#19341e'; ctx.fillRect(0, 0, 640, 360)
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 25px sans-serif'
        ctx.fillText('LOKALER MEDIENTEST', 320, 145)
        ctx.font = '19px sans-serif'; ctx.fillText('KEIN KUNDENPROJEKT', 320, 185)
        ctx.fillStyle = '#a7cd7a'; ctx.fillRect(80, 240, Math.max(1, progress * 480), 8)
      }
      draw(0)
      const poster = canvas.toDataURL('image/png').split(',')[1]
      const stream = canvas.captureStream(20)
      const mimeType = 'video/webm;codecs=vp8'
      if (!MediaRecorder.isTypeSupported(mimeType)) throw new Error('Chromium cannot create the WebM playback fixture.')
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 150000 })
      const chunks: Blob[] = []
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
      const stopped = new Promise<void>((resolve, reject) => {
        recorder.onstop = () => resolve()
        recorder.onerror = () => reject(new Error('Test fixture recording failed.'))
      })
      recorder.start(50)
      const started = performance.now()
      await new Promise<void>(resolve => {
        const frame = () => {
          const progress = Math.min(1, (performance.now() - started) / 1200)
          draw(progress)
          if (progress < 1) requestAnimationFrame(frame)
          else resolve()
        }
        frame()
      })
      recorder.stop()
      await stopped
      stream.getTracks().forEach(track => track.stop())
      const bytes = new Uint8Array(await new Blob(chunks, { type: 'video/webm' }).arrayBuffer())
      return { poster, video: Array.from(bytes) }
    })
    const posterBuffer = Buffer.from(fixture.poster, 'base64')
    const videoBuffer = Buffer.from(fixture.video)
    expect(videoBuffer.length).toBeGreaterThan(1000)

    const createPhoto = async (conceptual: boolean) => createdDocument(await admin.post('/api/media', {
      headers,
      multipart: {
        _payload: JSON.stringify({ alt: 'Temporäre beschriftete Testgrafik. Kein Kundenprojekt.', provenance: `Automatisiert erzeugte lokale Testgrafik für ${unique}; kein Kundenprojekt, wird nach dem Test gelöscht.`, conceptual }),
        file: { name: `${unique}-${conceptual ? 'concept' : 'poster'}.png`, mimeType: 'image/png', buffer: posterBuffer },
      },
    }), 'media')
    const concept = await createPhoto(true)
    const poster = await createPhoto(false)

    const video = await createdDocument(await admin.post('/api/project-videos', {
      headers,
      multipart: {
        _payload: JSON.stringify({ title, slug: `${unique}-video`, description: 'Nur ein temporärer lokaler Wiedergabetest, kein Kundenprojekt.', poster: poster.id, provenance: `Lokale MediaRecorder-Testgrafik ${unique}; wird nach dem Test gelöscht.`, transcript: 'Die Testgrafik enthält den Hinweis „Kein Kundenprojekt“ und einen bewegten Balken.', containsSpeech: true, captionsVtt: captions, realProjectConfirmed: false, rightsConfirmed: false, verified: false, _status: 'draft' }),
        file: { name: `${unique}.webm`, mimeType: 'video/webm', buffer: videoBuffer },
      },
    }), 'project-videos')
    const videoPath = `/api/project-videos/${video.id}`
    await notPublic(request, videoPath)
    await notPublic(request, video.url)
    expect((await request.get(`/api/project-video-captions/${video.id}`)).status()).toBe(404)
    expect((await (await request.get(`/api/project-videos?where[id][equals]=${video.id}`)).json()).docs).toEqual([])

    // Exercise the gates separately: verification, original-project rights, captions.
    expect((await admin.patch(videoPath, { headers, data: { _status: 'published' } })).ok()).toBe(false)
    expect((await admin.patch(videoPath, { headers, data: { _status: 'published', verified: true, realProjectConfirmed: true, rightsConfirmed: false } })).ok()).toBe(false)
    expect((await admin.patch(videoPath, { headers, data: { _status: 'published', verified: true, realProjectConfirmed: true, rightsConfirmed: true, captionsVtt: '' } })).ok()).toBe(false)
    const approvedVideo = await admin.patch(videoPath, { headers, data: { _status: 'published', verified: true, realProjectConfirmed: true, rightsConfirmed: true, captionsVtt: captions } })
    expect(approvedVideo.ok(), `Approved test video returned ${approvedVideo.status()}`).toBe(true)
    const publicFile = await request.get(video.url)
    expect(publicFile.ok()).toBe(true)
    expect(publicFile.headers()['content-type']).toContain('video/webm')
    expect((await publicFile.body()).subarray(0, 4)).toEqual(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))

    const project = await createdDocument(await admin.post('/api/projects', { headers, data: { title, slug: unique, description: 'TEMPORÄRER LOKALER TEST – kein ausgeführtes Kundenprojekt.', body: 'Diese beschrifteten Testmedien überprüfen Veröffentlichung, Datenschutz und Wiedergabe. Der Datensatz wird unmittelbar nach dem Test entfernt.', media: concept.id, gallery: [{ photo: poster.id, caption: 'Nur eine lokale Testgrafik, kein Kundenprojekt.' }], videos: [video.id], imageRightsConfirmed: true, verified: true, _status: 'draft' } }), 'projects')
    const projectPath = `/api/projects/${project.id}`
    await notPublic(request, projectPath)
    expect((await request.get(`/referenzen/${unique}`)).status()).toBe(404)
    expect((await admin.patch(projectPath, { headers, data: { _status: 'published' } })).ok(), 'A concept cover must prevent real-project publication.').toBe(false)
    expect((await admin.patch(projectPath, { headers, data: { media: poster.id, _status: 'published', imageRightsConfirmed: false } })).ok()).toBe(false)
    expect((await admin.patch(projectPath, { headers, data: { media: poster.id, _status: 'published', imageRightsConfirmed: true, verified: false } })).ok()).toBe(false)
    const approvedProject = await admin.patch(projectPath, { headers, data: { media: poster.id, _status: 'published', imageRightsConfirmed: true, verified: true } })
    expect(approvedProject.ok(), `Approved test project returned ${approvedProject.status()}`).toBe(true)

    await page.goto('/referenzen?format=videos')
    const card = page.locator('.portfolio-card').filter({ hasText: title })
    await expect(card).toHaveCount(1)
    await expect(card).toContainText('Fotos & Video')
    await card.getByRole('link').click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    const player = page.locator('video')
    await expect(player).toHaveCount(1)
    await expect(player).toHaveAttribute('controls', '')
    await expect(player).toHaveAttribute('preload', 'metadata')
    await expect(player).not.toHaveAttribute('autoplay', '')
    await expect(player).toHaveAttribute('poster', /\/api\/media\/file\//)
    const captionResponse = await request.get(`/api/project-video-captions/${video.id}`)
    expect(captionResponse.status()).toBe(200)
    expect(captionResponse.headers()['content-type']).toContain('text/vtt')
    expect(await captionResponse.text()).toBe(captions)
    await player.evaluate(async element => { const video = element as HTMLVideoElement; video.muted = true; await video.play() })
    await expect.poll(async () => player.evaluate(element => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0.1)
    expect(await player.evaluate(element => ({ width: (element as HTMLVideoElement).videoWidth, error: (element as HTMLVideoElement).error }))).toEqual({ width: 640, error: null })
    await expect.poll(async () => page.locator('track').evaluate(element => (element as HTMLTrackElement).readyState)).toBe(2)
    await page.getByText('Video als Text: Ablauf und Inhalt').click()
    await expect(page.locator('.video-transcript .prose')).toContainText('Kein Kundenprojekt')
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

    // Withdrawing the video must also withdraw its file and captions from anonymous users.
    expect((await admin.patch(videoPath, { headers, data: { _status: 'draft' } })).ok()).toBe(true)
    await notPublic(request, videoPath)
    await notPublic(request, video.url)
    expect((await request.get(`/api/project-video-captions/${video.id}`)).status()).toBe(404)
    await page.reload()
    await expect(page.locator('video')).toHaveCount(0)
  } finally {
    const failures: string[] = []
    for (const { collection, id } of [...created].reverse()) {
      try {
        const response = await admin.delete(`/api/${collection}/${id}`, { headers: authorization })
        if (!response.ok() && response.status() !== 404) failures.push(`${collection}/${id}: ${response.status()}`)
      } catch { failures.push(`${collection}/${id}: request failed`) }
    }
    await admin.dispose()
    expect(failures, 'Only this test’s recorded fixture IDs should be deleted successfully.').toEqual([])
  }
})
