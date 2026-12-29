import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { blockIds } from '../scripts/blocks.mjs'

export async function testBlocks(page, base) {
  const requests = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto(base + '#blocks')
  const cards = page.locator('[data-block-card]:visible')
  await cards.first().waitFor()
  assert.equal(await cards.count(), blockIds.length)
  assert.equal(requests.filter((url) => url.includes('/blocks/')).length, 0, 'Every app is lazy')
  const field = page.locator('#blockSearch input')
  await field.fill('grow-cascader')
  assert.equal(await cards.count(), 1)
  assert.equal(await cards.first().getAttribute('data-block-card'), 'checkout')
  await page.locator('[data-clear-block]').click()
  await page.locator('[data-topic="购物"]').click()
  assert.equal(await cards.count(), 2)
  await field.fill('不会命中')
  await page.locator('#noBlocks grow-button').click()
  assert.equal(await cards.count(), blockIds.length)
  await page.locator('[data-open-block][href="#blocks/cart"]').click()
  const root = page.locator('[data-block="cart"]')
  await root.waitFor()
  const cart = root.locator('grow-cart-bar')
  const total = () => cart.evaluate((el) => [el.count, el.amount])
  assert.deepEqual(await total(), [2, 218])
  await root.locator('[data-print=aurora] [part=increment]').click()
  assert.deepEqual(await total(), [3, 347])
  await root.locator('grow-search input').fill('海岸')
  assert.equal(await root.locator('[data-print]:visible').count(), 1)
  await root.locator('[data-hidden-count]').waitFor()
  await root.locator('[data-toggle]').click()
  assert.deepEqual(await total(), [2, 258])
  await root.locator('[data-print=tide] [data-remove]').click()
  await root.locator('[data-empty]').waitFor()
  await root.locator('[data-undo]').click()
  assert.deepEqual(await total(), [2, 258])
  await root.locator('[data-toggle]').click()
  await cart.locator('button').click()
  assert.equal(await root.locator('[data-lines] p').count(), 2)
  await root.locator('[data-continue]').click()
  await page.locator('[data-narrow] input').click()
  await page.locator('[data-live-block][data-phone]').waitFor()
  assert.equal(await root.evaluate(el => el.clientWidth), 390)
  await page.locator('[data-reset-block]').click()
  assert.deepEqual(await total(), [2, 218])
  const toggle = (mode) => page.locator('[data-block-mode] grow-option[value=' + mode + ']').click()
  const code = () => page.locator('[data-block-source] grow-code').evaluate((el) => el.code)
  await root.locator('grow-search input').fill('sensitive-input')
  await toggle('code')
  assert.match(await code(), /<!doctype html>/)
  assert.equal((await code()).includes('sensitive-input'), false)
  assert.equal((await code()).includes('./assets/'), false)
  await toggle('embed')
  assert.ok((await code()).includes("import 'grow-ui/commerce'"))
  await toggle('preview')
  assert.equal(await root.locator('grow-search input').inputValue(), 'sensitive-input')
  await page.locator('[data-block-back]').click()
  await cards.first().waitFor()
  assert.deepEqual(
    requests
      .filter((url) => /\/blocks\/.+\.(js|html|css)$/.test(url))
      .map((url) => url.split('/').at(-1))
      .sort(),
    ['cart.css', 'cart.js']
  )

  for (const id of blockIds) {
    await page.setViewportSize({ width: 320, height: 720 })
    await page.goto(base + '#blocks/' + id)
    const content = page.locator('[data-block="' + id + '"]')
    await content.waitFor()
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
    assert.ok(await fits(), id)
    await toggle('code')
    assert.ok(await fits(), id + ' source')
    const html = await code()
    assert.ok(html.includes('function mount(') && !html.includes('./assets/'), id)
    await toggle('preview')
    await page.setViewportSize({ width: 1180, height: 820 })
    assert.ok(await fits(), id + ' wide')
  }
  await page.goto(base + '#blocks/unknown')
  await cards.first().waitFor()
  assert.equal(await cards.count(), blockIds.length)
}

