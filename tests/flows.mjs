import assert from 'node:assert/strict'

export async function testFlows(p, base) {
  await p.goto(base + 'fixture.html')
  await p.evaluate(async () => {
    await import('./flows.js')
    document.body.innerHTML = `<main style="width:300px;padding:10px">
   <grow-form-summary for="address"></grow-form-summary>
   <form id="address"><grow-input name="address" label="收件人" required></grow-input><input aria-label="邮箱" required type="email"></form>
   <grow-uploader multiple limit="3" max-bytes="20" accept="image/*,.txt" concurrency="2"></grow-uploader>
   <grow-hold-confirm duration="350"></grow-hold-confirm></main>`
  })
  const summary = p.locator('grow-form-summary')
  const count = () => summary.evaluate((el) => el.issues.length)
  assert.equal(await count(), 0)
  await p.locator('form').evaluate((el) => el.checkValidity())
  assert.equal(await count(), 2)
  await summary.locator('button').first().click()
  assert.ok(await p.locator('grow-input').evaluate((el) => el.matches(':focus-within')))
  await p.locator('grow-input input').fill('林')
  assert.equal(await count(), 1)
  await summary.locator('button').first().click()
  assert.ok(await p.locator('input[type=email]').evaluate((el) => el.matches(':focus')))
  await p.locator('input[type=email]').fill('member@example.org')
  assert.equal(await count(), 0)
  await p.locator('form').evaluate((el) => el.reset())
  assert.equal(await count(), 0)
  assert.equal(await summary.evaluate((el) => el.show()), 2)
  await p.locator('form').evaluate((el) => el.reset())
  await p.evaluate(() => import('./i18n.js').then(({ setLanguage }) => setLanguage('en')))
  await summary.evaluate((el) => el.show())
  assert.equal(await summary.locator('b').innerText(), 'Check 2 fields')
  const queue = p.locator('grow-uploader')
  const result = await queue.evaluate((el) => {
    window.actions = []
    window.finished = []
    window.rejected = []
    window.queueChanges = []
    el.addEventListener('grow-queue-change', (e) =>
      queueChanges.push([e.detail.reason, e.detail.ids, e.detail.items.length])
    )
    el.addEventListener('grow-reject', (e) => rejected.push(e.detail.reason))
    el.addEventListener('grow-upload', (e) => finished.push([e.detail.id, e.detail.state]))
    const ids = el.add([
      new File(['x'], '<img>.txt'),
      new File(['a'.repeat(21)], 'big.txt'),
      new File(['x'], 'other.pdf'),
      new File(['b'], 'image', { type: 'image/png' }),
      new File(['c'], 'test.txt'),
      new File(['e'], 'extra.txt')
    ])
    return [ids, rejected, el.items.map((i) => i.state)]
  })
  assert.deepEqual(result, [
    [1, 2, 3],
    ['size', 'type', 'limit'],
    ['queued', 'queued', 'queued']
  ])
  assert.equal(await queue.locator('img').count(), 0)
  assert.ok(await queue.locator('[part=start]').isHidden())
  await queue.evaluate((el) => {
    el.upload = (file, options) =>
      new Promise((resolve, reject) => actions.push({ file, options, resolve, reject }))
    el.start()
    el.start()
  })
  assert.equal(await p.evaluate(() => actions.length), 2)
  assert.equal(
    await queue.evaluate((el) => {
      actions[0].options.progress(0.7)
      actions[0].options.progress(0.3)
      return el.items[0].progress
    }),
    0.7
  )
  const first = queue.locator('[part=file]').first()
  const rowFocused = () => first.evaluate((el) => el.matches(':focus'))
  await queue.getByRole('button', { name: 'Cancel upload <img>.txt' }).press('Enter')
  assert.ok(await rowFocused())
  assert.deepEqual(await p.evaluate(() => [actions.length, actions[0].options.signal.aborted]), [3, true])
  await p.evaluate(() => {
    actions[0].resolve('stale')
    actions[1].reject(Error('offline'))
    actions[2].resolve('done')
  })
  assert.deepEqual(await queue.evaluate((el) => el.items.map((i) => i.state)), [
    'cancelled',
    'failed',
    'done'
  ])
  await first.locator('[part=retry]').press('Enter')
  assert.ok(await rowFocused())
  await queue.evaluate((el) => el.retry(2))
  await p.waitForFunction(() => actions.length === 5)
  await first.locator('[part=cancel]').focus()
  await p.evaluate(() => {
    actions[0].options.progress(1)
    actions[3].resolve('fresh')
  })
  assert.equal(await queue.evaluate((el) => el.items[0].result), 'fresh')
  assert.ok(await rowFocused())
  assert.equal(await queue.evaluate((el) => el.items[2].progress), 1)
  await queue.evaluate((el) => el.clear())
  assert.deepEqual(await p.evaluate(() => queueChanges), [
    ['add', [1, 2, 3], 3],
    ['retry', [1], 3],
    ['retry', [2], 3],
    ['clear', [1, 2, 3], 0]
  ])
  assert.equal(await p.evaluate(() => actions[4].options.signal.aborted), true)
  await p.evaluate(() => actions[4].resolve('orphan'))
  assert.deepEqual(await p.evaluate(() => finished), [
    [1, 'cancelled'],
    [2, 'failed'],
    [3, 'done'],
    [1, 'done']
  ])
  await queue.evaluate((el) => {
    el.auto = true
    el.add([new File(['z'], 'x.txt')])
  })
  await p.waitForFunction(() => actions.length === 6)
  await queue.evaluate((el) => {
    const parent = el.parentNode
    el.remove()
    parent.append(el)
  })
  assert.deepEqual(await queue.evaluate((el) => [actions.at(-1).options.signal.aborted, el.items[0].state]), [
    true,
    'cancelled'
  ])
  await p.evaluate(async () => {
    const { setLanguage } = await import('./i18n.js')
    setLanguage('zh-CN')
    window.events = []
    document.querySelector('grow-hold-confirm').addEventListener('confirm', (e) => events.push(e.detail.via))
  })
  const hold = p.locator('grow-hold-confirm')
  const button = hold.locator('button')
  await button.click()
  assert.deepEqual(await p.evaluate(() => events), [])
  const r = await button.boundingBox()
  await p.mouse.move(r.x + r.width / 2, r.y + 12)
  await p.mouse.down()
  await p.mouse.move(r.x - 3, r.y + 12)
  await p.mouse.move(r.x + 12, r.y + 12)
  await p.waitForTimeout(380)
  await p.mouse.up()
  assert.deepEqual(await p.evaluate(() => events), [])
  await p.mouse.down()
  await hold.locator('[data-ready]').waitFor()
  assert.deepEqual(await p.evaluate(() => events), [])
  await p.mouse.up()
  await button.press('Enter')
  await button.press('Enter')
  assert.deepEqual(await p.evaluate(() => events), ['hold'])
  await hold.evaluate((el) => el.reset())
  await button.press('Enter')
  await button.press('Escape')
  await button.press('Space')
  assert.deepEqual(await p.evaluate(() => events), ['hold'])
  await button.press('Space')
  assert.deepEqual(await p.evaluate(() => events), ['hold', 'activate'])
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await hold.evaluate((el) => {
    el.reset()
    el.disabled = true
  })
  assert.ok(await button.isDisabled())
  assert.equal(await hold.evaluate((el) => el.confirmed), false)
}
