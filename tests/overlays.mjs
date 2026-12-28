import assert from 'node:assert/strict'

export async function testOverlays(page, baseURL) {
  await page.goto(baseURL + 'fixture.html')
  await page.evaluate(async () => {
    const { notify } = await import('./grow-ui.js')
    document.documentElement.style.setProperty('overflow-y', 'auto', 'important')
    document.body.innerHTML = `
      <grow-button id="opener">编辑</grow-button>
      <grow-dialog id="editor" heading="编辑歌单">
        <form method="dialog"><input aria-label="歌单名" autofocus><button value="saved">保存</button></form>
        <grow-button slot="footer" id="done">完成</grow-button>
      </grow-dialog>
      <grow-dialog id="confirm" heading="确认删除">删除后将无法恢复</grow-dialog>`
    const editor = document.querySelector('#editor')
    window.overlays = { notify, events: [] }
    document.querySelector('#opener').addEventListener('click', () => editor.showModal())
    document.querySelector('#done').addEventListener('click', () => editor.close('done'))
    editor.addEventListener('cancel', (event) => window.overlays.events.push(['cancel', event.cancelable]))
    document.body.addEventListener('close', (event) => {
      window.overlays.events.push([event.target.id, event.detail.returnValue])
    })
  })
  const editor = page.locator('#editor')
  const show = () => editor.evaluate((el) => el.showModal())
  const open = () => editor.evaluate((el) => el.open && el.shadowRoot.querySelector('dialog').open)
  const events = () => page.evaluate(() => window.overlays.events.splice(0))
  const locked = () => page.evaluate(() => document.documentElement.style.overflowY)
  const opener = page.getByRole('button', { name: '编辑', exact: true })
  const active = (target) => target.evaluate((el) => el === el.getRootNode().activeElement)

  await opener.press('Enter')
  assert.equal(await open(), true)
  assert.equal(await page.getByRole('dialog', { name: '编辑歌单' }).count(), 1)
  assert.equal(await active(page.getByRole('textbox', { name: '歌单名' })), true)
  assert.equal(await locked(), 'hidden')
  const closeButton = editor.getByRole('button', { name: '关闭', exact: true })
  const done = page.getByRole('button', { name: '完成' })
  await closeButton.press('Shift+Tab')
  assert.equal(await active(done), true)
  await page.keyboard.press('Tab')
  assert.equal(await active(closeButton), true)
  await editor.evaluate((el) => el.addEventListener('cancel', (e) => e.preventDefault(), { once: true }))
  await page.keyboard.press('Escape')
  assert.equal(await open(), true)
  assert.deepEqual(await events(), [['cancel', true]])
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.querySelector('#editor').open)
  assert.equal(await active(opener), true)
  assert.deepEqual(await events(), [
    ['cancel', true],
    ['editor', '']
  ])
  assert.equal(await locked(), 'auto')
  assert.equal(
    await page.evaluate(() => document.documentElement.style.getPropertyPriority('overflow-y')),
    'important'
  )

  // Reopening before the native close event fires must not close the new instance.
  await editor.evaluate((el) => {
    el.showModal()
    el.close('first')
    el.close('duplicate')
    el.open = true
    el.heading = '<em>保存</em>'
  })
  assert.equal(await page.getByRole('dialog', { name: '<em>保存</em>' }).count(), 1)
  assert.equal(await editor.locator('em').count(), 0)
  await page.getByRole('button', { name: '保存', exact: true }).click()
  assert.equal(await editor.evaluate((el) => el.returnValue), 'saved')
  assert.deepEqual(await events(), [
    ['editor', 'first'],
    ['editor', 'saved']
  ])

  await show()
  const box = await editor.locator('dialog').boundingBox()
  await page.mouse.move(box.x + 12, box.y + 25)
  await page.mouse.down()
  await page.mouse.move(5, 5)
  await page.mouse.up()
  assert.equal(await open(), true)
  await page.mouse.click(5, 5)
  assert.deepEqual(await events(), [
    ['cancel', true],
    ['editor', '']
  ])

  const viewport = page.viewportSize()
  await page.setViewportSize({ width: 340, height: 580 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  try {
    const rect = await editor.evaluate((el) => {
      el.setAttribute('data-grow-theme', 'dark')
      el.heading = '填写说明'
      el.querySelector('form').replaceWith('很长的内容'.repeat(250))
      el.showModal()
      const panel = el.shadowRoot.querySelector('dialog')
      const body = el.shadowRoot.querySelector('section')
      const footer = el.querySelector('#done').getBoundingClientRect()
      return [
        panel.scrollWidth <= panel.clientWidth,
        body.scrollHeight > body.clientHeight,
        footer.bottom <= innerHeight,
        panel.getAnimations().length,
        getComputedStyle(panel).backgroundColor
      ]
    })
    assert.deepEqual(rect.slice(0, 4), [true, true, true, 0])
    assert.equal(
      await editor.evaluate((el) => {
        const body = el.shadowRoot.querySelector('section')
        body.scrollTop = 300
        el.close('reading')
        el.showModal()
        return body.scrollTop
      }),
      0
    )
    assert.deepEqual(await events(), [['editor', 'reading']])
    assert.equal(
      rect[4],
      await editor.evaluate((el) => {
        const probe = document.createElement('span')
        probe.style.backgroundColor = 'var(--grow-surface)'
        el.append(probe)
        return getComputedStyle(probe).backgroundColor
      })
    )
    assert.deepEqual(
      await editor.evaluate((el) => {
        const toast = window.overlays.notify('修改未保存，请检查输入。'.repeat(40), { tone: 'error' })
        const message = toast.shadowRoot.querySelector('[part=message]')
        const panel = toast.shadowRoot.querySelector('[part=panel]')
        const bottom = panel.getBoundingClientRect().bottom
        return [
          message.scrollHeight > message.clientHeight,
          bottom <= el.querySelector('#done').getBoundingClientRect().top,
          panel.getAnimations().length
        ]
      }),
      [true, true, 0]
    )
    await done.click()
    assert.equal(await editor.locator('grow-toast').count(), 0)
    assert.deepEqual(await events(), [['editor', 'done']])

    // Nested locks survive removal of the lower layer. Removing the last restores the host.
    await opener.focus()
    await show()
    await page.locator('#confirm').evaluate((el) => el.showModal())
    await editor.evaluate((el) => el.remove())
    assert.equal(await locked(), 'hidden')
    await page.locator('#confirm').evaluate((el) => el.remove())
    assert.equal(await locked(), 'auto')
    assert.equal(await active(opener), true)

    assert.deepEqual(
      await page.evaluate(() => {
        const item = document.createElement('grow-dialog')
        item.setAttribute('aria-label', '临时信息')
        item.open = true
        const native = item.shadowRoot.querySelector('dialog')
        const values = [native.open]
        document.body.append(item)
        values.push(native.open)
        item.remove()
        values.push(native.open)
        document.body.append(item)
        values.push(native.open)
        item.remove()
        return values
      }),
      [false, true, false, true]
    )
    assert.equal(await locked(), 'auto')
    assert.equal(await active(opener), true)
  } finally {
    if (viewport) await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: null })
  }

  // A newer message replaces the previous one and survives the old timeout.
  const status = page.getByRole('status')
  const persistent = () => page.evaluate(() => window.overlays.toast.open)
  assert.equal(
    await page.evaluate(() => {
      const o = window.overlays
      o.toast = o.notify('旧消息', { duration: 60 })
      return o.notify('<img src=x> 保存失败', { tone: 'error' }) === o.toast
    }),
    true
  )
  await page.waitForTimeout(130)
  assert.equal(await persistent(), true)
  assert.equal(await status.count(), 1)
  assert.equal(await status.textContent(), '<img src=x> 保存失败')
  assert.equal(await status.locator('img').count(), 0)
  assert.equal(await active(opener), true)

  // Start the short timer only after the pointer is resting on the toast.
  await status.hover()
  await page.evaluate(() => window.overlays.notify('悬停暂停', { duration: 100 }))
  await page.waitForTimeout(180)
  assert.equal(await persistent(), true)
  const dismiss = page.getByRole('button', { name: '关闭提示' })
  await dismiss.focus()
  await page.mouse.move(5, 5)
  await page.waitForTimeout(180)
  assert.equal(await persistent(), true)
  await opener.focus()
  await page.waitForFunction(() => !window.overlays.toast.open)
  await page.evaluate(() => window.overlays.notify('操作完成', { tone: 'success', duration: 0 }))
  await dismiss.press('Enter')
  assert.equal(await persistent(), false)
  assert.equal(await active(opener), true)

  assert.deepEqual(
    await page.evaluate(() => {
      const own = document.createElement('grow-toast')
      own.show('手动提示', { duration: 0 })
      document.body.append(own)
      const first = own.open
      const other = window.overlays.notify('只有一条', { duration: 0 })
      const second = [own.open, other.open]
      other.remove()
      own.remove()
      return [first, ...second, other.open]
    }),
    [true, false, true, false]
  )
}
