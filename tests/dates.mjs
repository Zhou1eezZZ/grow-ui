import assert from 'node:assert/strict'

export async function testDates(page, base) {
  // Each entry can be deployed alone. Whichever loads first must own the
  // calendar constructor, including when custom elements upgrade existing HTML.
  for (const first of ['forms', 'pickers']) {
    await page.goto(base + 'fixture.html')
    const loaded = await page.evaluate(async (first) => {
      document.body.innerHTML =
        '<grow-date-picker label="日期"></grow-date-picker><grow-calendar></grow-calendar>'
      const field = document.querySelector('grow-date-picker')
      const cal = document.querySelector('grow-calendar')
      field.value = '2027-04-03'
      cal.value = '2027-04-03'
      const api = await import('./' + first + '.js')
      const type = customElements.get('grow-calendar')
      const independent =
        !!type &&
        cal instanceof type &&
        (first === 'forms' ? field instanceof api.GrowDatePicker : !customElements.get('grow-date-picker'))
      const other = await import('./' + (first === 'forms' ? 'pickers' : 'forms') + '.js')
      field.showPicker()
      const inside = field.shadowRoot.querySelector('grow-calendar')
      return [
        independent,
        type === (api.GrowCalendar ?? other.GrowCalendar),
        inside instanceof type,
        field.value,
        cal.value,
        inside?.value
      ]
    }, first)
    assert.deepEqual(loaded, [true, true, true, '2027-04-03', '2027-04-03', '2027-04-03'])
  }

  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await import('./forms.js')
    document.body.innerHTML = `
      <main style="max-width:340px">
        <form id="profile">
          <fieldset style="display:grid;gap:12px;min-width:0">
            <grow-date-picker id="birth" name="birth" label="纪念日" value="2020-02-29" required></grow-date-picker>
            <grow-date-picker id="stay" name="stay" mode="range" label="出行" value="2027-03-12/2027-03-15"></grow-date-picker>
          </fieldset>
          <button type="button" id="outside" style="position:fixed;top:10px;right:22px">下一步</button>
        </form>
        <grow-calendar id="inline" label="独立月历" value="2027-02-14"></grow-calendar>
      </main>`
    window.dateEvents = []
    document.addEventListener('submit', (e) => {
      e.preventDefault()
      window.dateEvents.push('submit')
    })
    for (const type of ['input', 'change'])
      document.addEventListener(type, (e) => {
        window.dateEvents.push([type, e.target.id, e.target.value, e.composed && e.bubbles])
      })
  })
  const field = page.locator('#birth')
  const range = page.locator('#stay')
  const inline = page.locator('#inline')
  const popup = field.locator('grow-calendar')
  const trigger = field.getByRole('combobox', { name: '纪念日' })
  const name = (root, caption) =>
    root.getByRole('button', { name: caption, exact: !['选择年份', '选择月份'].includes(caption) })
  const date = (root, value) => root.locator('[data-date="' + value + '"]')
  const events = () => page.evaluate(() => window.dateEvents.splice(0))
  const data = () => page.locator('#profile').evaluate((el) => Object.fromEntries(new FormData(el)))
  const initial = { birth: '2020-02-29', stay: '2027-03-12/2027-03-15' }
  const open = () => field.evaluate((el) => el.open)
  assert.deepEqual(await data(), initial)
  assert.equal(await page.locator('input[type=date]').count(), 0)
  assert.equal(await popup.count(), 0, 'Calendar is built only on first open')

  await trigger.press('ArrowDown')
  assert.ok(await open())
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
  assert.equal(await field.getByRole('dialog').count(), 1)
  assert.equal(await popup.getByRole('gridcell').count(), 42)
  assert.equal(await popup.evaluate((el) => el.shadowRoot.activeElement?.dataset.date), '2020-02-29')
  assert.ok(await popup.evaluate((el) => el.shadowRoot.activeElement.matches(':focus-visible')))
  assert.equal(await page.locator('input[type=date]').count(), 0)
  await name(popup, '选择年份').click()
  const selected = await popup.locator('[data-year]').first().getAttribute('data-year')
  await name(popup, '前 12 年').click()
  assert.equal(
    Number(await popup.locator('[data-year]').first().getAttribute('data-year')),
    Number(selected) - 12
  )
  const jump = popup.getByRole('textbox', { name: '输入年份' })
  await jump.fill('0000')
  await jump.press('Enter')
  assert.equal(await jump.getAttribute('aria-invalid'), 'true')
  await jump.fill('1996')
  await jump.press('Enter')
  assert.equal(await popup.evaluate((el) => el.view), 'months')
  assert.equal(await popup.locator('[data-month]').count(), 12)
  await popup.locator('[data-month="1996-02"]').click()
  assert.ok(await date(popup, '1996-02-29').isEnabled())
  assert.deepEqual(await events(), [])
  await page.keyboard.press('Escape')
  assert.equal(await open(), false)
  assert.ok(await trigger.evaluate((el) => el === el.getRootNode().activeElement))
  assert.deepEqual(await data(), initial)
  assert.deepEqual(await events(), [])

  await trigger.click()
  await name(popup, '选择年份').click()
  await jump.fill('1970')
  await name(popup, '前往').click()
  await popup.locator('[data-month="1970-01"]').click()
  await date(popup, '1970-01-01').click()
  assert.equal(
    await field.locator('[part=frame]').evaluate((el) => getComputedStyle(el).outlineStyle),
    'none'
  )
  assert.deepEqual(await field.evaluate((el) => [el.open, el.valueAsNumber, el.valueAsDate.toISOString()]), [
    false,
    0,
    '1970-01-01T00:00:00.000Z'
  ])
  assert.deepEqual(await events(), [
    ['input', 'birth', '1970-01-01', true],
    ['change', 'birth', '1970-01-01', true]
  ])

  await trigger.click()
  await name(popup, '选择月份').click()
  await name(popup, '上一年').click()
  await popup.locator('[data-month="1969-12"]').click()
  assert.equal(await popup.evaluate((el) => el.month), '1969-12')
  await name(field, '取消').click()
  assert.equal(await open(), false)
  assert.deepEqual(await events(), [])
  assert.equal((await data()).birth, '1970-01-01')

  await range.getByRole('combobox').click()
  await date(range, '2027-03-30').click()
  assert.equal((await data()).stay, initial.stay)
  assert.deepEqual(await events(), [])
  await page.locator('#outside').click()
  assert.equal(await range.evaluate((el) => el.open), false)
  assert.equal((await data()).stay, initial.stay)
  await range.getByRole('combobox').click()
  await date(range, '2027-03-30').click()
  await name(range, '下个月').click()
  await date(range, '2027-04-03').click()
  assert.deepEqual(await range.evaluate((el) => [el.start, el.end, el.days, el.complete]), [
    '2027-03-30',
    '2027-04-03',
    4,
    true
  ])
  assert.deepEqual(await events(), [
    ['input', 'stay', '2027-03-30/2027-04-03', true],
    ['change', 'stay', '2027-03-30/2027-04-03', true]
  ])
  assert.deepEqual(
    await range.evaluate((el) => {
      el.stepUp()
      const shifted = el.value
      el.valueAsDate = new Date('2028-03-10T00:00:00Z')
      return [shifted, el.value, el.days]
    }),
    ['2027-03-31/2027-04-04', '2028-03-10/2028-03-14', 4]
  )

  assert.deepEqual(
    await field.evaluate((el) => {
      el.min = '2028-02-01'
      el.max = '2028-02-29'
      el.step = '2'
      el.value = '2028-02-02'
      const mismatch = el.validity.stepMismatch
      el.valueAsNumber = Date.UTC(2028, 1, 3)
      el.stepUp(2)
      return [mismatch, el.value, el.checkValidity()]
    }),
    [true, '2028-02-07', true]
  )
  await field.evaluate((el) => el.showPicker())
  assert.ok(await date(popup, '2028-02-08').isDisabled())
  assert.ok(await date(popup, '2028-02-09').isEnabled())
  await page.keyboard.press('ArrowRight')
  assert.equal(await popup.evaluate((el) => el.shadowRoot.activeElement.dataset.date), '2028-02-09')
  await name(popup, '选择月份').click()
  assert.equal(await popup.locator('[data-month]:enabled').count(), 1)
  await name(popup, '选择年份').click()
  assert.equal(await popup.locator('[data-year]:enabled').count(), 1)
  await field.evaluate((el) => {
    el.readOnly = true
    el.showPicker()
  })
  assert.equal(await open(), false)
  await field.evaluate((el) => {
    el.readOnly = false
    el.showPicker()
    el.closest('fieldset').disabled = true
  })
  assert.equal(await open(), false)
  assert.deepEqual(await data(), {})
  await field.evaluate((el) => {
    el.closest('fieldset').disabled = false
    el.removeAttribute('min')
    el.removeAttribute('max')
    el.removeAttribute('step')
    el.showPicker()
    el.form.reset()
  })
  assert.deepEqual(await data(), initial)
  assert.deepEqual(await events(), [])
  assert.equal(await open(), false)
  await name(field, '清空日期').click()
  assert.ok(await field.evaluate((el) => el.validity.valueMissing))
  await events()

  // A month/year change is navigation only. The current date is local, not
  // derived from a UTC midnight that can fall on a different calendar day.
  await name(inline, '选择年份').click()
  await inline.locator('[data-year="2028"]').press('Enter')
  await inline.locator('[data-month="2028-03"]').press('Enter')
  assert.equal(await inline.evaluate((el) => el.month), '2028-03')
  await name(inline, '今天').click()
  const today = await page.evaluate(() => {
    const now = new Date()
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('-')
  })
  assert.equal(await inline.evaluate((el) => el.shadowRoot.activeElement.dataset.date), today)
  assert.equal(await inline.evaluate((el) => el.value), '2027-02-14')
  assert.deepEqual(await events(), [])

  const viewport = page.viewportSize()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  try {
    await page.setViewportSize({ width: 320, height: 480 })
    await field.evaluate((el) => {
      const frame = el.parentElement
      frame.style.cssText =
        'position:fixed;inset:auto 8px 12px auto;width:220px;overflow:hidden;transform:translateZ(0);padding:0;border:0'
      el.nextElementSibling.hidden = true
      el.style.setProperty('--grow-safe-top', '42px')
      el.style.setProperty('--grow-safe-bottom', '20px')
    })
    await trigger.click()
    const panel = field.getByRole('dialog')
    await panel.waitFor()
    assert.ok(
      await panel.evaluate((node) => {
        const box = node.getBoundingClientRect()
        return (
          box.left >= 15 &&
          box.right <= innerWidth - 15 &&
          box.top >= 57 &&
          box.bottom <= innerHeight - 35 &&
          node.getAnimations().length === 0
        )
      })
    )
    await page.setViewportSize({ width: 320, height: 320 })
    await page.waitForFunction(() => {
      const panel = document.getElementById('birth').shadowRoot.getElementById('date-panel')
      return panel.getBoundingClientRect().bottom <= innerHeight - 35
    })
    assert.ok(
      await name(field, '取消').evaluate((button) => {
        const r = button.getBoundingClientRect()
        return r.top >= 57 && r.bottom <= innerHeight - 35
      })
    )
    await name(field, '取消').click()
    assert.equal(await open(), false)
  } finally {
    if (viewport) await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: null })
  }
  await testShrinkingViewport(page.context().browser(), base)
}

