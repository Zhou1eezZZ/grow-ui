// Optional: rebuild the short video player sample. Requires Chrome and ffmpeg.
// Only our own canvas render and the cleared demo soundtrack go into the clip.
import { chromium } from 'playwright'
import { serve } from './serve.mjs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
const server = await serve({ dir: 'dist' })
const browser = await chromium.launch({ channel: process.env.GROW_BROWSER_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 768, height: 432 },
    colorScheme: 'dark',
    reducedMotion: 'no-preference'
  })
  await page.route(server.url + 'sample.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html data-grow-theme="dark"><meta charset="utf-8"><style>body{margin:0}grow-bloom{width:768px;height:432px}</style><body><script type="module" src="./bloom.js"></script><grow-bloom></grow-bloom></body></html>'
    })
  )
  await page.goto(server.url + 'sample.html')
  await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') })
  await page.clock.pauseAt(new Date('2026-12-01T12:00:01Z'))
  await page.evaluate(() => {
    document.querySelector('grow-bloom').remove()
    const plant = document.createElement('grow-bloom')
    document.body.append(plant)
    plant.replay()
  })
  const cmd = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '25',
      '-i',
      '-',
      '-i',
      'site/assets/drift.mp3',
      '-t',
      '10',
      '-af',
      'afade=t=out:st=8:d=2',
      '-c:a',
      'aac',
      '-b:a',
      '72k',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'slow',
      '-crf',
      '24',
      '-movflags',
      '+faststart',
      'site/assets/signal.mp4'
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  )
  const done = once(cmd, 'close')
  for (let i = 0; i < 250; i++) {
    await page.mouse.move(384 + 320 * Math.sin(i * 0.032), 216 + 190 * Math.cos(i * 0.032))
    await page.clock.runFor(40)
    const frame = await page.evaluate(() => {
      const source = document.querySelector('grow-bloom').shadowRoot.querySelector('canvas')
      const canvas = document.createElement('canvas')
      canvas.width = 768
      canvas.height = 432
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#080b0e'
      ctx.fillRect(0, 0, 768, 432)
      ctx.drawImage(source, 0, 0, 768, 432)
      return canvas.toDataURL().split(',')[1]
    })
    if (!cmd.stdin.write(Buffer.from(frame, 'base64'))) await once(cmd.stdin, 'drain')
  }
  cmd.stdin.end()
  const [result] = await done
  if (result) throw new Error('Video encoder failed')
} finally {
  await browser.close()
  server.close()
}
