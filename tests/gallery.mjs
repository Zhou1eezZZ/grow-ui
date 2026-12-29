import assert from 'node:assert/strict'

export async function testGallery(page, base) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base + '#components')
  const input = page.locator('#findControl input')
  await input.waitFor()
  const registry = await page.evaluate(async () => {
    const { entries, hydrate } = await import('./catalog.js')
    // Audit every reference and element, including examples below the fold.
    await hydrate(entries)
    await document.fonts.ready
    const manifest = await (await fetch('./manifest.json')).json()
    const index = await (await fetch('./reading/index.json')).json()
    const errors = []
    const heights = new Map()
    for (const item of entries) {
      const el = document.querySelector('[data-demo="' + item.id + '"]')
      if (!el || !customElements.get('grow-' + item.id)) errors.push(item.id + ' missing')
      if (item.module && el) {
        heights.set(el, el.getBoundingClientRect().height)
        if (!index.some((doc) => doc.slug === item.module && doc.headings.some(([id]) => id === item.id)))
          errors.push(item.id + ' missing section')
        if (manifest.modules['grow-' + item.id] !== item.module) errors.push(item.id + ' wrong bundle')
      }
      const [slug, key] = item.guide.split('/')
      if (!index.some((doc) => doc.slug === slug && (!key || doc.headings.some(([k]) => k === key))))
        errors.push(item.id + ' missing guide')
    }
    // Traverse every actual lazy mount after preloading the example modules.
    for (const [card] of heights) {
      if (card.querySelector('[data-sample]')) continue
      card.scrollIntoView({ block: 'center', behavior: 'instant' })
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }
    for (const [card, height] of heights) {
      if (!card.querySelector('[data-sample]')) errors.push(card.dataset.demo + ' missing preview')
      if (Math.abs(card.getBoundingClientRect().height - height) > 2)
        errors.push(card.dataset.demo + ' shifted after mounting')
    }
    return { errors, count: entries.length }
  })
  assert.deepEqual(registry.errors, [])
  assert.equal(await page.locator('[data-demo]').count(), registry.count)
  await input.fill('grow-cascader')
  assert.equal(await page.locator('[data-demo]:visible').count(), 1)
  await input.fill('找不到这个名字')
  await page.locator('#emptyGallery grow-button').click()
  assert.equal(await page.locator('[data-demo]:visible').count(), registry.count)
  await page.locator('[data-filter="表单"]').click()
  const card = page.locator('[data-demo="textarea"]')
  await card.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const initial = (await card.boundingBox()).y
  await card.locator('grow-button[variant=link]').click()
  await page.locator('[data-detail]').waitFor()
  await page.locator('[data-back]').click()
  await page.locator('[data-filter="表单"][aria-pressed=true]').waitFor()
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  )
  assert.ok(
    Math.abs((await card.boundingBox()).y - initial) < 12,
    'return to the card that opened the detail view'
  )
  await page.locator('[data-filter="选择"]').click()
  await page.locator('[data-demo=cascader] grow-button[variant=link]').click()
  await page.locator('[data-detail] [data-sample] grow-cascader').waitFor()
  await page.locator('[data-example-head] grow-button').click()
  await page.locator('h2#cascader').waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.id), 'cascader')
  await page.goto(base + '#components?group=' + encodeURIComponent('动效'))
  await page.locator('[data-filters]').waitFor()
  assert.equal(await page.locator('[data-demo=sortable]').isVisible(), true)
  assert.equal(await page.locator('[data-demo=search]').isVisible(), false)
  await page.setViewportSize({ width: 320, height: 612 })
  await page.locator('[data-overflow] [data-filters]').waitFor()
  const track = page.locator('[data-filters]')
  await track.evaluate((el) => (el.scrollLeft = 0))
  // Native scrolling can stop with only the first letter of a label visible.
  for (const group of ['移动', '媒体', '导航', '表单']) {
    const button = track.locator('[data-filter="' + group + '"] button')
    await button.focus()
    const rail = await track.boundingBox()
    const item = await button.boundingBox()
    assert.ok(
      item.x >= rail.x + 8 && item.x + item.width <= rail.x + rail.width - 8,
      group + ' fully visible on focus'
    )
  }
}
