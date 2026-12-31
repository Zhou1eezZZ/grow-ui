import assert from 'node:assert/strict'

export async function testSidebar(page, base) {
  await page.goto(base + 'fixture.html')
  await page.setViewportSize({ width: 1320, height: 804 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(async () => {
    document.body.innerHTML = `<grow-sidebar label="相册导航" id="album" detail-label="拍摄参数">
      <button type="button" id="openInfo">详情</button>
      <button type="button" slot="detail" id="act">操作照片</button>
    </grow-sidebar>
    <button id="other">其他</button>`
    const el = document.getElementById('album')
    el.items = [
      { value: 'one', group: '我的相册', label: '最近看过', icon: 'book' },
      { value: 'two', group: '我的相册', label: '已经收藏', icon: 'heart' },
      { value: 'off', group: '工具', label: '暂不可用', disabled: true },
      { value: 'three', group: '工具', label: '摄影参数 <img id=leak>', icon: 'sliders' }
    ]
    el.value = 'two'
    window.changes = []
    for (const name of ['change', 'collapse', 'detail-close'])
      el.addEventListener(name, (e) => changes.push([name, e.detail]))
    document.getElementById('openInfo').onclick = () => (el.detailOpen = true)
    await import('./register/sidebar.js')
  })
  const side = page.locator('grow-sidebar')
  const part = (key) => side.locator((key === 'panel' ? 'div' : '') + '[part="' + key + '"]')
  const toggle = part('toggle')
  const open = page.locator('#openInfo')
  const close = part('detail').locator('button')
  const items = part('item')
  const glyphs = part('glyph')
  const first = items.nth(0)
  const property = (key) => side.evaluate((s, k) => s[k], key)
  const geometry = async (loc) =>
    loc.evaluateAll((nodes) =>
      nodes.map((node) => {
        const b = node.getBoundingClientRect()
        return [b.x + b.width / 2, b.y + b.height / 2]
      })
    )
  const layout = async (w) => {
    await side.evaluate((s, width) => {
      s.style.width = width + 'px'
    }, w)
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    )
  }
  const state = () =>
    side.evaluate((s) => [s.collapsed, s.folded, s.narrow, s.detailOpen, s.detailOverlay, s.menuOpen])
  const events = () => page.evaluate(() => changes)
  const set = async (key, v) =>
    side.evaluate(
      (s, [k, v]) => {
        s[k] = v
      },
      [key, v]
    )
  const assertFocus = async (selector) =>
    assert.ok(await selector.evaluate((el) => el.matches(':focus') || el.matches(':focus-within')))
  // A hidden route may be mounted and immediately torn down before layout.
  await page.evaluate(() => {
    const el = document.createElement('grow-sidebar')
    el.hidden = true
    el.label = '隐藏目录'
    el.items = [{ value: 'recent', label: '最近' }]
    el.detailOpen = true
    el.innerHTML = '<div slot="detail">内容</div>'
    document.body.append(el)
    el.remove()
    document.body.append(el)
    el.hidden = false
    window.hiddenPane = el
  })
  await page.waitForFunction(
    () => hiddenPane.shadowRoot.querySelector('[part=brand] b').textContent === '隐藏目录'
  )
  await page.evaluate(() => hiddenPane.remove())
  await layout(1120)
  assert.equal(await items.count(), 4)
  assert.equal(await property('value'), 'two')
  assert.equal(await items.nth(1).getAttribute('aria-current'), 'page')
  assert.equal(await page.locator('#leak').count(), 0)
  assert.equal(await items.nth(2).isDisabled(), true)
  assert.deepEqual(await state(), [false, false, false, false, false, false])
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  const origin = await geometry(glyphs)
  const y = (await geometry(toggle))[0][1]
  await open.press('Enter')
  assert.deepEqual(await state(), [false, false, false, true, false, false])
  assert.equal(await part('main').evaluate((el) => el.clientWidth), 576)
  await layout(1024)
  assert.deepEqual(await state(), [false, true, false, true, false, false])
  assert.deepEqual(await geometry(glyphs), origin)
  assert.equal((await geometry(toggle))[0][1], y)
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  await first.focus()
  assert.equal(await part('hint').isVisible(), true)
  assert.equal(await part('hint').textContent(), '最近看过')
  await page.keyboard.press('Escape')
  assert.equal(await part('hint').isVisible(), false)
  await close.press('Enter')
  assert.deepEqual(await state(), [false, false, false, false, false, false])
  await assertFocus(open)
  assert.deepEqual(await events(), [['detail-close', null]])
  await toggle.press('Enter')
  assert.deepEqual(await state(), [true, true, false, false, false, false])
  await open.click()
  await close.click()
  assert.deepEqual(await state(), [true, true, false, false, false, false])
  await first.hover()
  assert.equal(await part('hint').isVisible(), true)
  await first.click()
  await first.click()
  await page.mouse.move(414, 284)
  assert.ok(await part('hint').isHidden(), 'Pointer hints should disappear after leaving the rail')
  assert.deepEqual(await events(), [
    ['detail-close', null],
    ['collapse', { collapsed: true }],
    ['detail-close', null],
    ['change', { value: 'one', previousValue: 'two' }]
  ])
  await layout(860)
  await open.press('Enter')
  assert.deepEqual(await state(), [true, true, false, true, true, false])
  await page.locator('#act').focus()
  await page.keyboard.press('Tab')
  await assertFocus(side.locator('#details [part=close]'))
  await page.keyboard.press('Escape')
  assert.deepEqual(await state(), [true, true, false, false, false, false])
  await assertFocus(open)
  await open.press('Enter')
  await layout(1160)
  assert.equal(await property('detailOpen'), true)
  assert.equal(await property('detailOverlay'), false)
  assert.equal(await side.locator('#details[open]').count(), 0)
  await close.click()
  await layout(390)
  assert.equal(await property('narrow'), true)
  await toggle.press('Enter')
  assert.equal(await property('menuOpen'), true)
  assert.equal(await page.evaluate(() => document.documentElement.style.overflowY), 'hidden')
  await page.keyboard.press('Escape')
  await assertFocus(toggle)
  assert.ok(!(await property('menuOpen')))
  await side.evaluate((el) => el.openMenu())
  await items.nth(1).click()
  assert.equal(await property('value'), 'two')
  assert.equal(await property('menuOpen'), false)
  assert.equal(await property('collapsed'), true)
  await set('menu', 'full')
  await toggle.click()
  assert.equal(Math.round((await side.locator('#drawer [part=panel]').boundingBox()).width), 1320)
  await layout(1150)
  assert.equal(await property('menuOpen'), false)
  assert.equal(await property('collapsed'), true)
  await set('collapsed', false)
  await set('variant', 'floating')
  const frameBefore = await part('content').boundingBox()
  await toggle.press('Enter')
  assert.deepEqual(await part('content').boundingBox(), frameBefore)
  assert.equal(await part('panel').evaluate((n) => n.clientHeight), 60)
  await toggle.press('Enter')
  assert.deepEqual(await part('content').boundingBox(), frameBefore)
  await set('variant', 'inset')
  await open.click()
  const left = await part('main').boundingBox(),
    right = await part('detail').boundingBox()
  assert.equal(right.x - (left.x + left.width), 8)
  await close.click()
  await toggle.press('Enter')
  assert.equal(await part('panel').evaluate((n) => n.inert), true)
  assert.equal((await part('main').boundingBox()).x - (await side.boundingBox()).x, 8)
  await set('variant', 'divided')
  await set('collapsed', false)
  await set('dir', 'rtl')
  const rtl = await geometry(glyphs)
  await toggle.click()
  assert.deepEqual(await geometry(glyphs), rtl)
  assert.ok(rtl[0][0] > (await part('main').boundingBox()).x + 900)
  await page.evaluate(async () => {
    await import('./i18n.js')
    document.documentElement.lang = 'en'
  })
  await page.waitForFunction(
    () =>
      document
        .getElementById('album')
        .shadowRoot.querySelector('[part=toggle]')
        .getAttribute('aria-label') === 'Expand sidebar · 相册导航'
  )
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await side.evaluate((s) => {
    const button = s.shadowRoot.querySelector('[part=toggle]')
    window.same = button
    button.click()
  })
  await page.waitForTimeout(60)
  const mid = (await part('panel').boundingBox()).width
  assert.ok(mid > 68 && mid < 240, 'transition in progress ' + mid)
  await side.evaluate((s) => window.same.click())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(
    () =>
      document.getElementById('album').shadowRoot.querySelector('[part=panel]').getBoundingClientRect()
        .width === 68
  )
  assert.ok(await toggle.evaluate((b) => b === window.same))
  await side.evaluate((s) => {
    for (let i = 0; i < 10; i++) s.shadowRoot.querySelector('[part=toggle]').click()
  })
  assert.equal(await property('collapsed'), true)
  await side.evaluate((el) => {
    el.items = Array.from({ length: 18 }, (_, n) => ({ value: String(n), label: '相册 ' + n, icon: 'book' }))
  })
  await items.nth(15).focus()
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  )
  assert.ok(await part('nav').evaluate((n) => n.scrollTop > 0))
  assert.ok(await part('hint').isVisible())
  assert.equal(await part('hint').textContent(), '相册 15')
  await layout(380)
  await toggle.click()
  await side.evaluate((el) => (el.hidden = true))
  await page.waitForFunction(() => !document.getElementById('album').menuOpen)
  assert.notEqual(await page.evaluate(() => document.documentElement.style.overflowY), 'hidden')
  await side.evaluate((el) => (el.hidden = false))
  await toggle.click()
  await side.evaluate((el) => {
    el.remove()
    document.body.prepend(el)
  })
  await layout(1160)
  await items.last().waitFor()
  assert.equal(await property('menuOpen'), false)
  assert.equal(await items.count(), 18)
  await layout(380)
  await toggle.click()
  await side.evaluate((el) => el.remove())
  assert.notEqual(await page.evaluate(() => document.documentElement.style.overflowY), 'hidden')
}
