import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

async function mobileDownload(browser, base) {
  const page = await browser.newPage({
    hasTouch: true,
    colorScheme: 'dark',
    viewport: { width: 390, height: 844 }
  })
  page.setDefaultTimeout(8500)
  const folder = await mkdtemp(join(tmpdir(), 'grow-order-'))
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  try {
    await page.goto(base + '#scenes/checkout')
    const demo = page.locator('[data-checkout]')
    const address = demo.locator('grow-address-card')
    const action = demo.locator('grow-cart-bar button')
    await address.locator('button').tap()
    const note = 'Private street 9912'
    await demo.locator('grow-input[name=street] input').fill(note)
    await demo.locator('[data-save]').tap()
    assert.ok((await address.getAttribute('address')).includes(note))
    await demo.locator('grow-coupon button').tap()
    await action.tap()
    await action.tap()
    await demo.locator('[data-receipt]').waitFor()
    assert.equal(await demo.locator('[data-total]').evaluate((el) => el.amount), 749)
    const wait = page.waitForEvent('download')
    await page.locator('[data-export-scene]').tap()
    const file = await wait
    const target = join(folder, 'checkout.html')
    await file.saveAs(target)
    const html = await readFile(target, 'utf8')
    assert.ok(!html.includes(note) && !html.includes('blob:'))
    await page.goto(pathToFileURL(target).href)
    await page.locator('[data-checkout][data-phase=draft]').waitFor()
    assert.equal(await page.locator(':not(:defined)').count(), 0)
    assert.equal(await demo.locator('grow-cart-bar').evaluate((el) => el.amount), 799)
    assert.ok(!(await address.getAttribute('address')).includes(note))
    await demo.locator('grow-stepper [part=increment]').tap()
    assert.equal(await demo.locator('grow-cart-bar').evaluate((el) => el.amount), 1598)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
    await rm(folder, { recursive: true, force: true })
  }
}

async function lateReply(page) {
  // Use an intentionally non-cancellable adapter. A response received after
  // stopping or leaving the checkout may never complete a newer submission.
  const result = await page.evaluate(async () => {
    const { checkoutView, connectCheckout } = await import('./checkout.js')
    const root = document.createElement('div')
    root.innerHTML = checkoutView()
    document.body.append(root)
    const calls = []
    const lifetime = new AbortController()
    connectCheckout(root, lifetime.signal, {
      submit(order, { signal }) {
        return new Promise((resolve) => calls.push({ order, signal, resolve }))
      }
    })
    const form = root.querySelector('[data-checkout]')
    const submit = () => form.querySelector('grow-cart-bar').checkout()
    submit()
    submit()
    const duplicate = submit()
    form.querySelector('[data-change]').click()
    submit()
    calls[0].resolve({ status: 'confirmed' })
    await Promise.resolve()
    const afterCancel = form.dataset.phase
    calls[1].resolve({ status: 'network' })
    await Promise.resolve()
    submit()
    submit()
    const sameKey = calls[2].order.requestId === calls[1].order.requestId
    const immutable = Object.isFrozen(calls[2].order) && Object.isFrozen(calls[2].order.address)
    lifetime.abort()
    calls[2].resolve({ status: 'confirmed' })
    await Promise.resolve()
    const afterLeave = form.dataset.phase
    root.remove()
    return {
      duplicate,
      afterCancel,
      afterLeave,
      sameKey,
      immutable,
      count: calls.length,
      aborted: [calls[0].signal.aborted, calls[2].signal.aborted]
    }
  })
  assert.deepEqual(result, {
    duplicate: false,
    afterCancel: 'pending',
    afterLeave: 'pending',
    sameKey: true,
    immutable: true,
    count: 3,
    aborted: [true, true]
  })
}

