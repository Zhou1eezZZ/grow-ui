import assert from 'node:assert/strict'

export async function testPickers(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await import('./pickers.js')
    document.body.innerHTML = `
      <form id="travel">
        <fieldset style="width:230px;min-width:0;display:grid;gap:14px">
          <grow-calendar id="stay" label="入住日期" name="stay" mode="range" required
            min="2028-02-01" max="2028-04-30" month="2028-02"></grow-calendar>
          <grow-range id="price" name="price" label="房价" prefix="¥" min="0" max="1000" step="10" value="200,800"></grow-range>
          <grow-color-picker id="ink" name="ink" label="颜色" value="#abc"></grow-color-picker>
          <grow-password id="pass" name="example" label="示例密码" strength minlength="8" required></grow-password>
          <grow-autocomplete id="city" label="目的地" name="city" clearable required>
            <option value="西安">西安</option><option disabled>西宁</option><option>西双版纳</option>
          </grow-autocomplete>
          <button type="submit">预览</button>
        </fieldset>
      </form>`
    window.changes = []
    const form = document.querySelector('form')
    for (const type of ['input', 'change', 'grow-copy', 'grow-select', 'grow-visibility', 'submit']) {
      form.addEventListener(type, (e) => {
        if (type === 'submit') e.preventDefault()
        if (e.composed || type === 'submit') window.changes.push([type, e.target.id, e.detail])
      })
    }
  })
  const events = () => page.evaluate(() => window.changes.splice(0))
  const id = (key) => page.locator('#' + key)
  const form = id('travel')
  const values = () => form.evaluate((f) => Object.fromEntries(new FormData(f)))
  const initial = await values()
  assert.deepEqual(initial, { price: '200,800', ink: '#AABBCC', example: '', city: '' })

  const calendar = id('stay')
  const day = (date) => calendar.locator('[data-date="' + date + '"]')
  const month = () => calendar.evaluate((el) => el.month)
  const focusedDay = () => calendar.evaluate((el) => el.shadowRoot.activeElement?.dataset.date)
  assert.equal(await calendar.getByRole('gridcell').count(), 42)
  await calendar.getByRole('button', { name: '选择月份' }).click()
  assert.equal(await calendar.evaluate((el) => el.view), 'months')
  await page.keyboard.press('Escape')
  assert.equal(await calendar.evaluate((el) => el.view), 'days')
  assert.deepEqual(await events(), [])
  assert.ok(await calendar.getByRole('button', { name: '上个月' }).isDisabled())
  assert.equal(await calendar.evaluate((el) => el.validity.valueMissing), true)
  await day('2028-02-28').click()
  assert.deepEqual(await calendar.evaluate((el) => [el.start, el.end, el.complete, el.value, el.days]), [
    '2028-02-28',
    '',
    false,
    '2028-02-28',
    0
  ])
  assert.equal((await values()).stay, undefined)
  assert.deepEqual(
    (await events()).map((event) => event[0]),
    ['input']
  )
  await page.keyboard.press('ArrowRight')
  assert.equal(await focusedDay(), '2028-02-29')
  await page.keyboard.press('ArrowRight')
  assert.equal(await focusedDay(), '2028-03-01')
  assert.equal(await month(), '2028-03')
  await page.keyboard.press('Enter')
  assert.equal((await values()).stay, '2028-02-28/2028-03-01')
  const committed = await events()
  assert.deepEqual(
    committed.map((row) => row[0]),
    ['input', 'change']
  )
  assert.deepEqual(committed[1][2], {
    start: '2028-02-28',
    end: '2028-03-01',
    days: 2,
    complete: true,
    value: '2028-02-28/2028-03-01'
  })
  await day('2028-03-17').click()
  await day('2028-03-12').click()
  assert.deepEqual(await calendar.evaluate((el) => [el.start, el.end, el.days]), [
    '2028-03-12',
    '2028-03-17',
    5
  ])
  await day('2028-03-31').press('PageDown')
  assert.equal(await month(), '2028-04')
  assert.equal(await focusedDay(), '2028-04-30')
  assert.ok(await calendar.getByRole('button', { name: '下个月' }).isDisabled())
  await page.keyboard.press('ArrowRight')
  assert.equal(await focusedDay(), '2028-04-30')
  await calendar.getByRole('button', { name: '清空' }).click()
  assert.equal(await calendar.evaluate((el) => el.value), '')
  assert.deepEqual(
    await calendar.evaluate((el) => {
      el.mode = 'single'
      el.value = '2028-02-29'
      const valid = el.value
      el.value = '2028-02-30'
      const invalid = el.value
      el.mode = 'range'
      el.value = '2028-03-11/2028-03-13'
      return [valid, invalid, el.days]
    }),
    ['2028-02-29', '', 2]
  )
  await events()

  const range = id('price')
  const low = range.getByRole('slider', { name: '下限' })
  const high = range.getByRole('slider', { name: '上限' })
  await low.press('ArrowRight')
  assert.equal(await range.evaluate((el) => el.low), 210)
  await high.press('Home')
  assert.deepEqual(await range.evaluate((el) => el.values), [210, 210])
  await high.press('End')
  assert.deepEqual(await range.evaluate((el) => el.values), [210, 1000])
  await range.evaluate((el) => {
    el.values = [200, 800]
  })
  await events()
  const rail = range.locator('[part=rail]')
  await rail.scrollIntoViewIfNeeded()
  const rect = await rail.boundingBox()
  const point = (fraction) => [rect.x + 11 + fraction * (rect.width - 22), rect.y + 22]
  await page.mouse.click(...point(0.4))
  assert.equal((await values()).price, '400,800')
  assert.deepEqual(
    (await events()).map((row) => row[0]),
    ['input', 'change']
  )
  await page.mouse.move(...point(0.8))
  await page.mouse.down()
  await page.mouse.move(...point(0.58), { steps: 6 })
  await page.keyboard.press('Escape')
  await page.mouse.up()
  assert.deepEqual(await range.evaluate((el) => el.values), [400, 800])
  assert.ok((await events()).every((row) => row[0] === 'input'))
  await page.mouse.move(...point(0.4))
  await page.mouse.down()
  await page.mouse.move(...point(0.96), { steps: 18 })
  await page.mouse.up()
  assert.deepEqual(await range.evaluate((el) => el.values), [800, 800])
  assert.equal((await events()).filter((row) => row[0] === 'change').length, 1)
  assert.deepEqual(
    await range.evaluate((el) => {
      el.min = -1
      el.step = 0.1
      el.max = 1
      el.values = [0.31, -0.47]
      const pair = el.values
      el.min = 0
      el.step = 10
      el.max = 1000
      return pair
    }),
    [-0.5, 0.3]
  )

  const color = id('ink')
  const hex = color.locator('input[type=text]')
  await hex.fill('f0a')
  await hex.blur()
  assert.equal((await values()).ink, '#FF00AA')
  await hex.fill('wrong')
  assert.equal(await color.evaluate((el) => el.validity.patternMismatch), true)
  await color.getByRole('button', { name: '#56AEFF' }).click()
  assert.equal(await color.evaluate((el) => el.value), '#56AEFF')
  await events()
  // Keep the user's real clipboard untouched in this test.
  const copy = await color.evaluate(async (el) => {
    const results = []
    try {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (v) => {
            results.push(v)
          }
        }
      })
      const ok = await el.copy()
      navigator.clipboard.writeText = async () => {
        throw Error('denied')
      }
      const denied = await el.copy()
      const c = el.shadowRoot.querySelector('input[type=text]')
      return [results, ok, denied, c.selectionEnd - c.selectionStart]
    } finally {
      delete navigator.clipboard
    }
  })
  assert.deepEqual(copy, [['#56AEFF'], true, false, 7])
  assert.equal((await events()).filter((row) => row[0] === 'grow-copy').length, 1)

  const pass = id('pass')
  const password = pass.locator('input')
  await password.fill('Example-only-2048')
  await password.evaluate((el) => el.setSelectionRange(2, 7))
  await pass.getByRole('button', { name: '显示密码' }).click()
  assert.deepEqual(
    await pass.evaluate((el) => {
      const c = el.shadowRoot.querySelector('input')
      return [c.type, el.visible, el.score, c.selectionStart, c.selectionEnd, el.hasAttribute('value')]
    }),
    ['text', true, 4, 2, 7, false]
  )
  await pass.getByRole('button', { name: '隐藏密码' }).click()
  assert.equal(await password.getAttribute('type'), 'password')
  assert.equal((await events()).filter((row) => row[0] === 'grow-visibility').length, 2)

  const auto = id('city')
  const destination = auto.getByRole('combobox')
  // WebKit can focus an off-screen input without scrolling it into view.
  // The shared flyout intentionally closes if its anchor is outside the viewport.
  await destination.scrollIntoViewIfNeeded()
  await destination.focus()
  await destination.evaluate((el) => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    el.value = '西'
    el.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, isComposing: true }))
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
  })
  assert.equal(await auto.evaluate((el) => el.open), false)
  await destination.evaluate((el) =>
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
  )
  assert.equal(await auto.getByRole('option').count(), 3)
  assert.equal(await destination.getAttribute('aria-expanded'), 'true')
  await events()
  await destination.press('ArrowDown')
  await destination.press('ArrowDown')
  await destination.press('Enter')
  assert.equal(await auto.evaluate((el) => el.value), '西双版纳')
  await destination.blur()
  assert.deepEqual(
    (await events()).map((e) => e[0]),
    ['input', 'change', 'grow-select']
  )
  await destination.fill('自由输入')
  assert.equal(await auto.locator('[part=empty]').isVisible(), true)
  await destination.press('Escape')
  assert.equal(await auto.evaluate((el) => el.open), false)
  assert.equal((await values()).city, '自由输入')
  await auto.evaluate((el) => {
    el.options = ['厦门', { label: '西安', value: '西安', description: 'Xian' }]
  })
  await destination.fill('xian')
  assert.equal(await auto.getByRole('option').count(), 1)
  await auto.getByRole('option').first().click()
  assert.equal((await values()).city, '西安')
  await auto.getByRole('button', { name: '清空输入' }).click()
  assert.equal(await auto.evaluate((el) => el.value), '')
  await events()
  await pass.evaluate((el) => {
    el.visible = true
  })
  await form.evaluate((f) => f.reset())
  assert.equal(await pass.evaluate((el) => el.visible), false)
  assert.equal(await auto.evaluate((el) => el.open), false)
  assert.deepEqual(await values(), initial)
  assert.deepEqual(await events(), [])
  await page.locator('fieldset').evaluate((el) => {
    el.disabled = true
  })
  assert.deepEqual(await values(), {})
  assert.equal(await destination.isDisabled(), true)
  await page.locator('fieldset').evaluate((el) => {
    el.disabled = false
  })
  assert.deepEqual(await values(), initial)
  assert.deepEqual(
    await form.evaluate((el) =>
      [...el.querySelectorAll('fieldset>*')].filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => c.id)
    ),
    []
  )
}
