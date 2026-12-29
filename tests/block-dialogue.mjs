import assert from 'node:assert/strict'

// Use the gallery entry and then mount the same standalone modules with
// controllable transports. No real clipboard, account or booking is used.
export async function testBlockDialogue(page, base) {
  const value = (el, key) => el.evaluate((node, key) => node[key], key)
  const narrow = async (root) => {
    assert.ok(
      await root.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      'The block must fit the host.'
    )
  }
  const start = async (id, width) => {
    await page.setViewportSize({ width, height: 830 })
    await page.goto(base + '#blocks/' + id)
    const root = page.locator('[data-block="' + id + '"]')
    await root.waitFor()
    return root
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const chat = await start('assistant', 390)
  const field = chat.locator('grow-textarea textarea')
  const send = chat.locator('[data-send]')
  const turns = chat.locator('[data-turn]')
  const latest = turns.last()
  const waitTurn = (state) => chat.locator('[data-turn]:last-child[data-state="' + state + '"]').waitFor()
  await waitTurn('complete')
  await narrow(chat)
  await field.fill('想骑行')
  await field.dispatchEvent('keydown', {
    key: 'Enter',
    isComposing: true,
    composed: true,
    bubbles: true
  })
  assert.equal(await turns.count(), 1)
  await field.press('Shift+Enter')
  assert.ok((await field.inputValue()).includes('\n'))
  await field.press('Enter')
  await waitTurn('streaming')
  await send.click()
  await waitTurn('stopped')
  assert.equal(await turns.count(), 2)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await latest.locator('[data-regenerate]').click()
  await waitTurn('complete')
  assert.equal(await turns.count(), 2)
  const reply = latest.locator('grow-stream')
  const first = await value(reply, 'text')
  await latest.locator('[data-regenerate]').click()
  await waitTurn('complete')
  assert.notEqual(await value(reply, 'text'), first)
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.exampleCopy = text
        }
      }
    })
  })
  await latest.locator('grow-copy').getByRole('button', { name: '复制', exact: true }).click()
  assert.equal(await page.evaluate(() => window.exampleCopy), await value(reply, 'text'))
  await chat.getByRole('switch').click()
  await chat.locator('[data-prompt]').last().click()
  await waitTurn('failed')
  await latest.locator('[data-regenerate]').click()
  await waitTurn('complete')
  assert.equal(await turns.count(), 3)
  await chat.locator('[data-new]').click()
  await chat.locator('[data-keep]').click()
  assert.equal(await turns.count(), 3)
  await chat.locator('[data-new]').click()
  await chat.locator('[data-clear]').click()
  await chat.locator('[data-intro]').waitFor()
  assert.equal(await turns.count(), 0)

  const book = await start('booking', 1150)
  const submit = book.locator('[data-submit]')
  const radio = book.locator('[data-slots] grow-radio')
  const receipt = book.locator('[data-receipt]')
  const selected = () => value(book.locator('[data-slots]'), 'value')
  await radio.first().waitFor()
  assert.equal(await radio.count(), 6)
  assert.equal(await selected(), '08:00')
  assert.equal(await value(radio.nth(1), 'disabled'), true)
  await radio.nth(2).click()
  assert.equal(await selected(), '12:00')
  await book.locator('[part=increment]').click()
  assert.equal(await selected(), '')
  assert.equal(await value(submit, 'disabled'), true)
  await radio.nth(3).click()
  await book.getByRole('switch').click()
  await submit.click()
  await book.locator('[data-issue]').waitFor()
  assert.equal(await selected(), '14:00')
  await submit.click()
  await receipt.waitFor()
  assert.equal(await receipt.locator('[data-ticket-people]').textContent(), '3 位')
  const id = await receipt.locator('[data-ticket-id]').textContent()
  await book.locator('[data-edit]').click()
  await radio.first().waitFor()
  assert.equal(await value(submit, 'disabled'), true)
  await radio.first().click()
  await book.locator('[data-back]').click()
  assert.equal(await receipt.locator('[data-ticket-time]').textContent(), '14:00')
  await book.locator('[data-edit]').click()
  await radio.first().click()
  await submit.click()
  await receipt.waitFor()
  assert.equal(await receipt.locator('[data-ticket-id]').textContent(), id)
  assert.equal(await receipt.locator('[data-ticket-time]').textContent(), '08:00')
  await page.setViewportSize({ width: 320, height: 740 })
  await narrow(book)
  await book.locator('[data-cancel]').click()
  await book.locator('[data-keep]').click()
  assert.ok(await receipt.isVisible())
  await book.locator('[data-cancel]').click()
  await book.locator('[data-confirm-cancel]').click()
  await book.locator('[data-again]').waitFor()
  await book.locator('[data-again]').click()
  await radio.first().waitFor()
  await narrow(book)

  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    window.dialogueBlocks = {}
    for (const name of ['assistant', 'booking']) {
      const { default: block } = await import('./blocks/' + name + '.js')
      window.dialogueBlocks[name] = block
      await Promise.all(block.imports.map((module) => import('./' + module + '.js')))
      const sheet = document.createElement('link')
      sheet.rel = 'stylesheet'
      sheet.href = './blocks/' + name + '.css'
      document.head.append(sheet)
    }
    window.mountBlock = (name, options) => {
      window.previewLife?.abort()
      const root = document.createElement('section')
      root.dataset.block = name
      root.innerHTML = window.dialogueBlocks[name].html()
      document.body.replaceChildren(root)
      window.previewLife = new AbortController()
      window.dialogueBlocks[name].mount(root, window.previewLife.signal, options)
    }
    window.calls = []
    window.deferred = (request) => new Promise((resolve, reject) => calls.push({ request, resolve, reject }))
    mountBlock('assistant', { reply: deferred })
  })
  const count = () => page.evaluate(() => calls.length)
  const resolve = (response) => page.evaluate((response) => calls.at(-1).resolve(response), response)
  await field.fill('第一条')
  await send.click()
  await send.click()
  assert.equal(await page.evaluate(() => calls[0].request.signal.aborted), true)
  await field.fill('第二条')
  await field.press('Enter')
  await page.evaluate(() => calls[0].resolve('过期回复'))
  await resolve('<img src="ignored"> 纯文本')
  await waitTurn('complete')
  assert.equal(await latest.locator('img').count(), 0)
  assert.equal(await value(reply, 'text'), '<img src="ignored"> 纯文本')
  await latest.locator('[data-regenerate]').click()
  await page.evaluate(() => calls.at(-1).reject(Error('offline')))
  await waitTurn('failed')
  assert.equal(await value(reply, 'text'), '<img src="ignored"> 纯文本')
  await field.fill('再补一句')
  await send.click()
  assert.deepEqual(await page.evaluate(() => calls.at(-1).request.messages.map((m) => [m.role, m.content])), [
    ['user', '第二条'],
    ['assistant', '<img src="ignored"> 纯文本'],
    ['user', '再补一句']
  ])
  await page.evaluate(() => previewLife.abort())
  assert.equal(await page.evaluate(() => calls.at(-1).request.signal.aborted), true)
  await resolve('不能回写')
  assert.equal(await turns.count(), 0)

  await page.evaluate(() => {
    window.released = false
    mountBlock('assistant', {
      reply: () => ({
        [Symbol.asyncIterator]() {
          let first = true
          return {
            next() {
              if (first) {
                first = false
                return Promise.resolve({ value: '已接收', done: false })
              }
              return new Promise((resolve) => (window.unblock = resolve))
            },
            return() {
              window.released = true
              return { done: true }
            }
          }
        }
      })
    })
  })
  await field.fill('停止试验')
  await send.click()
  await waitTurn('streaming')
  await field.press('Escape')
  await waitTurn('stopped')
  assert.ok(await page.evaluate(() => window.released))
  await page.evaluate(() => window.unblock({ done: false, value: '过期片段' }))
  assert.doesNotMatch(await value(reply, 'text'), /过期片段/)

  await page.evaluate(() => {
    window.calls = []
    mountBlock('booking', {
      today: '2028-01-30',
      availability: deferred,
      save: deferred,
      cancel: deferred
    })
  })
  const cal = book.locator('grow-calendar')
  await cal.locator('[part=next]').click()
  await cal.locator('[data-date="2028-02-29"]').click()
  assert.equal(await count(), 2)
  assert.equal(await page.evaluate(() => calls[0].request.signal.aborted), true)
  await page.evaluate(() => calls[0].resolve([{ time: '07:30', remaining: 6 }]))
  await page.evaluate(() => calls[1].reject(Error('network')))
  await book.locator('[data-reload]').click()
  await resolve([{ time: '11:00', remaining: 0 }])
  await book.locator('[data-next-day]').click()
  assert.equal(await page.evaluate(() => calls.at(-1).request.date), '2028-03-01')
  await resolve([{ time: '10:00', remaining: 3 }])
  await radio.first().waitFor()
  assert.equal(await selected(), '10:00')
  await submit.click()
  assert.equal(await page.evaluate(() => calls.at(-1).request.people), 2)
  await page.evaluate(() => calls.at(-1).reject(Error('network')))
  await book.locator('[data-issue]').waitFor()
  await submit.click()
  assert.ok(await page.evaluate(() => calls.at(-1).request.requestId === calls.at(-2).request.requestId))
  await page.evaluate(() => calls.at(-1).reject(Object.assign(Error('slot closed'), { code: 'FULL' })))
  await page.waitForFunction(() => !('requestId' in calls.at(-1).request))
  await resolve([
    { time: '10:00', remaining: 0 },
    { time: '11:00', remaining: 3 }
  ])
  await radio.nth(1).waitFor()
  assert.equal(await selected(), '')
  assert.ok(await value(submit, 'disabled'))
  await radio.nth(1).click()
  await submit.click()
  await resolve({ id: 'A-108' })
  await receipt.waitFor()
  await book.locator('[data-cancel]').click()
  await book.locator('[data-confirm-cancel]').click()
  assert.equal(await page.evaluate(() => calls.at(-1).request.reservation.id), 'A-108')
  await page.evaluate(() => calls.at(-1).reject(Error('network')))
  await book.locator('[data-cancel-error]').waitFor()
  await book.locator('[data-confirm-cancel]').click()
  await page.evaluate(() => previewLife.abort())
  assert.equal(await page.evaluate(() => calls.at(-1).request.signal.aborted), true)
  await resolve(null)
  assert.ok(await book.locator('[data-again]').isHidden())
}
