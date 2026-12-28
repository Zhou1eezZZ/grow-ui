import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit, firefox } from 'playwright'
import { serve } from '../scripts/serve.mjs'
import { testFields } from './fields.mjs'
import { testOverlays } from './overlays.mjs'
import { testBloom } from './bloom.mjs'
import { testInteraction } from './interaction.mjs'
import { testSite } from './site.mjs'
import { testConsumer } from './consumer.mjs'
import { testTouch } from './touch.mjs'

const server = await serve({ test: true })
const browsers = { chromium, webkit, firefox }
const jobs = { testInteraction, testFields, testOverlays, testBloom, testSite, testTouch, testConsumer }
let failures = 0
try {
  for (const name of (process.env.GROW_BROWSERS || 'chromium').split(',')) {
    const engine = browsers[name]
    assert.ok(engine, 'Unsupported browser ' + name)
    const channel =
      name === 'chromium'
        ? process.env.GROW_BROWSER_CHANNEL || (!existsSync(engine.executablePath()) ? 'chrome' : undefined)
        : undefined
    const browser = await engine.launch({ channel })
    console.log(name, browser.version())
    try {
      for (const [title, run] of Object.entries(jobs)) {
        if (process.env.GROW_TEST && !title.toLowerCase().includes(process.env.GROW_TEST)) continue
        const page = await browser.newPage(
          run === testTouch
            ? { hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }
            : { viewport: { width: 1240, height: 870 } }
        )
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))
        page.on('response', (r) => {
          if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
        })
        page.setDefaultTimeout(6000)
        try {
          await run(page, server.url + 'grow-ui/')
          assert.deepEqual(errors, [])
          console.log(' ✓', title)
        } catch (e) {
          failures++
          console.error(' ✗', title, e, errors)
        } finally {
          await page.close()
        }
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  server.close()
}
if (failures) process.exitCode = 1
