import assert from 'node:assert/strict'

const gallery = `<img alt="山"><img alt="海"><img alt="风">`
const slides = `<grow-carousel label="三张风景">${gallery}</grow-carousel>`
const swipe = `<grow-swipe-action>旅行手记
  <grow-button value="save" slot="actions" variant="ghost">收藏</grow-button>
</grow-swipe-action>`
const pull = `<section id="scroller" style="height:200px;overflow:auto;overscroll-behavior:contain">
  <grow-pull-refresh><div id="feed" style="height:520px">动态</div></grow-pull-refresh>
</section>`
const picker = `<grow-picker name="time" heading="提醒时间" value="10">
  <option value="0">准时</option><option value="5" disabled>提前五分钟</option>
  <option value="10">提前十分钟</option><option value="15">提前十五分钟</option>
  <option value="30">提前半小时</option><option value="60">提前一小时</option>
</grow-picker>`
const viewer = `<grow-image-viewer heading="风景">${gallery}</grow-image-viewer>`

async function fixture(page, html) {
  await page.evaluate((markup) => {
    document.body.innerHTML = '<div style="max-width:330px">' + markup + '</div>'
    window.log = []
    window.jobs = []
    const host = document.body.firstElementChild
    for (const type of ['input', 'change', 'select', 'toggle', 'action', 'close'])
      host.addEventListener(type, (e) => {
        if (e.detail && typeof e.detail === 'object')
          window.log.push([type, e.detail.value ?? e.detail.index ?? e.detail.open ?? e.detail.returnValue])
      })
    for (const type of ['load', 'refresh'])
      host.addEventListener(type, (e) => {
        if (e.detail?.finish) window.jobs.push(e.detail)
      })
    Array.from(document.images).forEach((img, i) => {
      const fill = ['#006552', '#3851a3', '#a13e46'][i % 3]
      img.src =
        'data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300"><rect width="480" height="300" fill="' +
            fill +
            '"/></svg>'
        )
    })
    scrollTo(0, 0)
  }, html)
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  )
}

async function drag(page, target, dx, dy, { x = 0.5, y = 0.5, cancel = false } = {}) {
  const box = await target.boundingBox()
  assert.ok(box)
  const left = box.x + box.width * x,
    top = box.y + box.height * y
  await page.mouse.move(left, top)
  await page.mouse.down()
  await page.mouse.move(left + dx, top + dy, { steps: 8 })
  if (cancel) await page.keyboard.press('Escape')
  await page.mouse.up()
}

