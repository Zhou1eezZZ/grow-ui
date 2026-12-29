// Optional contact sheet. Sample the real icon animations at 25 fps. Run after
// npm run build, with Chrome and ffmpeg. This preview never enters either package.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { serve } from './serve.mjs'
import { motionLabels } from '../icons/meaning.js'
const server = await serve({ test: true })
const browser = await chromium.launch({ channel: process.env.GROW_BROWSER_CHANNEL || 'chrome' })
const names = ['planet', 'coffee', 'bell', 'cart', 'sprout', 'scan', 'heart', 'camera']
const frames = 154
const destination = process.argv[2] || 'docs/assets/icons-motion.gif'
try {
  const p = await browser.newPage({
    viewport: { width: 960, height: 474 },
    colorScheme: 'dark',
    reducedMotion: 'no-preference'
  })
  await p.goto(server.url + 'grow-ui/bare.html')
  await p.evaluate(
    async ({ names, labels }) => {
      const { playIcon } = await import('./icons/motion.js')
      const items = await Promise.all(
        names.map((name) => import('./icons/register/' + name + '.js').then((m) => m.default))
      )
      const sheet = document.createElement('style')
      sheet.textContent = `@font-face{font-family:Manrope;src:url(./assets/manrope.woff2)}
     *{box-sizing:border-box}
     body{margin:0;color:#e5f9f7;font:15px Manrope,system-ui;background:radial-gradient(ellipse at 30% -70%,#154844,transparent 69%),#0b1416;padding:27px 40px}
     header,article,div{display:flex;align-items:center}
     header{justify-content:space-between;margin:0 4px 24px}
     h1{font:750 27px Manrope;margin:0;letter-spacing:-1px}
     small{font:500 13px ui-monospace,monospace;letter-spacing:1.5px;color:#93b2b2}
     article{flex-direction:column;justify-content:center;position:relative;gap:16px;border:1px solid #294040;background:radial-gradient(#81ddda13 1px,transparent 1px) center/14px 14px,#101e20;border-radius:20px;height:167px}
     main{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
     article::before{content:'';position:absolute;inset:-1px;border-radius:20px;border:1px solid #69eed2;background:radial-gradient(closest-side,#3affd221,transparent 140%);opacity:var(--on,0)}
     grow-icon{color:#87f6dc;--grow-icon-accent:#94b6ff;position:relative}
     b{font:550 14px Manrope;color:#c6dddb}
     div{gap:9px}
     span{font:500 12px 'PingFang SC',system-ui;color:#91afa9}
     header i{display:block;width:6px;height:6px;margin-inline:2px;background:#6bf3ce;border-radius:50%}`
      document.head.append(sheet)
      document.body.innerHTML =
        '<header><div><i></i><h1>Grow Icons</h1></div><small>MOTION STUDIES &nbsp; / &nbsp; 01 — 08</small></header><main></main>'
      const cards = items.map(({ name, motion }) => {
        const card = document.createElement('article')
        card.innerHTML = `<grow-icon name="${name}" duotone size="68"></grow-icon><div><b>${name}</b><span>${labels[motion]}</span></div>`
        document.querySelector('main').append(card)
        return { svg: card.querySelector('grow-icon').shadowRoot.querySelector('svg'), card, motion }
      })
      await document.fonts.ready
      window.seekIconFrame = (time) => {
        cards.forEach((entry, i) => {
          const t = time - i * 680 - 200
          if (t < 0 || t > 700) {
            entry.cancel?.()
            entry.cancel = null
            entry.card.style.removeProperty('--on')
            return
          }
          if (!entry.cancel) {
            entry.cancel = playIcon(entry.svg, entry.motion)
            entry.animations = entry.svg.getAnimations({ subtree: true })
            if (!entry.animations.length) throw Error('No animation for ' + entry.motion)
            for (const a of entry.animations) a.pause()
          }
          entry.card.style.setProperty('--on', Math.min(1, t / 130, (700 - t) / 210) * 0.76)
          for (const a of entry.animations) a.currentTime = t
        })
      }
    },
    { names, labels: motionLabels }
  )
  const encoder = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '25',
      '-i',
      '-',
      '-filter_complex',
      'split[v][pal];[pal]palettegen[p];[v][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
      '-loop',
      '0',
      destination
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  )
  const done = once(encoder, 'close')
  try {
    for (let frame = 0; frame < frames; frame++) {
      await p.evaluate((t) => window.seekIconFrame(t), frame * 40)
      if (!encoder.stdin.write(await p.screenshot())) await once(encoder.stdin, 'drain')
    }
  } finally {
    encoder.stdin.end()
  }
  if ((await done)[0]) throw Error('Could not encode icon sample')
  console.log(destination, frames, 'frames')
} finally {
  await browser.close()
  server.close()
}