async function runOffline(p, id) {
  const root = p.locator('[data-block="' + id + '"]')
  await root.locator('grow-card').first().waitFor()
  const q = (selector) => root.locator(selector)
  if (id === 'assistant') {
    await q('grow-textarea textarea').fill('周末想骑行')
    await q('[data-send]').click()
    await q(
      '[data-turn]:nth-last-of-type(1)[data-state="streaming"],[data-turn]:last-child[data-state="complete"]'
    )
      .last()
      .waitFor()
    assert.equal(await q('[data-turn]').count(), 2)
  } else if (id === 'login') {
    await q('[data-example]').click()
    await q('[data-send]').click()
    await q('grow-pin-input input').waitFor()
  } else if (id === 'booking') {
    await q('[data-slots] grow-radio').first().waitFor()
    await q('[data-submit]').click()
    await q('[data-receipt]').waitFor()
  } else if (id === 'cart') {
    await q('grow-cart-bar button').click()
    await q('[data-continue]').click()
  } else if (id === 'member') {
    await q('[data-primary]').click()
    await q('[data-accept]').click()
    await q('[data-badge]').filter({ hasText: '订阅中' }).waitFor()
  } else if (id === 'checkout') {
    await q('grow-coupon button').click()
    assert.equal(await q('grow-cart-bar').evaluate((el) => el.amount), 749)
  } else if (id === 'comments') {
    await q('grow-textarea textarea').fill('来自另一片海')
    await q('[data-send]').click()
    await q('[data-count]').filter({ hasText: '4' }).waitFor()
  } else if (id === 'publish') {
    await q('[data-samples]').click()
    await q('[data-open-photo]').first().waitFor()
    assert.equal(await q('[data-open-photo]').count(), 3)
  } else if (id === 'profile') {
    await q('[data-avatar=dune]').click()
    await q('[data-save]').click()
    await q('output').filter({ hasText: '已保存' }).waitFor()
  }
  assert.deepEqual(
    await root.evaluate((el) =>
      Array.from(el.querySelectorAll('*'))
        .filter((x) => x.localName.startsWith('grow-') && !customElements.get(x.localName))
        .map((x) => x.localName)
    ),
    [],
    id
  )
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    id + ' fits offline'
  )
}

export async function testBlockDownloads(page, base) {
  const dir = await mkdtemp(join(tmpdir(), 'grow-blocks-'))
  const offline = await page
    .context()
    .browser()
    .newPage({ viewport: { width: 360, height: 815 }, colorScheme: 'dark', reducedMotion: 'reduce' })
  offline.setDefaultTimeout(7500)
  const errors = []
  offline.on('pageerror', (e) => errors.push(e.message))
  await offline.route(/^https?:/, (route) => {
    errors.push(route.request().url())
    return route.abort()
  })
  const secret = 'private-block-sample'
  try {
    for (const id of blockIds) {
      await page.goto(base + '#blocks/' + id)
      const root = page.locator('[data-block="' + id + '"]')
      await root.waitFor()
      if (['comments', 'publish', 'assistant', 'profile'].includes(id))
        await root.locator('grow-textarea textarea').fill(secret)
      const result = page.waitForEvent('download')
      await page.locator('[data-download-block]').click()
      const file = await result
      assert.equal(file.suggestedFilename(), 'grow-' + id + '.html')
      const path = join(dir, file.suggestedFilename())
      await file.saveAs(path)
      const html = await readFile(path, 'utf8')
      assert.equal(html.includes(secret), false)
      assert.ok(!html.includes('./assets/'))
      await offline.goto(pathToFileURL(path).href)
      try {
        await runOffline(offline, id)
        assert.deepEqual(errors, [])
      } catch (e) {
        throw new Error(id + ': ' + e.message + ' ' + errors.join(' '), { cause: e })
      }
    }
  } finally {
    await offline.close()
    await rm(dir, { recursive: true, force: true })
  }
}