export async function testMobile(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(() => import('./mobile.js').then(() => undefined))
  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  const panel = page.getByRole('dialog')
  const byLabel = (name, root = page) => root.getByRole('button', { name, exact: true })
  const log = () => page.evaluate(() => window.log.splice(0))
  try {
    await fixture(page, slides)
    const carousel = page.locator('grow-carousel')
    const windowEl = carousel.locator('[part=viewport]')
    const index = () => carousel.evaluate((el) => el.index)
    assert.equal(await carousel.evaluate((el) => el.count), 3)
    await windowEl.press('ArrowRight')
    assert.equal(await index(), 1)
    await windowEl.press('End')
    assert.equal(await index(), 2)
    await byLabel('第 1 张').click()
    assert.deepEqual(await log(), [
      ['change', 1],
      ['change', 2],
      ['change', 0]
    ])
    await drag(page, windowEl, -136, 3, { x: 0.8 })
    assert.equal(await index(), 1)
    await drag(page, windowEl, 4, 82)
    assert.equal(await index(), 1, 'A vertical gesture should leave the slide intact')
    await drag(page, windowEl, -132, 0, { cancel: true })
    assert.equal(await index(), 1, 'Escape cancels an ongoing drag')
    assert.deepEqual(await carousel.evaluate((el) => Array.from(el.children, (s) => s.inert)), [
      true,
      false,
      true
    ])
    await page.mouse.move(4, 4)
    await carousel.evaluate((el) => {
      el.interval = 1500
      el.play()
    })
    await page.waitForFunction(() => document.querySelector('grow-carousel').index === 2)
    await byLabel('暂停轮播').click()
    assert.equal(await carousel.evaluate((el) => el.paused), true)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await carousel.evaluate((el) => el.play())
    await page.waitForTimeout(1600)
    assert.equal(await index(), 2)
    assert.equal(await carousel.locator('[part=track]').evaluate((el) => el.getAnimations().length), 0)
    assert.deepEqual(
      await carousel.evaluate((el) => {
        el.remove()
        return Array.from(el.children, (s) => s.inert)
      }),
      [false, false, false]
    )

    await fixture(page, swipe)
    const row = page.locator('grow-swipe-action')
    const rowOpen = () => row.evaluate((el) => el.open)
    await drag(page, row.locator('[part=body]'), -120, 3)
    assert.equal(await rowOpen(), true)
    assert.deepEqual(await log(), [['toggle', true]], 'Revealing a row never invokes its action')
    await byLabel('收藏').click()
    assert.equal(await rowOpen(), false)
    assert.deepEqual(await log(), [
      ['action', 'save'],
      ['toggle', false]
    ])
    await byLabel('显示操作').press('Enter')
    assert.equal(await byLabel('收藏').evaluate((el) => el.matches(':focus')), true)
    await page.keyboard.press('Escape')
    assert.equal(await rowOpen(), false)
    await row.evaluate((el) => {
      el.dir = 'rtl'
    })
    await drag(page, row.locator('[part=body]'), 110, 0)
    assert.equal(await rowOpen(), true)
    await page.mouse.click(4, 4)
    assert.equal(await rowOpen(), false)
    await row.evaluate((el) => (el.disabled = true))
    await drag(page, row.locator('[part=body]'), 110, 0)
    assert.equal(await rowOpen(), false)

    // Identical displacement, different release velocity. Use a controlled
    // event clock so a slower CI worker cannot manufacture a long hold.
    await fixture(page, swipe)
    const behavior = await row.evaluate((el) => {
      const target = el.shadowRoot.querySelector('[part=body]')
      const width = el.shadowRoot.querySelector('[part=actions]').offsetWidth
      const pointer = (type, dx, time) => {
        const event = new PointerEvent('pointer' + type, {
          pointerId: 12,
          isPrimary: true,
          bubbles: true,
          composed: true,
          cancelable: true,
          clientX: 200 + dx,
          clientY: 80
        })
        Object.defineProperty(event, 'timeStamp', { value: time })
        target.dispatchEvent(event)
      }
      const release = (time, reverse) => {
        pointer('down', 0, 0)
        if (reverse) pointer('move', -width * 0.6, 10)
        pointer('move', -width * 0.25, 20)
        pointer('up', -width * 0.25, time)
        const result = el.open
        el.close()
        return result
      }
      const fling = release(22, false)
      const rest = release(122, false)
      const reversal = release(22, true)
      pointer('down', 0, 140)
      const extra = (d) => {
        pointer('move', -width - d, 155 + d)
        return -parseFloat(target.style.transform.split('(')[1]) - width
      }
      const offsets = [extra(2), extra(10), extra(40), extra(400)]
      pointer('cancel', 0, 600)
      return { fling, rest, reversal, offsets, open: el.open }
    })
    assert.equal(behavior.fling, true)
    assert.equal(behavior.rest, false)
    assert.equal(behavior.reversal, false)
    assert.equal(behavior.open, false)
    for (const [i, d] of [2, 10, 40, 400].entries())
      assert.ok(Math.abs(behavior.offsets[i] - (10 * d) / (10 + d)) < 0.01, JSON.stringify(behavior))

    await fixture(page, pull)
    const refresh = page.locator('grow-pull-refresh')
    const feed = page.locator('#feed')
    await page.locator('#scroller').evaluate((el) => (el.scrollTop = 80))
    await drag(page, feed, 1, 90, { y: 0.13 })
    assert.equal(await page.evaluate(() => jobs.length), 0)
    await page.locator('#scroller').evaluate((el) => (el.scrollTop = 0))
    await drag(page, feed, 1, 92, { y: 0.05 })
    assert.equal(await refresh.evaluate((el) => el.refreshing), true)
    assert.equal(await refresh.evaluate((el) => el.refresh()), false)
    assert.deepEqual(
      await refresh.evaluate((el) => {
        const stale = window.jobs[0]
        el.reset()
        el.refresh()
        stale.finish({ error: '旧请求' })
        return [stale.signal.aborted, el.refreshing, el.error]
      }),
      [true, true, '']
    )
    await page.evaluate(() => jobs[1].finish({ error: '同步失败' }))
    await byLabel('重试').press('Enter')
    assert.equal(await page.evaluate(() => jobs.length), 3)
    await page.evaluate(() => jobs[2].finish())
    assert.equal(await refresh.evaluate((el) => el.refreshing), false)
    assert.equal(await refresh.getByRole('status').textContent(), '已刷新')

    await fixture(page, `<grow-infinite-list batch-size="2"><div>首条</div></grow-infinite-list>`)
    const list = page.locator('grow-infinite-list')
    const append = async (done) =>
      list.evaluate((el, done) => {
        const item = document.createElement('div')
        item.textContent = '第 ' + (el.childElementCount + 1) + ' 条'
        el.append(item)
        window.jobs.at(-1).finish({ done })
      }, done)
    await list.evaluate((el) => (el.autoLimit = 2))
    await page.waitForFunction(() => jobs.length === 1)
    assert.equal(await list.evaluate((el) => el.load()), false)
    await append(false)
    await page.waitForFunction(() => jobs.length === 2)
    await append(false)
    await page.waitForTimeout(120)
    assert.deepEqual(await page.evaluate(() => jobs.map((job) => job.manual)), [false, false])
    await byLabel('再加载 2 条').press('Enter')
    await page.evaluate(() => jobs.at(-1).finish({ error: '请求失败' }))
    assert.equal(await list.evaluate((el) => el.childElementCount), 3)
    await byLabel('重试').press('Enter')
    await append(true)
    assert.equal(await list.evaluate((el) => el.lastElementChild === document.activeElement), true)
    assert.equal(await list.evaluate((el) => el.done && !el.load()), true)
    assert.equal(await list.getByRole('button').count(), 0)
    assert.match(await list.getByRole('status').textContent(), /已到底/)

    await fixture(
      page,
      `<section id="target" style="overflow:auto;height:140px">
      <div style="height:440px">顶部</div><grow-back-top target="target" threshold="40"></grow-back-top>
    </section>`
    )
    const target = page.locator('#target')
    assert.equal(await byLabel('回到顶部').count(), 0)
    await target.evaluate((el) => (el.scrollTop = 240))
    await byLabel('回到顶部').click()
    await page.waitForFunction(() => document.querySelector('#target').scrollTop === 0)

    await fixture(
      page,
      `<grow-tab-bar label="相册" value="all">
      <grow-button variant="ghost" value="all">照片</grow-button>
      <grow-button variant="ghost" value="later" disabled>归档</grow-button>
      <grow-button variant="ghost" value="saved">已收藏</grow-button>
    </grow-tab-bar>`
    )
    const tabs = page.locator('grow-tab-bar')
    await byLabel('照片').press('ArrowRight')
    assert.equal(await byLabel('已收藏').evaluate((el) => el.matches(':focus')), true)
    assert.equal(await tabs.evaluate((el) => el.value), 'all')
    await page.keyboard.press('Enter')
    assert.equal(await byLabel('已收藏').getAttribute('aria-current'), 'page')
    assert.deepEqual(await log(), [['change', 'saved']])

    await fixture(
      page,
      `<grow-button id="open">打开</grow-button>
      <grow-sheet heading="播放偏好"><p>循环播放</p><grow-button slot="footer">完成</grow-button></grow-sheet>`
    )
    const opener = byLabel('打开')
    const sheet = page.locator('grow-sheet')
    await page.evaluate(
      () => (document.querySelector('#open').onclick = () => document.querySelector('grow-sheet').showModal())
    )
    await opener.press('Enter')
    assert.equal(await panel.count(), 1)
    const handle = sheet.locator('[part=handle]')
    await drag(page, handle, 0, 102, { cancel: true })
    assert.equal(await sheet.evaluate((el) => el.open), true)
    await drag(page, handle, 0, 108)
    assert.equal(await sheet.evaluate((el) => el.open), false)
    assert.equal(await opener.evaluate((el) => el.matches(':focus')), true)
    await sheet.evaluate((el) => {
      el.placement = 'right'
      el.showModal()
    })
    await drag(page, handle, 176, 2)
    assert.equal(await sheet.evaluate((el) => el.open), false)
    await sheet.evaluate((el) => {
      el.placement = 'left'
      el.showModal()
    })
    await drag(page, handle, -174, 1)
    assert.equal(await sheet.evaluate((el) => el.open), false)
    assert.notEqual(await page.evaluate(() => document.documentElement.style.overflowY), 'hidden')

    await fixture(
      page,
      `<grow-action-sheet heading="分享">
      <grow-button value="denied" disabled>不可用</grow-button>
      <grow-button value="share">分享</grow-button>
      <grow-button value="save">保存</grow-button>
    </grow-action-sheet>`
    )
    const menu = page.locator('grow-action-sheet')
    await menu.evaluate((el) => {
      el.addEventListener('select', (e) => e.preventDefault(), { once: true })
      el.showModal()
    })
    await byLabel('关闭').press('ArrowDown')
    assert.equal(await byLabel('分享').evaluate((el) => el.matches(':focus')), true)
    await page.keyboard.press('Enter')
    assert.equal(await menu.evaluate((el) => el.open), true)
    await byLabel('保存').click()
    assert.deepEqual(await log(), [
      ['select', 'share'],
      ['select', 'save'],
      ['close', 'save']
    ])

    await fixture(page, '<form>' + picker + '</form>')
    const wheel = page.getByRole('listbox', { name: '提醒时间' })
    const pick = page.locator('grow-picker')
    const selected = () => pick.evaluate((el) => [el.value, el.draftValue, new FormData(el.form).get('time')])
    await pick.evaluate((el) => el.showModal())
    assert.deepEqual(await selected(), ['10', '10', '10'])
    await wheel.press('ArrowUp')
    assert.deepEqual(await selected(), ['10', '0', '10'])
    await wheel.press('Escape')
    await page.waitForFunction(() => !document.querySelector('grow-picker').open)
    assert.deepEqual(await selected(), ['10', '10', '10'])
    await pick.evaluate((el) => el.showModal())
    await wheel.press('End')
    await byLabel('确认选择').click()
    assert.deepEqual(await selected(), ['60', '60', '60'])
    assert.equal((await log()).filter(([type]) => type === 'change').length, 1)
    await pick.evaluate((el) => {
      el.form.reset()
      el.showModal()
    })
    assert.deepEqual(await selected(), ['10', '10', '10'])
    await drag(page, wheel, 0, -72)
    assert.notEqual(await pick.evaluate((el) => el.draftValue), '10')
    await byLabel('取消').click()
    assert.deepEqual(await selected(), ['10', '10', '10'])
    await pick.evaluate((el) => {
      el.disabled = true
      el.showModal()
    })
    assert.equal(await pick.evaluate((el) => el.open), false)
    assert.equal((await selected())[2], null)

    await fixture(page, '<grow-button id="view">预览</grow-button>' + viewer)
    const galleryEl = page.locator('grow-image-viewer')
    await page.evaluate(
      () =>
        (document.querySelector('#view').onclick = () =>
          document.querySelector('grow-image-viewer').showModal(1))
    )
    await byLabel('预览').press('Enter')
    await page.getByRole('img', { name: '海' }).waitFor()
    const zoom = () => galleryEl.evaluate((el) => el.scale)
    await byLabel('放大').click()
    assert.equal(await zoom(), 1.5)
    await page.keyboard.press('0')
    assert.equal(await zoom(), 1)
    await page.keyboard.press('ArrowRight')
    assert.equal(await galleryEl.evaluate((el) => el.index), 2)
    await byLabel('上一张').click()
    assert.equal(await galleryEl.evaluate((el) => el.index), 1)
    await galleryEl.evaluate((el) => el.zoomTo(20))
    assert.equal(await zoom(), 4)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('grow-image-viewer').open)
    assert.equal(await byLabel('预览').evaluate((el) => el.matches(':focus')), true)
    assert.equal(await zoom(), 1)

    if (page.context().browser()?.browserType().name() === 'chromium') await touchGestures(page)
  } finally {
    await page.evaluate(() => {
      document.body.replaceChildren()
      delete window.log
      delete window.jobs
    })
    await page.emulateMedia({ colorScheme: null, reducedMotion: null })
    if (viewport) await page.setViewportSize(viewport)
  }
}

