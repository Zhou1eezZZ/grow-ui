import assert from 'node:assert/strict'

export async function testReading(page, base) {
  await page.goto(base + 'fixture.html')
  await page.setViewportSize({ width: 320, height: 800 })
  await page.evaluate(async () => {
    // Keep the test isolated from the user's system clipboard. A resolved
    // write, a pending write and a rejected write exercise different states.
    window.writes = []
    window.writeMode = 'ok'
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(value) {
          window.writes.push(value)
          if (window.writeMode === 'deny') throw new DOMException('Denied', 'NotAllowedError')
          if (window.writeMode === 'wait')
            await new Promise((resolve) => {
              window.finishWrite = resolve
            })
        }
      }
    })
    document.body.innerHTML = `<style>
        main{width:230px}#panel{height:180px;overflow:auto}
        #article h2,#article h3{margin:0;font:600 16px/32px system-ui;height:32px}
        #article section{height:168px}#article footer{height:24px}
      </style>
      <main>
        <grow-ellipsis id="name" mode="middle" tail="9">路书👩🏽‍💻_海岸拍摄计划_第三次校对_最终版_2026-12.pdf</grow-ellipsis>
        <grow-copy for="name" label="复制文件名"></grow-copy>
        <grow-reading-progress target="panel" label="章节进度" show-value></grow-reading-progress>
        <grow-anchor label="文章目录" target="panel" offset="12"></grow-anchor>
        <div id="panel" tabindex="0">
          <article id="article">
            <h2 id="morning">晨间</h2><section>走过车站</section>
            <h3 id="noon" tabindex="0">午间</h3><section>经过长堤</section>
            <h2 id="evening" data-anchor="黄昏">暮色</h2><footer>灯塔</footer>
          </article>
        </div>
        <div id="page-tail" style="height:1200px"></div>
      </main>`
    await import('./reading.js')
    window.readerEvents = []
    for (const type of ['toggle', 'grow-copy', 'copy-error', 'jump']) {
      document.addEventListener(type, (e) => {
        if (e.composed && e.bubbles) window.readerEvents.push([type, e.detail])
      })
    }
  })
  const events = () => page.evaluate(() => window.readerEvents.splice(0))
  const button = (name) => page.getByRole('button', { name, exact: true })
  const link = (name) => page.getByRole('link', { name, exact: true })
  const ellipsis = page.locator('grow-ellipsis')
  const full = await ellipsis.evaluate((el) => el.text)
  const shown = () => ellipsis.evaluate((el) => el.displayText)
  assert.ok((await shown()).includes('…') && (await shown()).endsWith('.pdf'))
  assert.equal(await ellipsis.evaluate((el) => el.shadowRoot.getElementById('original').textContent), full)
  await button('展开完整文本').press('Enter')
  assert.equal(await shown(), full)
  await page.keyboard.press('Escape')
  assert.deepEqual(await events(), [
    ['toggle', { expanded: true }],
    ['toggle', { expanded: false }]
  ])
  await ellipsis.evaluate((el) => {
    el.mode = 'start'
  })
  assert.ok((await shown()).startsWith('…') && (await shown()).endsWith('.pdf'))
  await ellipsis.evaluate((el) => {
    el.mode = 'end'
  })
  assert.ok((await shown()).endsWith('…'))
  await ellipsis.evaluate((el) => {
    el.text = '👩🏽‍💻'.repeat(20)
  })
  assert.equal((await shown()).replaceAll('👩🏽‍💻', ''), '…')
  await ellipsis.evaluate((el) => {
    el.text = '海边电台 2026.wav'
  })
  assert.equal(await ellipsis.evaluate((el) => el.overflow), false)
  await ellipsis.evaluate((el) => {
    el.style.width = '94px'
  })
  await button('展开完整文本').waitFor()
  await ellipsis.evaluate((el) => {
    el.style.width = ''
    el.text = '短名'
  })
  assert.equal(await button('展开完整文本').count(), 0)
  await ellipsis.evaluate((el) => {
    el.removeAttribute('text')
    el.mode = 'middle'
  })
  await button('展开完整文本').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)

  const copy = page.locator('grow-copy')
  const action = copy.locator('[part=button]')
  await action.press('Space')
  assert.equal(await copy.evaluate((el) => el.state), 'copied')
  assert.deepEqual(await page.evaluate(() => window.writes), [full])
  assert.deepEqual(await events(), [['grow-copy', { length: full.length }]])
  await copy.evaluate((el) => {
    window.writeMode = 'wait'
    el.value = '第 2 版'
    el.click()
    el.click()
  })
  assert.equal(await copy.evaluate((el) => el.state), 'copying')
  assert.deepEqual(await page.evaluate(() => window.writes), [full, '第 2 版'])
  assert.deepEqual(await events(), [])
  await copy.evaluate((el) => {
    el.value = '第 3 版'
    window.finishWrite()
  })
  assert.equal(await copy.evaluate((el) => el.state), 'idle')
  assert.deepEqual(await events(), [])
  await page.evaluate(() => {
    window.writeMode = 'deny'
  })
  await action.press('Enter')
  const fallback = page.getByRole('textbox', { name: '待手动复制的内容' })
  await fallback.waitFor()
  assert.deepEqual(
    await fallback.evaluate((el) => [el.value, el.selectionStart, el.selectionEnd, el.readOnly]),
    ['第 3 版', 0, 5, true]
  )
  assert.equal(await copy.evaluate((el) => el.state), 'fallback')
  assert.deepEqual(await events(), [['copy-error', { reason: 'clipboard' }]])
  await fallback.press('Escape')
  assert.equal(await action.evaluate((el) => el.matches(':focus')), true)
  await copy.evaluate((el) => {
    el.value = null
    el.htmlFor = 'missing'
  })
  assert.equal(await copy.evaluate((el) => el.copy()), false)
  assert.equal(await copy.evaluate((el) => el.state), 'empty')
  assert.deepEqual(await events(), [['copy-error', { reason: 'empty' }]])
  await copy.evaluate((el) => {
    el.disabled = true
  })
  assert.equal(await action.isDisabled(), true)

  const nav = page.locator('grow-anchor')
  const meter = page.locator('grow-reading-progress')
  const panel = page.locator('#panel')
  const y = () => panel.evaluate((el) => el.scrollTop)
  const current = (id) =>
    page.waitForFunction((id) => document.querySelector('grow-anchor').currentId === id, id)
  const reading = (value) =>
    page.waitForFunction((value) => document.querySelector('grow-reading-progress').value === value, value)
  await current('morning')
  assert.equal(await meter.evaluate((el) => el.value), 0)
  const route = page.url()
  await panel.evaluate((el) => {
    el.scrollTop = 64
  })
  await reading(23)
  await link('晨间').press('ArrowRight')
  assert.equal(await link('午间').evaluate((el) => el.matches(':focus')), true)
  await page.keyboard.press('Enter')
  assert.equal(await y(), 188)
  assert.equal(await page.evaluate(() => document.activeElement.id), 'noon')
  assert.equal(await link('午间').getAttribute('aria-current'), 'location')
  assert.equal(page.url(), route)
  assert.deepEqual(await events(), [['jump', { id: 'noon', label: '午间' }]])
  await button('返回阅读位置').click()
  assert.equal(await y(), 64)
  assert.equal(await page.evaluate(() => document.activeElement.id), 'morning')
  assert.equal(await page.locator('#noon').getAttribute('tabindex'), '0')
  assert.equal(await nav.evaluate((el) => el.canGoBack), false)
  await link('黄昏').press('Space')
  assert.equal(await page.locator('#morning').getAttribute('tabindex'), null)
  await current('evening')
  await reading(100)
  assert.equal(await meter.evaluate((el) => el.ratio), 1)
  assert.equal(await nav.evaluate((el) => el.goTo('missing')), false)
  await panel.evaluate((el) => {
    el.scrollTop = 155
  })
  await current('noon')
  await panel.evaluate((el) => {
    el.scrollTop = 124
  })
  await current('morning')
  await page.locator('#panel footer').evaluate((el) => {
    el.style.height = '148px'
  })
  await reading(31)
  await panel.evaluate((el) => {
    el.style.height = '660px'
  })
  await reading(100)
  assert.equal(await nav.locator('[aria-current]').count(), 1)

  await meter.evaluate((el) => {
    el.target = 'not-here'
  })
  assert.equal(await meter.locator('[role=progressbar]').getAttribute('aria-valuenow'), null)
  await meter.evaluate((el) => {
    el.target = document.getElementById('panel')
  })
  await reading(100)
  await panel.evaluate((el) => {
    el.style.height = '180px'
    el.scrollTop = 0
  })
  await reading(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await nav.evaluate((el) => {
    el.vertical = true
    el.goTo('evening')
  })
  assert.equal(await y(), 388)
  await nav.evaluate((el) => {
    const old = document.getElementById('panel')
    const next = old.cloneNode(true)
    next.querySelector('h2').textContent = '日出'
    old.replaceWith(next)
  })
  await link('日出').waitFor()
  assert.equal(await nav.evaluate((el) => el.canGoBack), false)
  await meter.evaluate((el) => {
    el.target = null
    el.article = 'article'
  })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForFunction(
    () => document.querySelector('grow-reading-progress').viewport === document.scrollingElement
  )
  await meter.evaluate((el) => (el.article = ''))
  await reading(0)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await reading(100)
  await nav.evaluate((el) => {
    const parent = el.parentElement
    el.remove()
    parent.prepend(el)
  })
  await current('morning')
  assert.equal(await nav.evaluate((el) => el.headings.length), 3)
}
