import assert from 'node:assert/strict'

export async function testData(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    document.body.innerHTML = `<main style="width: min(100%,600px)">
      <div style="width:230px">
        <grow-table selectable label="节目" row-key="uid" selected-keys='["b"]'
          columns='[{"key":"name","label":"名称","sortable":true,"width":155},{"key":"count","label":"收听次数","type":"number","sortable":true}]'
          rows='[{"uid":"a","name":"节目 10","count":18},{"uid":"b","name":"节目 2","count":7},{"uid":"c","name":"已隐藏","count":7,"disabled":true},{"uid":"d","name":"未知","count":null}]'>
        </grow-table>
      </div>
      <grow-descriptions label="属性" columns="3"
        items='[{"label":"页数","value":0},{"label":"字数","value":1200},{"label":"备注","value":"不参与排序","span":2}]'></grow-descriptions>
      <grow-timeline label="时间线" current="1"
        items='[{"title":"活动开始","time":"10:00","datetime":"2026-12-29T10:00"},{"title":"活动结束","time":"12:00"}]'>
        <a slot="item-1" href="#a">查看开幕</a>
      </grow-timeline>
      <grow-statistic label="新增" locale="en-US" value="1234.5" digits="2" unit="万" prefix="¥" change="-3.5"></grow-statistic>
      <grow-waterfall gap="10" columns="2" min-width="96" style="width:250px">
        <div style="height:80px">A</div>
        <div style="height:30px">B</div>
        <div style="height:42px">C</div>
      </grow-waterfall>
      <grow-highlight keywords='["海","海风","A+B","[图]"]'>海风和海，A+b [图]。</grow-highlight>
    </main>`
    await import('./data.js')
    const table = document.querySelector('grow-table')
    window.tableEvents = []
    table.addEventListener('sort', (e) => {
      if (e.composed && e.bubbles) tableEvents.push([e.type, e.detail.key, e.detail.order])
    })
    table.addEventListener('change', (e) => {
      if (e.composed && e.bubbles) tableEvents.push([e.type, e.detail.selectedKeys])
    })
  })
  const table = page.locator('grow-table')
  const checkbox = (name) => page.getByRole('checkbox', { name, exact: true })
  const header = checkbox('选择当前列表全部可选行')
  const sort = page.getByRole('button', { name: '收听次数' })
  const events = () => page.evaluate(() => window.tableEvents.splice(0))
  const ids = () => table.evaluate((el) => el.sortedRows.map((r) => r.uid))
  const viewport = table.locator('[part=viewport]')
  assert.equal(await page.getByRole('table', { name: '节目' }).count(), 1)
  await page.getByRole('region', { name: '节目滚动区域' }).waitFor()
  assert.equal(await viewport.evaluate((el) => el.scrollWidth > el.clientWidth && el.tabIndex === 0), true)
  assert.equal(
    await table
      .locator('tbody tr td[data-numeric]')
      .first()
      .evaluate((el) => getComputedStyle(el).fontVariantNumeric),
    'tabular-nums'
  )
  assert.equal(await checkbox('选择 节目 2').isChecked(), true)
  assert.equal(await checkbox('选择 已隐藏').isDisabled(), true)
  assert.equal(await header.evaluate((el) => el.indeterminate), true)
  await sort.press('Enter')
  assert.deepEqual(await ids(), ['b', 'c', 'a', 'd'])
  assert.equal(await sort.evaluate((el) => el.matches(':focus')), true)
  assert.equal(await table.locator('[aria-sort]').getAttribute('aria-sort'), 'ascending')
  await sort.press('Space')
  assert.deepEqual(await ids(), ['a', 'b', 'c', 'd'])
  assert.equal(await table.locator('[aria-sort]').getAttribute('aria-sort'), 'descending')
  await sort.click()
  assert.equal(await table.locator('[aria-sort]').count(), 0)
  assert.deepEqual(await events(), [
    ['sort', 'count', 'asc'],
    ['sort', 'count', 'desc'],
    ['sort', '', null]
  ])
  await header.click()
  assert.equal(await header.isChecked(), true)
  assert.deepEqual(await table.evaluate((el) => el.selectedRows.map((r) => r.uid)), ['a', 'b', 'd'])
  assert.deepEqual(await events(), [['change', ['b', 'a', 'd']]])
  await table.evaluate((el) => {
    el.sortBy('count')
    el.rows = [
      { uid: 'b', name: '节目 2', count: 7 },
      { uid: 'e', name: '新节目', count: 12 }
    ]
  })
  assert.deepEqual(await table.evaluate((el) => el.selectedRows.map((r) => r.uid)), ['b'])
  await header.press('Space')
  assert.deepEqual(await events(), [['change', ['b', 'a', 'd', 'e']]])
  await header.press('Space')
  assert.deepEqual(await table.evaluate((el) => el.selectedKeys), ['a', 'd'])
  await table.evaluate((el) => {
    el.clearSelection()
    el.columns = [{ key: 'name', label: '<b>栏目</b>', format: (value) => '「' + value + '」' }]
    el.rows = [{ uid: '0', name: '<img src=x>' }, { uid: '0', name: '重复' }, { name: '缺失' }]
  })
  assert.equal(await table.locator('img,b').count(), 0)
  assert.equal(await table.locator('tbody th').first().textContent(), '「<img src=x>」')
  assert.equal(await table.locator('input:enabled').count(), 0)
  await table.evaluate((el) => {
    el.rows = []
    el.loading = true
  })
  assert.equal(await table.locator('[part=empty]').textContent(), '加载中')
  await table.evaluate((el) => {
    el.loading = false
    el.setAttribute('rows', 'invalid')
  })
  assert.equal(await table.locator('[part=empty]').textContent(), '暂无记录')

  const description = page.locator('grow-descriptions')
  const cols = () =>
    description.locator('dl').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
  assert.equal(await description.locator('dd').first().textContent(), '0')
  assert.equal(await cols(), 3)
  await description.evaluate((el) => (el.style.width = '230px'))
  assert.equal(await cols(), 1)
  assert.equal(await description.evaluate((el) => el.scrollWidth <= el.clientWidth), true)
  const timeline = page.locator('grow-timeline')
  await timeline.evaluate((el) => {
    el.reverse = true
  })
  assert.equal(await timeline.locator('strong').first().textContent(), '活动结束')
  assert.equal(await timeline.locator('[aria-current] strong').textContent(), '活动开始')
  assert.equal(await timeline.locator('time').getAttribute('datetime'), '2026-12-29T10:00')
  assert.equal(
    await timeline.locator('[aria-current] slot').evaluate((el) => el.assignedElements()[0].textContent),
    '查看开幕'
  )

  const statistic = page.locator('grow-statistic')
  assert.equal(await statistic.evaluate((el) => el.formatted), '1,234.50')
  assert.equal(await statistic.locator('[part=change]').textContent(), '↓ 3.5%')
  await statistic.evaluate((el) => {
    el.inverse = true
  })
  assert.equal(await statistic.locator('[part=change]').getAttribute('data-trend'), 'good')
  await statistic.evaluate((el) => {
    el.change = 0
    el.value = 0
  })
  assert.equal(await statistic.locator('[part=change]').textContent(), '持平')
  assert.equal(await statistic.evaluate((el) => el.formatted), '0.00')
  await statistic.evaluate((el) => {
    el.value = null
  })
  assert.equal(await statistic.evaluate((el) => el.formatted), '—')
  assert.equal(await statistic.locator('[part=comparison]').isVisible(), false)

  const flow = page.locator('grow-waterfall')
  const coords = () =>
    flow
      .locator('[part=item]')
      .evaluateAll((els) => els.map((el) => [el.offsetLeft, el.offsetTop, el.offsetWidth]))
  assert.deepEqual(await coords(), [
    [0, 0, 120],
    [130, 0, 120],
    [130, 40, 120]
  ])
  await flow.evaluate((el) => {
    el.children[0].style.height = '16px'
  })
  await page.waitForFunction(
    () =>
      document.querySelector('grow-waterfall').shadowRoot.querySelectorAll('[part=item]')[2].offsetTop === 26
  )
  assert.deepEqual(await coords(), [
    [0, 0, 120],
    [130, 0, 120],
    [0, 26, 120]
  ])
  await flow.evaluate((el) => {
    el.style.width = '150px'
  })
  await page.waitForFunction(() => document.querySelector('grow-waterfall').columnCount === 1)
  assert.deepEqual(await coords(), [
    [0, 0, 150],
    [0, 26, 150],
    [0, 66, 150]
  ])
  await flow.evaluate((el) => {
    el.children[1].hidden = true
  })
  assert.deepEqual(await coords(), [
    [0, 0, 150],
    [0, 26, 150]
  ])
  await flow.evaluate((el) => {
    el.replaceChildren()
  })
  assert.equal(await flow.evaluate((el) => el.offsetHeight), 0)

  const high = page.locator('grow-highlight')
  assert.deepEqual(await high.locator('mark').allTextContents(), ['海风', '海', 'A+b', '[图]'])
  await high.evaluate((el) => {
    el.caseSensitive = true
  })
  assert.equal(await high.evaluate((el) => el.count), 3)
  await high.evaluate((el) => {
    el.text = '<img src=x> .* (a) | [x] 海🌊海'
    el.keywords = ['<img src=x>', '.*', '(a)', '|', '[x]', '🌊']
  })
  assert.equal(await high.locator('img').count(), 0)
  assert.deepEqual(await high.locator('mark').allTextContents(), [
    '<img src=x>',
    '.*',
    '(a)',
    '|',
    '[x]',
    '🌊'
  ])
  await high.evaluate((el) => {
    el.keywords = []
  })
  assert.equal(await high.locator('[part=text]').textContent(), '<img src=x> .* (a) | [x] 海🌊海')
  await high.evaluate((el) => {
    el.removeAttribute('text')
    el.keywords = '新,描述'
    el.textContent = '新的描述'
  })
  assert.deepEqual(await high.locator('mark').allTextContents(), ['新', '描述'])
}