// Real browser touch routing, including the browser's vertical scroll arbitration.
// The CDP touch path runs only on Chromium. All engines run the pointer suite.
async function touchGestures(page) {
  const cdp = await page.context().newCDPSession(page)
  const prior = await page.evaluate(() => navigator.maxTouchPoints)
  const send = (type, ...points) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) })
  const stroke = async (x, y, dx, dy) => {
    await send('touchStart', [x, y])
    for (let i = 1; i <= 8; i++) await send('touchMove', [x + (dx * i) / 8, y + (dy * i) / 8])
    await send('touchEnd')
  }
  try {
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    await fixture(page, slides + '<div style="height:250vh"></div>')
    await stroke(280, 104, -156, 5)
    assert.equal(await page.locator('grow-carousel').evaluate((el) => el.index), 1)
    await stroke(200, 192, 5, -116)
    await page.waitForFunction(() => scrollY > 20)
    assert.equal(await page.locator('grow-carousel').evaluate((el) => el.index), 1)
    await fixture(page, swipe)
    await stroke(240, 52, -130, 1)
    assert.equal(await page.locator('grow-swipe-action').evaluate((el) => el.open), true)
    await fixture(page, pull)
    await stroke(120, 100, 1, 90)
    assert.equal(await page.evaluate(() => jobs.length), 1)
    await page.evaluate(() => jobs[0].finish())
    await stroke(130, 186, 3, -116)
    await page.waitForFunction(() => document.querySelector('#scroller').scrollTop > 24)
    assert.equal(await page.evaluate(() => jobs.length), 1)
    await fixture(page, picker)
    await page.locator('grow-picker').evaluate((el) => el.showModal())
    const wheel = await page.getByRole('listbox').boundingBox()
    await stroke(wheel.x + 62, wheel.y + 120, 2, -72)
    assert.notEqual(await page.locator('grow-picker').evaluate((el) => el.draftValue), '10')
    await fixture(page, viewer)
    await page.locator('grow-image-viewer').evaluate((el) => el.showModal())
    await page.getByRole('img', { name: '山' }).waitFor()
    await stroke(280, 352, -179, 1)
    assert.equal(await page.locator('grow-image-viewer').evaluate((el) => el.index), 1)
    await send('touchStart', [150, 335], [220, 335])
    for (let i = 1; i <= 5; i++) await send('touchMove', [150 - i * 10, 335], [220 + i * 10, 335])
    await send('touchEnd')
    assert.ok(await page.locator('grow-image-viewer').evaluate((el) => el.scale > 1.8))
  } finally {
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: prior > 0, maxTouchPoints: prior || 1 })
    await cdp.detach()
  }
}
