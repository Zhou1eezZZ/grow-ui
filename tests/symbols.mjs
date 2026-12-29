import assert from 'node:assert/strict'

export async function testSymbols(page, base) {
  await page.goto(base + 'fixture.html')
  const result = await page.evaluate(async () => {
    const { GrowIcon, iconNames } = await import('./grow-ui.js')
    document.body.innerHTML = '<grow-icon name="cart" label="购物车" animated></grow-icon>'
    const icon = document.querySelector('grow-icon')
    const path = icon.shadowRoot.querySelector('path')
    const empty = !path.getAttribute('d')
    const { symbolNames } = await import('./symbols.js')
    const original = path.getAttribute('d')
    const count = GrowIcon.names.length
    const defects = []
    for (const name of GrowIcon.names) {
      icon.name = name
      for (const line of icon.shadowRoot.querySelectorAll('path')) {
        if (!line.getAttribute('d')) continue
        const box = line.getBBox()
        if (
          line.getTotalLength() <= 0 ||
          box.x < -0.1 ||
          box.y < -0.1 ||
          box.x + box.width > 24.1 ||
          box.y + box.height > 24.1
        )
          defects.push(name)
      }
    }
    GrowIcon.register({ cart: ['M0 0h1'], 'orbit-marker': ['M2 12h20', 'M12 2v20'] })
    icon.name = 'cart'
    const same = original === path.getAttribute('d')
    icon.name = 'orbit-marker'
    return [
      empty,
      !!original,
      iconNames.length,
      symbolNames.length,
      count,
      defects,
      same,
      path.getAttribute('d')
    ]
  })
  assert.deepEqual(result, [true, true, 36, 48, 84, [], true, 'M2 12h20'])
  await page.goto(base + 'bare.html')
  await page.evaluate(async () => {
    document.body.innerHTML = '<grow-icon name="clock"></grow-icon>'
    await import('./auto.js')
    await customElements.whenDefined('grow-icon')
  })
  await page.waitForFunction(() =>
    document.querySelector('grow-icon').shadowRoot.querySelector('path').getAttribute('d')
  )
  await page.goto(base + '#components/icon')
  const panel = page.locator('#glyphCode')
  await panel.waitFor()
  assert.match(await panel.evaluate((e) => e.code), /size="24"/)
  const items = page.locator('[data-glyph]:visible')
  assert.equal(await items.count(), 84)
  const filter = page.locator('#glyphFilter input')
  await filter.fill('购物车')
  assert.equal(await items.count(), 1)
  await items.first().click()
  await page.locator('#glyphTone').click()
  await page.locator('#glyphSize').getByRole('radio', { name: '16' }).click()
  const code = await panel.evaluate((e) => e.code)
  assert.ok(
    code.includes('symbols.js') && code.includes('name="cart" size="16"') && !code.includes('duotone')
  )
  await filter.fill('nothing-found')
  assert.ok(await panel.isHidden())
  await filter.fill('heart')
  assert.match(await panel.evaluate((e) => e.code), /icon\.js/)
}
