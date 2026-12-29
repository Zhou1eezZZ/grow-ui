import assert from 'node:assert/strict'

export async function testNavigation(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    // Upgrading existing HTML must also work when the parent is registered last.
    document.body.innerHTML = `
      <grow-tabs label="书架" value="active">
        <grow-tab label="在读" value="active"><input aria-label="批注"></grow-tab>
        <grow-tab label="锁定" value="locked" disabled>保密</grow-tab>
        <grow-tab label="已读" value="done">读完的书</grow-tab>
      </grow-tabs>
      <grow-accordion label="常见问题">
        <grow-disclosure label="收到通知" open><a id="more" href="#read">查看详情</a></grow-disclosure>
        <grow-disclosure label="暂不可用" disabled>等待</grow-disclosure>
        <grow-disclosure><span slot="label">管理通知</span>进入设置</grow-disclosure>
      </grow-accordion>
      <grow-disclosure label="单独展开" level="4">独立内容</grow-disclosure>
      <grow-breadcrumb><a href="#home">主页</a><span>收藏</span></grow-breadcrumb>
      <grow-pagination total="481" page-size="25" page="3" style="width:600px"></grow-pagination>
      <grow-steps current="2"><span>新增</span><span>检查</span><span>完成</span></grow-steps>
      <grow-divider>下一个分组</grow-divider>
      <grow-tree label="项目"></grow-tree>`
    await import('./navigation.js')
    window.navLog = []
    for (const el of document.querySelectorAll('grow-tabs,grow-accordion,grow-pagination,grow-tree')) {
      el.addEventListener('change', (e) => {
        if (e.target === el && e.bubbles && e.composed)
          window.navLog.push(e.detail.page ?? e.detail.value ?? e.detail.open)
      })
    }
  })
  const named = (role, name) => page.getByRole(role, { name, exact: true })
  const events = () => page.evaluate(() => window.navLog.splice(0))
  const tabs = page.locator('grow-tabs')
  const first = named('tab', '在读'),
    last = named('tab', '已读')
  assert.equal(await named('tablist', '书架').count(), 1)
  assert.equal(await named('tab', '锁定').isDisabled(), true)
  await named('textbox', '批注').fill('保留草稿')
  await first.press('ArrowRight')
  assert.equal(await last.getAttribute('aria-selected'), 'true')
  assert.equal(await named('tabpanel', '已读').count(), 1)
  assert.equal(await named('textbox', '批注').count(), 0)
  assert.deepEqual(await events(), ['done'])
  await tabs.evaluate((el) => {
    el.manual = true
  })
  await last.press('Home')
  assert.equal(await first.evaluate((el) => el.matches(':focus')), true)
  assert.equal(await tabs.evaluate((el) => el.value), 'done')
  await page.keyboard.press('Enter')
  assert.equal(await named('textbox', '批注').inputValue(), '保留草稿')
  assert.deepEqual(await events(), ['active'])
  await tabs.evaluate((el) => {
    el.disabled = true
    el.tabs[2].click()
  })
  assert.equal(await last.isDisabled(), true)
  assert.deepEqual(await events(), [])
  await tabs.evaluate((el) => {
    el.disabled = false
    el.manual = false
    el.vertical = true
  })
  await first.press('ArrowDown')
  assert.equal(await tabs.evaluate((el) => el.value), 'done')
  assert.deepEqual(await events(), ['done'])
  await tabs.evaluate((el) => {
    el.tabs.at(-1).remove()
    const tab = document.createElement('grow-tab')
    tab.label = '<b>新增</b>'
    tab.value = 'new'
    tab.textContent = '正文'
    el.append(tab)
  })
  await named('tab', '<b>新增</b>').waitFor()
  assert.equal(await tabs.evaluate((el) => el.selectedTab.value), 'active')
  assert.equal(
    await tabs.evaluate((el) =>
      Array.from(el.shadowRoot.querySelectorAll('[role=tab]')).every(
        (button) =>
          el.shadowRoot
            .getElementById(button.getAttribute('aria-controls'))
            ?.getAttribute('aria-labelledby') === button.id
      )
    ),
    true
  )
  assert.deepEqual(await events(), [])

  const accordion = page.locator('grow-accordion')
  const a = named('button', '收到通知'),
    b = named('button', '管理通知')
  assert.equal(await b.locator('slot').evaluate((el) => getComputedStyle(el).pointerEvents), 'none')
  await a.press('ArrowDown')
  assert.equal(await b.evaluate((el) => el.matches(':focus')), true)
  await page.keyboard.press('Space')
  assert.equal(await b.getAttribute('aria-expanded'), 'true')
  assert.equal(await a.getAttribute('aria-expanded'), 'false')
  assert.equal(
    await page.locator('#more').evaluate((el) => {
      el.focus()
      return el.matches(':focus')
    }),
    false
  )
  assert.deepEqual(await events(), [true])
  await accordion.evaluate((el) => {
    el.multiple = true
    el.items[0].open = true
  })
  assert.equal(await accordion.evaluate((el) => el.items.filter((x) => x.open).length), 2)
  await accordion.evaluate((el) => {
    el.multiple = false
  })
  assert.equal(await accordion.evaluate((el) => el.items.filter((x) => x.open).length), 1)
  await page.locator('#more').focus()
  await accordion.evaluate((el) => el.collapseAll())
  assert.equal(await a.evaluate((el) => el.matches(':focus')), true)
  await named('button', '单独展开').click()
  assert.equal(await named('region', '单独展开').count(), 1)
  assert.deepEqual(await events(), [])

  const breadcrumb = page.locator('grow-breadcrumb')
  assert.equal(await breadcrumb.locator('[aria-current=page]').textContent(), '收藏')
  await breadcrumb.evaluate((el) => {
    const a = document.createElement('a')
    a.href = '#final'
    a.textContent = '照片'
    el.append(a)
  })
  assert.equal(await breadcrumb.locator('[aria-current=page]').textContent(), '照片')
  const steps = page.locator('grow-steps')
  assert.equal(await steps.locator('[aria-current=step]').count(), 1)
  await steps.evaluate((el) => {
    el.current = 3
    el.error = true
  })
  assert.equal(await steps.locator('[aria-current=step] i').textContent(), '!')
  await steps.evaluate((el) => {
    el.complete = true
  })
  assert.equal(await steps.locator('[data-done]').count(), 3)
  const divider = page.locator('grow-divider')
  await divider.evaluate((el) => {
    el.vertical = true
  })
  assert.equal(await page.getByRole('separator').getAttribute('aria-orientation'), 'vertical')
  await divider.evaluate((el) => {
    el.decorative = true
  })
  assert.equal(await page.getByRole('separator').count(), 0)

  const pager = page.locator('grow-pagination')
  const next = named('button', '下一页'),
    previous = named('button', '上一页')
  const x = (await next.boundingBox()).x
  await named('button', '第 5 页').click()
  await next.click()
  assert.equal((await next.boundingBox()).x, x)
  assert.deepEqual(await events(), [5, 6])
  assert.deepEqual(await pager.evaluate((el) => [el.from, el.to, el.pageCount]), [126, 150, 20])
  const fitsBeforeResizeCallback = await pager.evaluate((el) => {
    el.style.width = '230px'
    const next = el.shadowRoot.querySelector('[part=next]')
    return (
      next.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1 &&
      el.scrollWidth <= el.clientWidth + 1
    )
  })
  assert.ok(fitsBeforeResizeCallback, 'Narrowing the pager must not widen its host even for one frame')
  const jump = named('spinbutton', '跳至页码')
  await jump.fill('99')
  await jump.press('Enter')
  assert.deepEqual(await pager.evaluate((el) => [el.page, el.from, el.to]), [20, 476, 481])
  assert.deepEqual(await events(), [20])
  assert.equal(await next.isDisabled(), true)
  await jump.fill('7')
  await jump.press('Escape')
  assert.equal(await jump.inputValue(), '20')
  await pager.evaluate((el) => {
    el.total = 0
  })
  assert.equal(await previous.isDisabled(), true)
  assert.equal(await next.isDisabled(), true)
  assert.equal(await pager.evaluate((el) => el.pageCount), 0)
  await pager.evaluate((el) => {
    el.total = null
    el.page = 1
    el.hasMore = true
  })
  await next.click()
  assert.deepEqual(await events(), [2])
  await pager.evaluate((el) => {
    el.hasMore = false
  })
  assert.equal(await next.isDisabled(), true)
  assert.equal(await previous.isDisabled(), false)

  const tree = page.locator('grow-tree')
  await tree.evaluate((el) => {
    el.items = [
      {
        value: 'A',
        label: '相册',
        children: [
          { value: 'B', label: '禁用', disabled: true },
          { value: 'C', label: '照片' },
          { value: 'D', label: '日常', children: [{ value: 'E', label: '春游' }] }
        ]
      },
      { value: 'F', label: 'Zoom' }
    ]
  })
  const item = (name) => named('treeitem', name)
  const focused = async () => tree.evaluate((el) => el.shadowRoot.activeElement?.dataset.key)
  assert.equal(await item('照片').count(), 0)
  await item('相册').press('ArrowRight')
  assert.equal(await item('相册').getAttribute('aria-expanded'), 'true')
  await page.keyboard.press('ArrowRight')
  assert.equal(await focused(), 'C')
  assert.equal(await tree.evaluate((el) => el.value), '')
  await page.keyboard.press('Enter')
  assert.equal(await item('照片').getAttribute('aria-selected'), 'true')
  await page.keyboard.press('z')
  assert.equal(await focused(), 'F')
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await focused(), 'A')
  assert.deepEqual(await events(), ['C'])
  await tree.evaluate((el) => {
    el.value = 'E'
    el.focus()
  })
  assert.equal(await focused(), 'E')
  assert.deepEqual(await tree.evaluate((el) => el.expandedValues), ['A', 'D'])
  await tree.evaluate((el) => el.toggle('A', false))
  assert.equal(await focused(), 'A')
  await tree.locator('i').first().click()
  assert.equal(await item('照片').count(), 1)
  await item('照片').click()
  assert.deepEqual(await events(), ['C'])
  await tree.evaluate((el) => {
    el.items = [{ value: 'test', label: '<img src=x>' }]
  })
  assert.equal(await item('<img src=x>').count(), 1)
  assert.equal(await tree.locator('img').count(), 0)
  await tree.evaluate((el) => el.setAttribute('items', 'invalid'))
  assert.equal(await tree.locator('[role=treeitem]').count(), 0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(
    await a.evaluate(
      (el) => getComputedStyle(el.getRootNode().querySelector('[part=panel]')).transitionDuration
    ),
    '0s'
  )
}
