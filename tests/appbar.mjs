import assert from 'node:assert/strict'

export async function testAppbar(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await import('./appbar.js')
    document.body.innerHTML = `<main style="max-width:340px">
      <grow-nav-bar id="header" heading="我的歌单" back safe>
        <grow-button slot="end" variant="ghost">编辑歌单</grow-button>
      </grow-nav-bar>
      <section id="notes" style="height:250px;overflow:auto;border:1px solid transparent">
        <div style="height:325px">列表内容</div>
        <grow-button id="last" block>最后一行</grow-button>
        <grow-fab id="fab" label="添加记录"></grow-fab>
      </section>
      <grow-button id="opener">本地分享预览</grow-button>
      <grow-share-sheet id="share" heading="分享方式">山间清晨</grow-share-sheet>
      <form id="entry">
        <grow-keypad id="pad" name="amount" prefix="¥" label="金额" min="0.01" max="500"
          value="25.00" precision="2" done-label="记下" required></grow-keypad>
      </form>
    </main>`
    const actions = [
      { value: 'photo', label: '生成海报', icon: 'photo' },
      { value: 'send', label: '发送', disabled: true, icon: 'message' },
      { value: 'save', label: '保存书签', icon: 'save' }
    ]
    document.getElementById('fab').actions = actions
    const share = document.getElementById('share')
    share.setAttribute('actions', JSON.stringify(actions))
    document.getElementById('opener').addEventListener('click', () => share.showModal())
    window.actions = []
    for (const type of [
      'back',
      'activate',
      'toggle',
      'action',
      'cancel',
      'close',
      'done',
      'input',
      'change'
    ]) {
      document.body.addEventListener(type, (e) => {
        if (e.composed) window.actions.push([e.target.id, type, e.detail])
      })
    }
  })
  const id = (key) => page.locator('#' + key)
  const action = (key, name) => id(key).getByRole('button', { name, exact: true })
  const events = () => page.evaluate(() => window.actions.splice(0))
  const focus = (button) => button.evaluate((el) => el.getRootNode().activeElement === el)
  const centered = async () => {
    await page.waitForFunction(() => {
      const nav = document.getElementById('header')
      const title = nav.shadowRoot.querySelector('[part=title]')
      const h = nav.getBoundingClientRect(),
        t = title.getBoundingClientRect()
      const a = nav.shadowRoot.querySelector('[part=start]').getBoundingClientRect()
      const b = nav.shadowRoot.querySelector('[part=end]').getBoundingClientRect()
      const separate = (box) =>
        box.width === 0 || box.bottom <= t.top || box.right <= t.left || box.left >= t.right
      return Math.abs(h.left + h.width / 2 - t.left - t.width / 2) < 1 && separate(a) && separate(b)
    })
  }
  await centered()
  await action('header', '返回').click()
  assert.deepEqual(await events(), [['header', 'back', null]])
  await id('header').evaluate((el) => {
    el.style.width = '230px'
    el.heading = '一个非常长的标题，完整内容可供读屏与悬停查看'
    el.querySelector('[slot=end]').textContent = '确认所有更改'
  })
  await centered()
  assert.ok(
    await id('header')
      .locator('[part=title]')
      .evaluate((el) => el.scrollWidth > el.clientWidth)
  )
  await id('header').evaluate((el) => {
    el.disabled = true
    const button = document.createElement('button')
    button.slot = 'start'
    button.textContent = '取消'
    el.append(button)
    el.back = false
  })
  await centered()
  assert.ok(await action('header', '取消').isVisible())
  assert.equal(await action('header', '返回').count(), 0)

  // The floating trigger does not cover the last action at scroll end.
  await id('notes').evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  const first = action('fab', '添加记录')
  assert.ok(
    await page.evaluate(() => {
      const bottom = document.getElementById('last').getBoundingClientRect().bottom
      const trigger = document.getElementById('fab').shadowRoot.querySelector('button')
      return trigger.getBoundingClientRect().top >= bottom
    })
  )
  await first.press('Enter')
  assert.ok(await focus(action('fab', '生成海报')))
  await page.keyboard.press('ArrowDown')
  assert.ok(await focus(action('fab', '保存书签')))
  await page.keyboard.press('Escape')
  assert.ok(await focus(first))
  assert.deepEqual(
    (await events()).map((e) => [e[1], e[2].open]),
    [
      ['toggle', true],
      ['toggle', false]
    ]
  )
  await first.press('Space')
  await id('fab').evaluate((el) => el.addEventListener('action', (e) => e.preventDefault(), { once: true }))
  await action('fab', '生成海报').click()
  assert.equal(await id('fab').evaluate((el) => el.open), true)
  await action('fab', '保存书签').click()
  assert.equal(await id('fab').evaluate((el) => el.open), false)
  assert.deepEqual(
    (await events()).filter((e) => e[1] === 'action').map((e) => e[2].value),
    ['photo', 'save']
  )
  await first.click()
  await id('last').click()
  assert.equal(await id('fab').evaluate((el) => el.open), false)
  await id('fab').evaluate((el) => {
    el.actions = []
    el.click()
  })
  assert.equal((await events()).filter((e) => e[1] === 'activate').length, 1)

  const sheet = id('share'),
    opener = action('opener', '本地分享预览')
  const open = () => sheet.evaluate((el) => el.open)
  const locked = () => page.evaluate(() => document.documentElement.style.overflowY)
  await page.evaluate(() => document.documentElement.style.setProperty('overflow-y', 'auto', 'important'))
  await opener.press('Enter')
  assert.ok(await open())
  assert.equal(await locked(), 'hidden')
  const poster = action('share', '生成海报')
  assert.ok(await focus(poster))
  await page.keyboard.press('Shift+Tab')
  assert.ok(await focus(action('share', '取消')))
  await page.keyboard.press('Tab')
  assert.ok(await focus(poster))
  await page.keyboard.press('ArrowRight')
  assert.ok(await focus(action('share', '保存书签')))
  await sheet.evaluate((el) => el.addEventListener('action', (e) => e.preventDefault(), { once: true }))
  await page.keyboard.press('Enter')
  assert.ok(await open())
  await poster.click()
  assert.equal(await open(), false)
  assert.equal(await sheet.evaluate((el) => el.returnValue), 'photo')
  assert.ok(await focus(opener))
  assert.equal(await locked(), 'auto')
  assert.deepEqual(
    (await events()).map((e) => [e[1], e[2]?.value ?? e[2]?.returnValue]),
    [
      ['action', 'save'],
      ['action', 'photo'],
      ['close', 'photo']
    ]
  )
  await opener.press('Space')
  await sheet.evaluate((el) => el.addEventListener('cancel', (e) => e.preventDefault(), { once: true }))
  await page.keyboard.press('Escape')
  assert.equal(await open(), true)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.getElementById('share').open)
  assert.deepEqual(
    (await events()).map((e) => e[1]),
    ['cancel', 'cancel', 'close']
  )
  await opener.click()
  await page.mouse.click(5, 5)
  assert.equal(await open(), false)
  await sheet.evaluate((el) => {
    el.actions = [{ label: '<b>标签</b>', value: 'literal', icon: 'not-an-icon' }]
    el.show()
  })
  assert.equal(await sheet.locator('[part=item] b').count(), 0)
  await sheet.evaluate((el) => el.remove())
  assert.equal(await locked(), 'auto')
  await events()

  const pad = id('pad')
  const display = pad.getByRole('textbox', { name: '金额' })
  const read = () => pad.evaluate((el) => el.value)
  const data = () => id('entry').evaluate((el) => new FormData(el).get('amount'))
  const key = (name) => action('pad', name)
  assert.equal(await data(), '25.00')
  await key('清空').click()
  assert.equal(await read(), '')
  assert.equal(await pad.evaluate((el) => el.validity.valueMissing), true)
  assert.ok(await key('记下').isDisabled())
  for (const keyName of ['小数点', '0', '5']) await key(keyName).click()
  assert.equal(await read(), '0.05')
  await key('1').click()
  assert.equal(await read(), '0.05')
  await key('退格').click()
  await key('9').click()
  assert.equal(await data(), '0.09')
  await events()
  await pad.evaluate((el) => el.addEventListener('done', (e) => e.preventDefault(), { once: true }))
  await key('记下').click()
  assert.deepEqual(
    (await events()).map((row) => row[1]),
    ['done']
  )
  await key('记下').click()
  assert.deepEqual(
    (await events()).map((row) => row[1]),
    ['done', 'change']
  )
  await display.focus()
  await display.evaluate((el) => el.select())
  await page.keyboard.type('580')
  assert.equal(await read(), '580')
  assert.ok(await pad.evaluate((el) => el.validity.rangeOverflow))
  await page.keyboard.press('Escape')
  assert.equal(await read(), '0.09')
  await display.fill('18.25')
  await display.evaluate((el) => el.setSelectionRange(1, 2))
  await page.keyboard.press('7')
  assert.equal(await read(), '17.25')
  await page.keyboard.press('End')
  await page.keyboard.press('Backspace')
  await events()
  await page.keyboard.press('Enter')
  assert.equal(await data(), '17.2')
  assert.deepEqual(
    (await events()).map((row) => row[2]),
    [
      { value: '17.2', valueAsNumber: 17.2 },
      { value: '17.2', valueAsNumber: 17.2 }
    ]
  )
  await pad.evaluate((el) => {
    el.precision = 0
    el.clear()
    el.press('3')
    el.press('.')
    el.press('5')
  })
  assert.equal(await read(), '35')
  assert.equal(await key('小数点').count(), 0)
  await pad.evaluate((el) => {
    el.precision = 2
    el.form.reset()
  })
  assert.equal(await data(), '25.00')
  await pad.evaluate((el) => {
    el.disabled = true
    el.press('9')
  })
  assert.equal(await data(), null)
  assert.equal(await read(), '25.00')

  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 320, height: 520 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  try {
    await centered()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await id('fab').evaluate((el) => {
      el.actions = [{ value: 'a', label: '添加' }]
      el.show()
    })
    assert.equal(await id('fab').evaluate((el) => el.shadowRoot.getAnimations().length), 0)
  } finally {
    if (viewport) await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: null })
  }
}
