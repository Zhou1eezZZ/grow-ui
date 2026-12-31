// Exercise real rendered content, including open shadow trees. Static scans
// complement the keyboard, pointer and simulated viewport tests in browser.mjs.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'
import { blockIds } from '../scripts/blocks.mjs'
import { serve } from '../scripts/serve.mjs'

const local = createRequire(import.meta.url)
const paths = [
  'home',
  'components',
  'scenes/checkout',
  'motion',
  'studio',
  'blocks',
  ...blockIds.map((id) => 'blocks/' + id),
  'compatibility',
  'decisions',
  'notices',
  'guide',
  'research',
  'notes-34',
  'sidebar',
  'icons'
]
const server = await serve()
const browser = await chromium.launch({
  channel: process.env.GROW_BROWSER_CHANNEL || (!existsSync(chromium.executablePath()) ? 'chrome' : undefined)
})
const page = await browser.newPage({ reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
try {
  const base = server.url + 'grow-ui/#'
  await page.goto(base + 'home')
  await page.addScriptTag({ path: local.resolve('axe-core/axe.min.js') })
  const detailPages = await page.evaluate(async () =>
    (await import('./catalog.js')).entries.map((e) => 'components/' + e.id)
  )
  assert.ok(detailPages.length >= 114)
  const pages = [...paths, ...detailPages]
  for (const [colorScheme, width] of [
    ['light', 1240],
    ['dark', 390]
  ]) {
    await page.setViewportSize({ width, height: 850 })
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    for (const route of pages) {
      const [slug, key] = route.split('/')
      await page.goto(base + route)
      await page.locator('main[data-route="' + slug + '"]').waitFor()
      if (key)
        await page
          .locator(
            slug === 'blocks'
              ? 'main [data-block="' + key + '"]'
              : slug === 'scenes'
                ? '#liveScene[data-case="' + key + '"]'
                : 'main [data-detail] [data-demo="' + key + '"]'
          )
          .waitFor()
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      })
      const issues = await page.evaluate(async () => {
        const target = document.querySelector('[data-detail]') || document
        const report = await window.axe.run(target, { resultTypes: ['violations'] })
        return report.violations.map((v) => [
          v.id,
          v.impact,
          v.nodes.length,
          v.nodes[0].target,
          v.nodes[0].failureSummary
        ])
      })
      if (issues.length) errors.push({ route, colorScheme, issues })
    }
    console.log(
      colorScheme,
      width,
      paths.length,
      'pages and',
      detailPages.length,
      'component details scanned'
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
}