export async function testCheckout(page, base) {
  const outbound = []
  page.on('request', (request) => {
    if (request.method() !== 'GET' || (request.url().startsWith('http') && !request.url().startsWith(base)))
      outbound.push([request.method(), request.url()])
  })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.goto(base + '#scenes/checkout')
  const demo = page.locator('[data-checkout]')
  const at = (name) => demo.locator('[data-' + name + ']')
  const phase = (name) => page.locator('[data-checkout][data-phase="' + name + '"]').waitFor()
  const sku = demo.locator('grow-sku-picker')
  const qty = demo.locator('grow-stepper')
  const coupon = demo.locator('grow-coupon')
  const address = demo.locator('grow-address-card')
  const cart = demo.locator('grow-cart-bar')
  const action = cart.locator('button')
  const price = () => cart.evaluate((el) => [el.amount, el.count, el.disabled])
  const choose = (label) => sku.getByRole('button', { name: label, exact: true }).click()
  const scenario = async (name) => {
    const panel = demo.locator('grow-disclosure')
    if (!(await panel.evaluate((el) => el.open))) await panel.locator('[part=trigger]').click()
    await panel.getByRole('radio', { name }).click()
    assert.equal(await panel.getByRole('radio', { name, checked: true }).count(), 1)
  }
  await phase('draft')
  assert.deepEqual(await price(), [799, 1, false])
  assert.equal(await demo.locator(':not(:defined)').count(), 0)
  assert.equal(
    await demo
      .locator('input,button,select,textarea')
      .evaluateAll((elements) => elements.filter((node) => node.getRootNode() === document).length),
    0
  )
  const logic = await page.evaluate(async () => {
    const { createCheckoutData, validateAddress, checkoutQuote } = await import('./checkout.js')
    const data = createCheckoutData()
    data.variants[0].price = 0.1
    const address = validateAddress({ ...data.address, phone: '+86 138-0000-0000' }, data.regions)
    const missing = validateAddress({ ...data.address, district: 'zj' }, data.regions)
    return [
      address.valid,
      address.value.phone,
      missing.valid,
      checkoutQuote(data, { sku: 'base', quantity: 3 }).total,
      ...[0, -1, 1.2, NaN, 9].map((quantity) => checkoutQuote(data, { sku: 'base', quantity }).valid),
      checkoutQuote(data, { sku: 'out', quantity: 1 }).valid
    ]
  })
  assert.deepEqual(logic, [true, '13800000000', false, 0.3, false, false, false, false, false, false])

  // Edit in a temporary copy, including a keyboard save and discard.
  const edit = address.getByRole('button', { name: '编辑收货地址' })
  const editor = at('editor')
  const recipient = editor.locator('grow-input[name=recipient] input')
  const phone = editor.locator('grow-input[name=phone] input')
  const street = editor.locator('grow-input[name=street] input')
  const area = editor.locator('grow-cascader')
  await edit.click()
  await recipient.fill(' ')
  await phone.fill('123')
  await street.fill('家')
  await area.locator('[part=clear]').click()
  await at('save').click()
  assert.equal(await editor.locator('[error]').count(), 4)
  assert.ok(await recipient.evaluate((input) => input.matches(':focus')))
  await recipient.fill('苏宁')
  await phone.fill('139 0000 0022')
  await area.locator('[part=trigger]').click()
  await area.locator('input').fill('江苏 苏州 姑苏')
  await area.locator('input').press('Enter')
  await street.fill('风声路 17 号 <A>')
  await street.press('Enter')
  await editor.locator('dialog').waitFor({ state: 'hidden' })
  const a = await address.evaluate((el) => [el.recipient, el.phone, el.address, el.matches(':focus-within')])
  assert.deepEqual(a, ['苏宁', '139 **** 0022', '江苏省 苏州市 姑苏区 风声路 17 号 <A>', true])
  assert.equal(await address.locator('a').count(), 0)
  assert.equal(await phone.inputValue(), '')
  await edit.click()
  await recipient.fill('不应保存')
  await page.keyboard.press('Escape')
  await editor.locator('dialog').waitFor({ state: 'hidden' })
  assert.equal(await address.getAttribute('recipient'), '苏宁')

  await coupon.locator('button').click()
  assert.deepEqual(await price(), [749, 1, false])
  await choose('轻享版')
  assert.deepEqual(await price(), [599, 1, false])
  await qty.locator('input').press('ArrowUp')
  await qty.locator('input').press('ArrowUp')
  await choose('旅行套装')
  assert.deepEqual(await price(), [1288, 2, false])
  assert.equal(await qty.locator('input').inputValue(), '2')
  assert.match(await at('problem').innerText(), /2 件/)
  assert.ok(await sku.getByRole('button', { name: '降噪版' }).isDisabled())
  await choose('旅行套装')
  assert.deepEqual(await price(), [null, 0, true])
  await choose('单机')
  await action.click()
  await phase('review')
  await at('change').click()
  await phase('draft')
  assert.deepEqual(await price(), [1148, 2, false])
  assert.equal(await address.getAttribute('recipient'), '苏宁')

  // Reconfirm after stock and coupon changes. Never submit a revised amount silently.
  await scenario('库存不足')
  await action.click()
  await action.click()
  await phase('pending')
  assert.equal(await cart.evaluate((el) => el.checkout()), false)
  await phase('draft')
  assert.deepEqual(await price(), [599, 1, false])
  assert.equal(await qty.locator('input').getAttribute('max'), '1')
  await choose('降噪版')
  assert.deepEqual(await price(), [749, 1, false])
  await scenario('优惠券过期')
  await action.click()
  await action.click()
  await phase('draft')
  assert.deepEqual(await price(), [799, 1, false])
  assert.match(await at('saving').innerText(), /已过期/)
  assert.ok(await coupon.isHidden())

  await scenario('网络中断一次')
  await action.click()
  await action.click()
  await phase('interrupted')
  assert.deepEqual(await price(), [799, 1, false])
  await action.click()
  await phase('retry')
  await action.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await phase('pending')
  await at('change').click()
  await phase('review')
  await action.click()
  await phase('confirmed')
  assert.equal(await at('total').evaluate((el) => el.amount), 799)
  assert.match(await at('receipt-destination').innerText(), /姑苏区/)
  await at('cancel').click()
  await at('keep').click()
  await phase('confirmed')
  await at('cancel').click()
  await at('confirm-cancel').click()
  await phase('cancelled')
  await at('restart').click()
  await phase('draft')
  assert.equal(await address.getAttribute('phone'), '139 **** 0022')
  assert.deepEqual(await price(), [799, 1, false])

  await scenario('库存不足')
  await action.click()
  await action.click()
  await phase('draft')
  assert.ok(await sku.getByRole('button', { name: '降噪版' }).isDisabled())
  assert.deepEqual(await price(), [null, 0, true])
  await choose('轻享版')
  assert.deepEqual(await price(), [599, 1, false])

  await page.setViewportSize({ width: 320, height: 744 })
  await page.emulateMedia({ colorScheme: 'dark' })
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
  assert.equal(await overflow(), false)
  await action.click()
  assert.equal(await overflow(), false)
  await action.click()
  await phase('pending')
  await page.goto(base + '#scenes/shop')
  await page.locator('[data-case=shop]').waitFor()
  await page.goto(base + '#scenes/checkout')
  await phase('draft')
  assert.deepEqual(await price(), [799, 1, false])
  assert.equal(await address.getAttribute('recipient'), '林夏')
  assert.deepEqual(outbound, [])
  await lateReply(page)
  await mobileDownload(page.context().browser(), base)
}
