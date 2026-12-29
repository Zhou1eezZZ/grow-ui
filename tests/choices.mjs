import assert from 'node:assert/strict'

export async function testChoices(page, base) {
  await page.goto(base + 'fixture.html')
  await page.setViewportSize({ width: 1130, height: 720 })
  await page.evaluate(async () => {
    await import('./choices.js')
    document.body.innerHTML = `<form style="width:320px;margin:55px 0">
      <grow-cascader name="area" label="配送地区" required searchable clearable show-aim></grow-cascader>
      <grow-select multiple searchable name="tags" label="标签" clearable value='["a"]'>
        <option value="a">原声</option><option value="b">夜晚</option><option value="c" disabled>禁用</option>
      </grow-select>
      <grow-menu label="收藏到" hover show-aim></grow-menu>
      <grow-button>结束</grow-button>
    </form>`
    const places = document.querySelector('grow-cascader')
    const menu = document.querySelector('grow-menu')
    places.options = [
      {
        value: 'zj',
        label: '浙江',
        children: [
          { value: 'hz', label: '杭州', children: ['西湖', '滨江', '上城', '拱墅'] },
          { value: 'nb', label: '宁波', children: ['海曙', '鄞州'] },
          { value: 'jx', label: '嘉兴', disabled: true, children: ['南湖'] }
        ]
      },
      { value: 'js', label: '江苏', children: [{ value: 'nj', label: '南京', children: ['鼓楼', '玄武'] }] },
      { value: 'bad', label: '<img src=. onerror=alert(1)>', disabled: true }
    ]
    menu.options = [
      {
        value: 'a',
        label: '设计',
        children: ['网站', '线条', '照片', '创意', '动画', '灵感', '绘画', '印刷']
      },
      { value: 'b', label: '音乐', children: ['乐器', '节奏'] },
      { value: 'c', label: '动态', children: ['新闻', '通知'] },
      { value: 'd', label: '文章', children: ['周记', '月评'] },
      { value: 'e', label: '课程', children: ['排版', '视觉'] }
    ]
    window.fired = []
    for (const type of ['change', 'input', 'select'])
      document.querySelector('form').addEventListener(type, (e) => fired.push([type, e.detail?.value]))
  })
  const area = page.locator('grow-cascader')
  const trigger = area.locator('[part=trigger]')
  const search = area.locator('[part=search]')
  const value = () => area.evaluate((el) => [el.value, el.labels, el.path, el.open])
  const formData = () => page.evaluate(() => [...new FormData(document.querySelector('form'))])
  assert.equal(await area.evaluate((el) => el.checkValidity()), false)
  await trigger.click()
  await area.getByText('浙江', { exact: true }).click()
  await area.getByText('杭州', { exact: true }).click()
  assert.equal(await area.locator('[part=panel]').count(), 3)
  assert.equal(await area.locator('img').count(), 0)
  await area.getByText('滨江', { exact: true }).click()
  assert.deepEqual(await value(), ['滨江', ['浙江', '杭州', '滨江'], ['zj', 'hz', '滨江'], false])
  assert.deepEqual(await formData(), [
    ['area', '滨江'],
    ['tags', 'a']
  ])
  assert.deepEqual(await page.evaluate(() => fired), [
    ['input', '滨江'],
    ['change', '滨江']
  ])
  await trigger.click()
  await search.fill('不存在')
  assert.equal(await area.locator('[part=empty]').innerText(), '没有匹配的选项')
  assert.equal(await area.locator('[part=list]').first().getAttribute('role'), 'status')
  await search.fill('js nj 玄武')
  assert.equal(await area.locator('[part=list]').first().getAttribute('role'), 'menu')
  await search.press('Enter')
  assert.equal((await value())[0], '玄武')
  assert.deepEqual(await page.evaluate(() => fired.slice(2)), [
    ['input', '玄武'],
    ['change', '玄武']
  ])
  await area.locator('[part=clear]').click()
  assert.equal(await area.evaluate((el) => el.checkValidity()), false)
  await trigger.press('ArrowDown')
  await search.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  assert.deepEqual((await value())[2], ['zj', 'nb', '鄞州'])
  await trigger.press('ArrowDown')
  await page.keyboard.press('Escape')
  assert.ok(await trigger.evaluate((el) => el.matches(':focus')))
  const tags = page.locator('grow-select')
  await tags.locator('[part=trigger]').click()
  await tags.getByRole('option', { name: '夜晚' }).click()
  assert.deepEqual(await formData(), [
    ['area', '鄞州'],
    ['tags', 'a'],
    ['tags', 'b']
  ])
  await page.keyboard.press('Escape')
  await page.evaluate(() => document.querySelector('form').reset())
  assert.deepEqual(await formData(), [['tags', 'a']])
  await area.evaluate((el) => {
    el.disabled = true
    el.click()
  })
  assert.equal((await value())[3], false)
  await area.evaluate((el) => {
    el.disabled = false
    el.value = '西湖'
    el.options = el.options.slice(1)
  })
  assert.equal((await value())[0], '')
  const menu = page.locator('grow-menu')
  const first = menu.getByText('设计', { exact: true })
  const second = menu.getByText('音乐', { exact: true })
  const popup = menu.locator('[part=panel]')
  await menu.locator('[part=trigger]').click()
  await first.hover()
  await page.waitForTimeout(125)
  assert.equal(await popup.count(), 1, 'brief pass must not open submenu')
  await popup.nth(1).waitFor()
  await page.waitForTimeout(380)
  const parent = await popup.first().boundingBox()
  const y0 = (await first.boundingBox()).y + 12
  const endX = parent.x + parent.width - 8
  await page.mouse.move(endX - 73, y0)
  await page.mouse.move(endX - 39, y0 + 50)
  await page.waitForTimeout(310)
  assert.ok(
    await menu.getByText('绘画', { exact: true }).isVisible(),
    'diagonal intent retains previous submenu'
  )
  assert.equal(await menu.locator('[part=aim]').count(), 1)
  await page.mouse.move(endX + 28, y0 + 235)
  await page.waitForTimeout(260)
  assert.ok(await menu.getByText('绘画', { exact: true }).isVisible())
  await second.hover()
  await menu.getByText('节奏', { exact: true }).waitFor()
  await menu.getByText('节奏', { exact: true }).click()
  assert.deepEqual(await page.evaluate(() => fired.at(-1)), ['select', '节奏'])
  await menu.evaluate((el) => (el.style.cssText = 'position:fixed;right:18px;bottom:18px'))
  await menu.locator('[part=trigger]').click()
  await first.hover()
  await popup.nth(1).waitFor()
  assert.equal(await popup.nth(1).getAttribute('data-side'), 'left')
  assert.equal(await popup.first().getAttribute('data-side'), 'top')
  await page.mouse.move(50, 150)
  await page.waitForTimeout(165)
  assert.equal(await menu.evaluate((el) => el.open), true)
  await first.hover()
  await page.waitForTimeout(250)
  assert.equal(await menu.evaluate((el) => el.open), true)
  await page.mouse.move(30, 40)
  await page.waitForTimeout(440)
  assert.equal(await menu.evaluate((el) => el.open), false)

  await page.setViewportSize({ width: 355, height: 612 })
  await trigger.click()
  await area.getByText('江苏', { exact: true }).click()
  assert.equal(await area.locator('[part=panel]').count(), 1)
  await area.locator('[part=back]').click()
  await area.getByText('江苏', { exact: true }).click()
  await area.getByText('南京', { exact: true }).click()
  await area.getByText('鼓楼', { exact: true }).click()
  assert.equal((await value())[0], '鼓楼')
  await page.evaluate(() => {
    document.querySelector('grow-cascader').style.width = '96%'
  })
  await trigger.click()
  const dim = await area.locator('[part=panel]').boundingBox()
  assert.ok(dim.x >= 15 && dim.x + dim.width <= 340)
  await page.mouse.click(1, 2)
  assert.equal((await value())[3], false)
  await area.evaluate((el) => {
    el.open = true
    el.remove()
  })
  assert.equal(await page.locator(':popover-open').count(), 0)
}