// A virtual keyboard can hide the trigger while the editor in the floating
// layer still fits. Exercise both a nested calendar input and a search field.
async function testShrinkingViewport(browser, base) {
  const full = { width: 320, height: 612 }
  const phone = await browser.newPage({ viewport: full, hasTouch: true, reducedMotion: 'reduce' })
  phone.setDefaultTimeout(6500)
  const errors = []
  phone.on('pageerror', (error) => errors.push(error.message))
  async function shrink(input) {
    await input.tap()
    await phone.setViewportSize({ width: 320, height: 355 })
    await phone.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    )
    assert.ok(
      await input.evaluate((node) => {
        const r = node.getBoundingClientRect()
        return node.matches(':focus') && r.top >= 0 && r.bottom <= innerHeight
      }),
      'the active popup editor remains on screen'
    )
  }
  try {
    await phone.goto(base + '#components/date-picker')
    const date = phone.locator('[data-full] grow-date-picker').first()
    await date.getByRole('combobox').tap()
    await date.locator('[part=year-trigger]').tap()
    const year = date.locator('[part=year-input]')
    await shrink(year)
    await phone.keyboard.type('2011')
    assert.equal(await year.inputValue(), '2011')
    await phone.setViewportSize(full)
    await phone.keyboard.press('Enter')
    await date.locator('[part=choice]').nth(8).tap()
    await date.locator('[data-date^="2011-"]').first().waitFor()
    await phone.keyboard.press('Escape')
    assert.ok(await date.getByRole('combobox').evaluate((el) => el.matches(':focus')))

    await phone.goto(base + '#components/cascader')
    const region = phone.locator('[data-full] grow-cascader').first()
    await region.locator('[part=trigger]').tap()
    const search = region.locator('[part=search]')
    await shrink(search)
    await search.fill('浙江 杭州 滨江')
    await phone.keyboard.press('Enter')
    assert.equal(await region.evaluate((el) => el.value), 'binjiang')
    await phone.setViewportSize(full)
    await region.locator('[part=trigger]').tap()
    await region.locator('[part=search]').tap()
    await phone.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await region.locator('[part=panel]').first().waitFor({ state: 'hidden' })
    assert.deepEqual(errors, [])
  } finally {
    await phone.close()
  }
}
