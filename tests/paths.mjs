import assert from 'node:assert/strict'
export async function testPaths(page, base) {
  await page.goto(base + 'fixture.html')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(async () => {
    await Promise.all([import('./choices.js'), import('./flyouts.js')])
    const opts = Array.from({ length: 28 }, (_, i) => ({
      value: 'p' + i,
      label: '省份' + i,
      children: [
        {
          value: 'c' + i,
          label: '城市' + i,
          children: Array.from({ length: 43 }, (_, j) => ({ value: 'l' + j, label: '辖区' + j }))
        }
      ]
    }))
    const popup = document.createElement('grow-dialog')
    popup.heading = '编辑地址'
    popup.innerHTML =
      '<form><div style="height:156px"></div><grow-cascader label="地区" name="city" searchable></grow-cascader><div style="height:1160px"></div></form>'
    document.body.append(popup)
    const el = popup.querySelector('grow-cascader')
    el.options = opts
    el.path = ['p25', 'c25', 'l35']
    popup.showModal()
    el.show()
    window.caseState = { el, popup, opts }
    el.addEventListener('grow-close', () => {
      caseState.form = new FormData(el.form).get('city')
    })
  })
  const place = page.locator('grow-cascader')
  const panels = place.locator('[part=panel]')
  await panels.nth(2).waitFor()
  const positions = () =>
    place.evaluate((el) => {
      const root = el.shadowRoot
      const { bottom } = root.querySelector('[part=trigger]').getBoundingClientRect()
      const { top } = root.querySelector('[part=panel]').getBoundingClientRect()
      const leaf = root.querySelector('[aria-checked=true]').getBoundingClientRect()
      const last = [...root.querySelectorAll('[part=panel]')].at(-1).getBoundingClientRect()
      return [Math.abs(top - bottom - 8) < 1, leaf.y >= last.y && leaf.bottom <= last.bottom + 1]
    })
  assert.deepEqual(await positions(), [true, true])
  await page.evaluate(() => {
    caseState.popup.shadowRoot.querySelector('section').scrollTop = 92
  })
  await page.waitForFunction(() => {
    const root = caseState.el.shadowRoot
    return (
      Math.abs(
        root.querySelector('[part=panel]').getBoundingClientRect().top -
          root.querySelector('[part=trigger]').getBoundingClientRect().bottom -
          8
      ) < 1
    )
  })
  assert.deepEqual(await positions(), [true, true])
  const search = place.locator('[part=search]')
  await search.fill('省份25 城市25 辖区32')
  await page.setViewportSize({ width: 375, height: 634 })
  await page.waitForFunction(
    () => caseState.el.shadowRoot.querySelector('input') === caseState.el.shadowRoot.activeElement
  )
  await place.evaluate((el) => {
    el.options = structuredClone(el.options)
  })
  assert.equal(await search.inputValue(), '省份25 城市25 辖区32')
  await search.press('Enter')
  assert.deepEqual(await page.evaluate(() => [caseState.el.path, caseState.form, caseState.popup.open]), [
    ['p25', 'c25', 'l32'],
    'l32',
    true
  ])
  await page.evaluate(() => {
    caseState.popup.close()
    document.body.innerHTML =
      '<grow-popover label="设置"><grow-cascader label="出发城市" searchable></grow-cascader></grow-popover>'
    const popup = document.querySelector('grow-popover')
    const area = popup.querySelector('grow-cascader')
    area.options = [{ label: '满额', children: [{ label: '不可选', disabled: true }] }, '直接选择']
    popup.show()
    area.show(true)
  })
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  assert.ok(await place.locator('[part=back]').evaluate((el) => el.matches(':focus')))
  await page.keyboard.press('ArrowLeft')
  assert.equal(await panels.locator('[part=back]').count(), 0)
  await page.keyboard.press('Escape')
  assert.deepEqual(
    await page.evaluate(() => [
      document.querySelector('grow-popover').open,
      document.querySelector('grow-cascader').open
    ]),
    [true, false]
  )
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('grow-popover').evaluate((el) => el.open), false)
}
