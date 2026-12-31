import assert from 'node:assert/strict'

export async function testLongContent(page, base) {
  await page.goto(base + 'fixture.html')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(async () => {
    await Promise.all(['sidebar', 'mobile', 'social'].map((name) => import('./' + name + '.js')))
    document.body.innerHTML = `<grow-sidebar label="相册" style="height:346px;max-width:740px">
      <div id="lead" style="height:120px"></div>
      <div style="overflow:auto">
        <grow-read-more lines="3"></grow-read-more>
      </div>
      <div style="height:540px">小节之后的评论</div>
    </grow-sidebar>`
    document.querySelector('grow-read-more').textContent = '这是第 037 期的一段试读文字。\n'.repeat(46)
  })
  const side = page.locator('grow-sidebar')
  const box = side.locator('[part=content][tabindex]')
  const more = page.locator('grow-read-more')
  const fold = more.locator('button')
  await fold.waitFor()
  await box.evaluate((el) => {
    el.style.overflowAnchor = 'none'
    el.scrollTop = 73
  })
  const before = await more.evaluate((el) => el.getBoundingClientRect().top)
  await fold.press('Enter')
  await box.evaluate((el) => (el.scrollTop = 630))
  await fold.click()
  await page.waitForFunction(() => !document.querySelector('grow-read-more').expanded)
  const after = await more.evaluate((el) => el.getBoundingClientRect().top)
  assert.ok(
    Math.abs(after - before) <= 1,
    'restore the visible line in the slotted scroller: ' + before + ' vs ' + after
  )
  // Growing content above the paragraph changes scrollTop, not the user's anchor.
  await fold.click()
  await page.locator('#lead').evaluate((el) => (el.style.height = '178px'))
  await box.evaluate((el) => (el.scrollTop = 610))
  await fold.click()
  assert.ok(Math.abs((await more.evaluate((el) => el.getBoundingClientRect().top)) - before) <= 1)

  await side.evaluate((el) => {
    el.innerHTML = `<grow-infinite-list batch-size="1" distance="80"><div style="height:315px">第一张</div></grow-infinite-list>
      <a href="#end" id="footer">摄影说明</a>`
    const list = el.querySelector('grow-infinite-list')
    window.jobs = []
    list.addEventListener('load', ({ detail }) => jobs.push(detail))
    el.shadowRoot.querySelector('[part=content]').scrollTop = 0
    list.autoLimit = 2
  })
  const flow = side.locator('grow-infinite-list')
  const next = flow.locator('[part=more]')
  const footer = page.locator('#footer')
  const add = (done) =>
    flow.evaluate((el, done) => {
      const child = document.createElement('button')
      child.type = 'button'
      child.textContent = '新照片 ' + jobs.length
      child.style.height = '156px'
      el.append(child)
      jobs.at(-1).finish({ done })
    }, done)
  const bottom = () => box.evaluate((el) => (el.scrollTop = el.scrollHeight))
  await page.waitForFunction(() => jobs.length === 1)
  assert.equal(await box.evaluate((el) => el.scrollTop), 0)
  await footer.focus()
  await add(false)
  assert.equal(await footer.evaluate((b) => b === document.activeElement), true)
  await bottom()
  await page.waitForFunction(() => jobs.length === 2)
  await add(false)
  await bottom()
  await page.waitForTimeout(100)
  assert.deepEqual(await page.evaluate(() => jobs.map((j) => j.manual)), [false, false])
  assert.ok(
    await footer.evaluate(
      (el) =>
        el.getBoundingClientRect().bottom <=
        el.parentElement.shadowRoot.querySelector('[part=content]').getBoundingClientRect().bottom + 1
    )
  )
  await next.press('Enter')
  await page.evaluate(() => jobs.at(-1).finish({ error: '网络中断' }))
  await flow.getByRole('button', { name: '重试' }).press('Enter')
  await footer.focus()
  await add(true)
  assert.ok(await footer.evaluate((el) => el === document.activeElement))
  assert.match(await flow.getByRole('status').textContent(), /已到底/)
  await flow.evaluate((el) => {
    el.autoLimit = 0
    el.reset()
    document.activeElement.blur()
    el.load()
  })
  await add(false)
  assert.ok(
    await page.evaluate(() => document.activeElement === document.body),
    'calling load() with no button focus must not move the reader'
  )
  await flow.getByRole('button', { name: '再加载 1 条' }).press('Enter')
  await add(true)
  assert.ok(await flow.evaluate((el) => document.activeElement === el.lastElementChild))

  await page.goto(base + '#components/pagination')
  const demo = page.locator('[data-demo=pagination][data-full]')
  const rolls = demo.getByRole('list', { name: '旅行底片' })
  const pager = demo.locator('grow-pagination')
  await pager.waitFor()
  const y = (await pager.boundingBox()).y
  await rolls.evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  assert.equal((await pager.boundingBox()).y, y)
  await pager.locator('[part=next]').click()
  assert.equal(await rolls.evaluate((el) => el.scrollTop), 0)
  assert.match(await rolls.locator('[role=listitem]').first().textContent(), /026/)
  assert.equal(await pager.evaluate((el) => el.page), 2)
  await page.goto(base + '#components/infinite-list')
  const moreDemo = page.locator('[data-demo=infinite-list][data-full]')
  const scroller = moreDemo.locator('section[tabindex]')
  const list = moreDemo.locator('grow-infinite-list')
  await list.waitFor()
  for (const n of [8, 10]) {
    await scroller.evaluate((el) => (el.scrollTop = el.scrollHeight))
    await page.waitForFunction(
      (n) => document.querySelector('[data-full] grow-infinite-list').childElementCount === n,
      n
    )
  }
  await moreDemo.locator('[data-footnote]').click()
  await moreDemo.locator('output').waitFor()
  assert.equal(await list.evaluate((el) => el.childElementCount), 10)
  await list.locator('[part=more]').click()
  assert.equal(await list.evaluate((el) => el.childElementCount), 12)
  assert.match(await list.getByRole('status').textContent(), /已到底/)
}
