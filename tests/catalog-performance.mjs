import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'

// Hold an actual module request until the test completes a competing action.
async function hold(page, path) {
  const gate = Promise.withResolvers()
  await page.route(path, async (route) => ((await gate.promise) ? route.continue() : route.abort()), {
    times: 1
  })
  return gate.resolve
}

async function coldLoad(page, base) {
  const scripts = new Map()
  const record = (response) => {
    const url = response.url()
    if (response.ok() && new URL(url).pathname.endsWith('.js')) scripts.set(url, response)
  }
  page.on('response', record)
  await page.goto(base + '#components')
  await page.locator('[data-demo=cascader] grow-cascader').waitFor()
  await page.locator('[data-demo=stepper] grow-stepper').waitFor()
  await page.waitForLoadState('networkidle')
  page.off('response', record)

  // Reproduce the release benchmark using each distinct requested file.
  let bytes = 0
  for (const response of scripts.values()) bytes += gzipSync(await response.body(), { level: 9 }).length
  console.log(
    '   cold #components · ' + scripts.size + ' scripts · ' + (bytes / 1024).toFixed(1) + ' KiB gzip'
  )
  assert.ok(scripts.has(base + 'grow-ui.js') && scripts.has(base + 'examples/choices.js'))
  assert.ok(bytes <= 150 * 1024, 'first viewport stays within 150 KiB of gzipped JavaScript')
  for (const key of [
    'canvas',
    'data',
    'reading',
    'pickers',
    'feedback',
    'blocks',
    'studio',
    'studio-scheme',
    'motion/index',
    'number-motion'
  ]) {
    assert.equal(scripts.has(base + key + '.js'), false)
    assert.equal(scripts.has(base + 'examples/' + key + '.js'), false)
  }
  const cards = await page.evaluate(async () => {
    const { ordered } = await import('./catalog.js')
    return {
      registry: ordered.map((entry) => entry.id),
      actual: Array.from(document.querySelectorAll('#collection [data-demo]'), (el) => el.dataset.demo),
      searchable: ordered.every((item) => !!item.description)
    }
  })
  assert.ok(cards.actual.length >= 110 && cards.searchable)
  assert.deepEqual(cards.actual, cards.registry)
}

async function slowTouch(browser, base) {
  const page = await browser.newPage({
    hasTouch: true,
    colorScheme: 'dark',
    viewport: { width: 390, height: 844 }
  })
  page.setDefaultTimeout(8500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const release = await hold(page, base + 'examples/mobile.js')
  try {
    await page.goto(base + '#components', { waitUntil: 'domcontentloaded' })
    const card = page.locator('[data-demo=carousel]')
    await card.locator('[aria-busy=true]').waitFor()
    const before = await card.boundingBox()
    await card.locator('grow-button[shape=circle]').tap()
    await page.waitForURL('**/#components/carousel', { waitUntil: 'commit' })
    release(true)
    await page.locator('[data-detail] grow-carousel').waitFor()
    await page.locator('[data-example-code]').waitFor()
    await page.locator('[data-back]').tap()
    await card.locator('grow-carousel').waitFor()
    const after = await card.boundingBox()
    assert.ok(Math.abs(after.height - before.height) < 2, 'carousel reserves its responsive height')
    assert.ok(Math.abs(after.y - before.y) < 8, 'touch return preserves the card position')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    assert.deepEqual(errors, [])
  } finally {
    release(false)
    await page.close()
  }
}

export async function testCatalogPerformance(page, base) {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1240, height: 870 })
  await coldLoad(page, base)
  const input = page.locator('#findControl input')

  // Focus alone can reach an example outside the observer's viewport.
  const copy = page.locator('[data-demo=copy] [data-stage]')
  await copy.locator('[data-load-preview]').evaluate((el) => el.focus({ preventScroll: true }))
  await copy.locator('grow-copy').waitFor({ state: 'attached' })
  assert.ok(await copy.locator('grow-copy').evaluate((el) => el.matches(':focus-within') && scrollY === 0))

  const showSpinner = await hold(page, base + 'examples/feedback.js')
  const spinner = page.locator('[data-demo=spinner]')
  try {
    await input.fill('单个短任务')
    await spinner.locator('[data-preview=loading]').waitFor()
    await input.fill('grow-button')
    showSpinner(true)
    await spinner.locator('[data-preview=idle]').waitFor({ state: 'attached' })
    assert.equal(await spinner.locator('grow-spinner').count(), 0)
    await input.fill('grow-spinner')
    await spinner.locator('grow-spinner').waitFor({ state: 'attached' })
  } finally {
    showSpinner(true)
  }

  await page.route(base + 'examples/pickers.js', (route) => route.abort(), { times: 1 })
  await input.fill('grow-autocomplete')
  const failed = page.locator('[data-demo=autocomplete]')
  const retry = failed.getByRole('button', { name: /加载失败，重试/ })
  await retry.waitFor()
  await retry.focus()
  await page.keyboard.press('Enter')
  await failed.locator('grow-autocomplete').waitFor()
  assert.ok(await failed.locator('grow-autocomplete').evaluate((el) => el.matches(':focus-within')))
  await page.keyboard.type('abc')
  assert.equal(await failed.locator('grow-autocomplete input').first().inputValue(), 'abc')

  // A slow or failed detail must not replace a newer route.
  const leave = await hold(page, base + 'examples/canvas.js')
  try {
    await input.fill('grow-signature')
    const signature = page.locator('[data-demo=signature]')
    await signature.locator('[data-preview=loading]').waitFor()
    await signature.locator('grow-button[variant=link]').click()
    await page.waitForURL('**/#components/signature', { waitUntil: 'commit' })
    await page.goto(base + '#components?q=grow-button')
    await page.locator('#collection #follow').waitFor()
    leave(false)
    await page.waitForLoadState('networkidle')
    await page.locator('#follow').click()
    assert.equal(await page.locator('#follow').getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('#retry').count(), 0)
  } finally {
    leave(false)
  }

  // The component module itself can fail, independently of the example data.
  await page.route(base + 'choices.js', (route) => route.abort(), { times: 1 })
  await page.goto(base + 'bare.html')
  await page.goto(base + '#components?q=grow-cascader')
  const cascader = page.locator('[data-demo=cascader]')
  await cascader.getByRole('button', { name: /加载失败，重试/ }).click()
  await cascader.locator('grow-cascader').waitFor()
  await input.press('Enter')
  await page.locator('[data-detail] grow-cascader').waitFor()
  await page.locator('[data-example-code]').waitFor()

  await slowTouch(page.context().browser(), base)
}
