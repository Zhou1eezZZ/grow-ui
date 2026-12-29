import assert from 'node:assert/strict'

// Keep focus where it belongs. Pointer activation must not leave a keyboard
// ring around the group. Direction-key navigation must still mark its target.
async function interactions(page, base, touch) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await Promise.all([import('./forms.js'), import('./choices.js'), import('./pickers.js')])
    document.body.innerHTML = `
      <grow-segmented label="时间" value="day">
       <grow-option value="day">日</grow-option><grow-option value="week">周</grow-option><grow-option value="month">月</grow-option>
      </grow-segmented>
      <grow-slider label="音量" value="40"></grow-slider>
      <grow-select label="喜欢" options='["红","蓝"]'></grow-select>
      <grow-date-picker label="选择" value="2024-02-14"></grow-date-picker>`
  })
  const q = (s) => page.locator(s).first()
  const click = (el) => (touch ? el.tap() : el.click())
  const ring = async (s) =>
    q(s).evaluate((el) => {
      const style = getComputedStyle(el)
      return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
    })
  const week = 'grow-option[value=week] button'
  const month = 'grow-option[value=month] button'
  await click(q(week))
  assert.equal(await q(week).getAttribute('aria-checked'), 'true')
  assert.equal(await ring('grow-segmented'), false)
  assert.equal(await ring(week), false)
  await q(week).press('ArrowRight')
  assert.equal(await q(month).getAttribute('aria-checked'), 'true')
  assert.equal(await ring(month), true)
  await click(q(month))
  assert.equal(await ring(month), false)
  // A temporarily hidden choice cannot own the checked state or keyboard stop.
  const day = 'grow-option[value=day] button'
  await q('grow-option[value=month]').evaluate((el) => (el.hidden = true))
  assert.equal(await q(day).getAttribute('aria-checked'), 'true')
  await q(week).click()
  await q(week).press('ArrowRight')
  assert.ok(await q(day).evaluate((el) => el.matches(':focus')))
  assert.equal(await q('grow-segmented').evaluate((el) => el.value), 'day')
  await q(day).press('Alt+ArrowRight')
  assert.equal(await q('grow-segmented').evaluate((el) => el.value), 'day')
  assert.equal(await ring('grow-segmented'), false)
  await click(q('grow-slider input'))
  assert.equal(await ring('grow-slider input'), false)
  await q('grow-slider input').press('ArrowRight')
  assert.equal(await ring('grow-slider input'), true)
  await click(q('grow-slider input'))
  assert.equal(await ring('grow-slider input'), false)
  await click(q('grow-select [part=trigger]'))
  await click(q('grow-select [part=item]'))
  assert.equal(await ring('grow-select [part=trigger]'), false)
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector('grow-select').shadowRoot.querySelector('[part=frame]'))
        .boxShadow === 'none'
  )
  await click(q('grow-date-picker [part=control]'))
  await click(q('grow-date-picker [data-date="2024-02-18"]'))
  assert.equal(await ring('grow-date-picker [part=control]'), false)
  assert.equal(await ring('grow-date-picker [part=frame]'), false)
  await q('grow-date-picker [part=control]').press('ArrowDown')
  await q('grow-calendar [data-date="2024-02-18"]').waitFor()
  await page.keyboard.press('ArrowRight')
  assert.equal(await ring('grow-calendar [data-date="2024-02-19"]'), true)
  await page.keyboard.press('Escape')
}
export const testFocus = (page, base) => interactions(page, base, false)
export const testFocusTouch = (page, base) => interactions(page, base, true)
