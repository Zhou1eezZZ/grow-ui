import assert from 'node:assert/strict'

export async function testLists(page, base) {
  await page.goto(base + 'fixture.html')
  await page.setViewportSize({ width: 940, height: 880 })
  await page.evaluate(async () => {
    document.body.innerHTML = `<main style="width:230px;display:grid;gap:14px">
      <grow-scroll-area label="手记" height="168">
        <div data-marker="早晨" style="height:170px">从码头出发</div>
        <div data-marker="午后" style="height:170px">车站旁的长椅</div>
        <div data-marker="傍晚" style="height:170px">灯塔亮起</div>
      </grow-scroll-area>
      <grow-index-list label="城市" height="180" groups='[{"label":"A","items":["安庆","安阳","鞍山"]},{"label":"B","items":[{"label":"保定","disabled":true},"北京","北海"]},{"label":"C","items":["成都","长沙","重庆"]},{"label":"D","items":["大连","大理","大庆"]}]'></grow-index-list>
      <grow-virtual-list label="曲目" height="220" row-height="44" overscan="3" jump></grow-virtual-list>
    </main><div style="height:1200px"></div>`
    // Simulate data arriving before a lazy module has registered the tag.
    document.querySelector('grow-virtual-list').items = Array.from({ length: 10000 }, (_, i) => ({
      label: '曲目 ' + (i + 1),
      value: 'track-' + (i + 1),
      disabled: i === 1
    }))
    await import('./lists.js')
    window.listLog = []
    for (const type of ['jump', 'change'])
      document.addEventListener(type, (e) => {
        if (e.bubbles && e.composed && e.target.localName.startsWith('grow-'))
          listLog.push([e.target.localName, type, e.detail.index, e.detail.value ?? e.detail.label])
      })
  })
  const events = () => page.evaluate(() => listLog.splice(0))
  const area = page.locator('grow-scroll-area')
  const rail = area.locator('[part=rail]')
  const view = area.locator('[part=viewport]')
  const thumb = area.locator('[part=thumb]')
  const pos = () => view.evaluate((el) => el.scrollTop)
  const button = (name) => page.getByRole('button', { name, exact: true })
  assert.deepEqual(await area.evaluate((el) => el.markers), ['早晨', '午后', '傍晚'])
  await button('午后').click()
  assert.equal(await area.evaluate((el) => el.activeIndex), 1)
  assert.ok((await pos()) > 160)
  assert.deepEqual(await events(), [['grow-scroll-area', 'jump', 1, '午后']])
  assert.equal(await area.evaluate((el) => el.jumpTo(0)), true)
  assert.deepEqual(await events(), [])
  assert.equal(await area.evaluate((el) => el.jumpTo(9)), false)
  if (!(await page.evaluate(() => matchMedia('(pointer:coarse), (forced-colors:active)').matches))) {
    await rail.waitFor()
    const rect = await rail.boundingBox(),
      grip = await thumb.boundingBox()
    assert.ok(grip.height >= 32 && grip.height <= rect.height * 0.4 + 1)
    assert.equal(await rail.getAttribute('aria-valuenow'), '0')
    await page.mouse.move(grip.x + grip.width - 6, grip.y + 10)
    await page.mouse.down()
    await page.mouse.move(grip.x - 40, rect.y + rect.height + 80, { steps: 5 })
    await page.mouse.up()
    assert.ok(await view.evaluate((el) => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop) < 1))
    assert.equal(await rail.getAttribute('aria-valuetext'), '100%')
    await rail.press('Home')
    assert.equal(await pos(), 0)
    await rail.press('PageDown')
    assert.equal(await pos(), 168)
    await rail.press('End')
    assert.equal(await area.evaluate((el) => el.activeIndex), 2)
    // Removing and reconnecting in the middle of a drag releases capture.
    const moved = await thumb.boundingBox()
    await page.mouse.move(moved.x + 18, moved.y + 10)
    await page.mouse.down()
    await area.evaluate((el) => {
      const parent = el.parentNode
      el.remove()
      parent.prepend(el)
    })
    await page.mouse.up()
    assert.equal(await rail.getAttribute('data-drag'), null)
  }
  await area.evaluate((el) => {
    el.native = true
    el.children[0].dataset.marker = '日出'
  })
  await rail.waitFor({ state: 'hidden' })
  await button('日出').waitFor()
  await area.evaluate((el) => el.jumpTo(0))
  await view.press('End')
  await page.waitForFunction(() => document.querySelector('grow-scroll-area').viewport.scrollTop > 300)
  await area.evaluate((el) => (el.native = false))
  await page.emulateMedia({ forcedColors: 'active' })
  if (await page.evaluate(() => matchMedia('(forced-colors:active)').matches))
    await rail.waitFor({ state: 'hidden' })
  await page.emulateMedia({ forcedColors: 'none' })

  const cities = page.locator('grow-index-list')
  const list = page.getByRole('listbox', { name: '城市' })
  const active = (el) => el.evaluate((host) => host.viewport.getAttribute('aria-activedescendant'))
  await button('B').click()
  assert.equal(await cities.evaluate((el) => el.currentGroup), 'B')
  assert.equal(await cities.evaluate((el) => el.value), '')
  assert.equal(await active(cities), 'row-4')
  assert.deepEqual(await events(), [['grow-index-list', 'jump', 1, 'B']])
  await list.press('Enter')
  assert.equal(await cities.evaluate((el) => el.value), '北京')
  assert.deepEqual(await events(), [['grow-index-list', 'change', 4, '北京']])
  await list.press('ArrowUp')
  assert.equal(await active(cities), 'row-2')
  await list.press('End')
  assert.equal(await active(cities), 'row-11')
  await list.press('Home')
  await list.press('c')
  assert.equal(await active(cities), 'row-6')
  await list.press('Space')
  assert.deepEqual(await events(), [['grow-index-list', 'change', 6, '成都']])
  await cities.evaluate((el) => {
    el.jumpTo('B')
    el.viewport.scrollTop += 22
  })
  await page.waitForFunction(() => document.querySelector('grow-index-list').currentGroup === 'B')
  assert.ok(
    await cities.evaluate((el) => {
      const row = el.shadowRoot.querySelectorAll('[part=heading]')[1]
      return Math.abs(row.getBoundingClientRect().top - el.viewport.getBoundingClientRect().top) < 1
    })
  )
  await cities.evaluate((el) => {
    el.value = '北海'
    el.groups = [{ label: 'B', items: ['北京', '北海'] }]
  })
  assert.equal(await cities.evaluate((el) => el.selectedIndex), 1)
  assert.deepEqual(await events(), [])
  await cities.evaluate((el) => (el.disabled = true))
  assert.equal(await button('B').isDisabled(), true)
  assert.equal(await cities.evaluate((el) => el.focusIndex(0)), false)

  const virtual = page.locator('grow-virtual-list')
  const tracks = page.getByRole('listbox', { name: '曲目' })
  const mounted = virtual.locator('[role=option]')
  assert.equal(await mounted.count(), 8)
  assert.deepEqual(await virtual.evaluate((el) => el.visibleRange), { start: 0, end: 5 })
  await tracks.press('ArrowDown')
  assert.equal(await active(virtual), 'row-2')
  await tracks.press('Enter')
  assert.deepEqual(await events(), [['grow-virtual-list', 'change', 2, 'track-3']])
  await virtual.evaluate((el) => el.scrollToIndex(5000))
  assert.deepEqual(
    await virtual.evaluate((el) => [el.viewport.scrollTop, el.visibleRange, el.renderedRange]),
    [220000, { start: 5000, end: 5005 }, { start: 4997, end: 5008 }]
  )
  assert.equal(await mounted.count(), 11)
  assert.equal(await mounted.first().getAttribute('aria-setsize'), '10000')
  assert.equal(await mounted.first().getAttribute('aria-posinset'), '4998')
  assert.equal(await virtual.evaluate((el) => el.scrollToIndex(10000)), false)
  await virtual.evaluate((el) => {
    el.items = [{ value: 'new', label: '新曲目' }, ...el.items]
    el.rowHeight = 60
    el.overscan = 0
  })
  assert.deepEqual(
    await virtual.evaluate((el) => [el.viewport.scrollTop, el.items[el.visibleRange.start].value, el.value]),
    [300060, 'track-5001', 'track-3']
  )
  assert.equal(await mounted.count(), 4)
  assert.equal(await mounted.first().evaluate((el) => el.offsetTop), 300060)
  assert.equal(await virtual.evaluate((el) => el.focusIndex(9999)), true)
  await tracks.press('End')
  assert.equal(await active(virtual), 'row-10000')
  await tracks.press('Space')
  assert.deepEqual(await events(), [['grow-virtual-list', 'change', 10000, 'track-10000']])
  const jump = page.getByRole('spinbutton', { name: '跳至第几项' })
  await jump.fill('34')
  await jump.press('Enter')
  assert.equal(await active(virtual), 'row-33')
  assert.equal(await virtual.evaluate((el) => el.viewport.scrollTop), 1980)
  assert.deepEqual(await events(), [['grow-virtual-list', 'jump', 33, '曲目 33']])
  await tracks.press('PageDown')
  assert.equal(await active(virtual), 'row-36')
  await virtual.evaluate((el) => el.scrollToIndex(40, 'center'))
  assert.equal(await virtual.evaluate((el) => el.viewport.scrollTop), 2320)
  await virtual.evaluate((el) => el.scrollToIndex(40, 'end'))
  assert.equal(await virtual.evaluate((el) => el.viewport.scrollTop), 2240)
  await virtual.evaluate((el) => {
    el.renderItem = (_, i) => '<b>' + i + '</b>'
    el.items = ['甲', '乙', '丙']
  })
  assert.equal(await mounted.count(), 3)
  assert.equal(await mounted.first().locator('b').count(), 0)
  assert.ok((await mounted.first().innerText()).includes('<b>0</b>'))
  await virtual.evaluate((el) => {
    el.items = []
  })
  assert.equal(await mounted.count(), 0)
  assert.equal(await virtual.locator('[part=empty]').innerText(), '暂无选项')
  assert.equal(await virtual.evaluate((el) => el.viewport.hasAttribute('aria-activedescendant')), false)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
}
