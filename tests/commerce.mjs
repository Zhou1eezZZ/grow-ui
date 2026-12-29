import assert from 'node:assert/strict'

export async function testCommerce(page, base) {
  await page.goto(base + 'fixture.html')
  await page.evaluate(async () => {
    await import('./commerce.js')
    document.body.innerHTML = `<main style="display:grid;gap:16px;width:230px">
      <grow-price id="price" amount="1299.5" original="1499" locale="de-DE" currency="EUR"></grow-price>
      <grow-countdown id="clock" label="演示剩余"></grow-countdown>
      <grow-coupon id="ticket" amount="50" threshold="699" precision="0" heading="体验券"></grow-coupon>
      <grow-product-card id="card" image="./assets/pods.webp" heading="头戴耳机"
          alt="雾白色耳机" amount="799" original="999" href="#details">
        <grow-badge slot="badge">新品</grow-badge>
        <grow-button slot="actions">收藏</grow-button>
        无线降噪版
      </grow-product-card>
      <form id="order">
        <grow-sku-picker id="sku" name="model" required></grow-sku-picker>
      </form>
      <grow-cart-bar id="cart" amount="1398" original="1598" count="2"></grow-cart-bar>
      <grow-address-card id="home" recipient="林夏" phone="138 **** 0567" label="家"
        address="星河市 南岸区 云栖路 18 号" editable></grow-address-card>
      <grow-order-status id="delivery" current="1"
        steps='[{"title":"已发货"},{"title":"运输中","time":"12:05","description":"到达转运中心"},{"title":"已签收"}]'>
      </grow-order-status>
    </main>`
    const sku = document.querySelector('#sku')
    sku.options = [
      { name: '颜色', values: ['雾白', '石墨'] },
      { name: '版本', values: ['标准', '降噪'] }
    ]
    sku.variants = [
      { id: 'w', values: ['雾白', '标准'], price: 699, stock: 4 },
      { id: 'wp', values: ['雾白', '降噪'], price: 799, original: 999, stock: 3 },
      { id: 'b', values: ['石墨', '标准'], price: 729, stock: 2 },
      { id: 'bp', values: ['石墨', '降噪'], price: 829, stock: 0 }
    ]
    window.changes = []
    for (const type of ['input', 'change', 'expire', 'claim', 'checkout', 'edit']) {
      document.querySelector('main').addEventListener(type, (e) => {
        if (e.composed) window.changes.push([e.target.id, e.type, e.detail])
      })
    }
  })
  const id = (name) => page.locator('#' + name)
  const changes = () => page.evaluate(() => window.changes.splice(0))
  const button = (name, label) => id(name).getByRole('button', { name: label, exact: true })
  const price = id('price')
  assert.equal(
    await price.evaluate(
      (el) =>
        el.formatted === new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(1299.5)
    ),
    true
  )
  assert.deepEqual(
    await price.evaluate((el) => {
      el.original = 1299
      el.locale = 'ja-JP'
      el.currency = 'JPY'
      const formatted = el.formatted
      const original = el.shadowRoot.querySelector('del').hidden
      el.amount = null
      return [
        formatted === new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(1299.5),
        original,
        el.formatted
      ]
    }),
    [true, true, '—']
  )

  // A delayed wake-up should use the deadline, never a cached count of ticks.
  assert.deepEqual(
    await id('clock').evaluate((el) => {
      const original = Date.now
      let now = Date.UTC(2027, 0, 1)
      let hidden = false
      const refresh = () => document.dispatchEvent(new Event('visibilitychange'))
      const timer = el.shadowRoot.querySelector('[role=timer]')
      const read = () => [...timer.querySelectorAll('bdi')].map((cell) => cell.textContent).join(':')
      try {
        Date.now = () => now
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
        el.target = new Date(now + 3600000)
        const first = read(),
          width = timer.offsetWidth
        now += 1000
        refresh()
        const second = read(),
          stable = timer.offsetWidth === width
        hidden = true
        refresh()
        now += 7200000
        const sleeping = window.changes.length
        hidden = false
        refresh()
        refresh()
        el.label = '演示完成'
        const parent = el.parentElement
        el.remove()
        parent.prepend(el)
        return [first, second, stable, sleeping, read(), el.expired, window.changes.length]
      } finally {
        Date.now = original
        delete document.hidden
        el.removeAttribute('target')
      }
    }),
    ['01:00:00', '00:59:59', true, 0, '00:00:00', true, 1]
  )
  assert.equal((await changes())[0][1], 'expire')
  await id('clock').evaluate((el) => {
    el.target = Date.now() + 95
  })
  await page.waitForFunction(() => window.changes.some(([, type]) => type === 'expire'))
  assert.equal((await changes()).length, 1)

  const coupon = id('ticket')
  await coupon.evaluate((el) => el.addEventListener('claim', (e) => e.preventDefault(), { once: true }))
  await button('ticket', '领取').click()
  assert.equal(await coupon.evaluate((el) => el.claimed), false)
  assert.deepEqual(await changes(), [['ticket', 'claim', { amount: 50, threshold: 699 }]])
  await button('ticket', '领取').press('Enter')
  assert.equal(await coupon.evaluate((el) => el.claimed), true)
  assert.ok(await button('ticket', '已领取').isDisabled())
  assert.ok(await coupon.locator('[part=ticket]').evaluate((el) => el.matches(':focus')))
  await page.keyboard.press('Enter')
  assert.deepEqual(
    (await changes()).map((e) => e[1]),
    ['claim', 'change']
  )
  await coupon.evaluate((el) => {
    el.click()
    el.claimed = false
    el.disabled = true
    el.click()
    el.disabled = false
    el.loading = true
    el.click()
  })
  assert.deepEqual(await changes(), [])

  const card = id('card')
  await card.locator('img').evaluate((img) => img.decode())
  assert.ok(
    await card
      .locator('img')
      .evaluate((img) => img.naturalWidth > 0 && getComputedStyle(img).objectFit === 'contain')
  )
  assert.equal(await card.getByRole('link').getAttribute('href'), '#details')
  assert.equal(
    await card.evaluate((el) => {
      el.heading = '<em>原样显示</em>'
      const price = document.createElement('strong')
      price.slot = 'price'
      price.textContent = '待定'
      el.append(price)
      return el.shadowRoot.querySelector('slot[name=price]').assignedElements()[0].textContent
    }),
    '待定'
  )
  assert.equal(await card.locator('h3').textContent(), '<em>原样显示</em>')
  await button('card', '收藏').click()
  assert.equal(await page.evaluate(() => location.hash), '')

  const sku = id('sku')
  const choice = (label) => button('sku', label)
  const order = () => id('order').evaluate((f) => new FormData(f).get('model'))
  assert.equal(await order(), null)
  assert.equal(await sku.evaluate((el) => el.validity.valueMissing), true)
  assert.equal(await sku.evaluate((el) => el.shadowRoot.querySelector('grow-price').amount), 699)
  await choice('雾白').click()
  assert.deepEqual(await sku.evaluate((el) => [el.selection, el.complete, el.selected]), [
    ['雾白', null],
    false,
    null
  ])
  assert.deepEqual(
    (await changes()).map((e) => [e[1], e[2].selection]),
    [
      ['input', ['雾白', null]],
      ['change', ['雾白', null]]
    ]
  )
  await choice('降噪').click()
  assert.equal(await order(), 'wp')
  assert.ok(await choice('石墨').isDisabled())
  assert.deepEqual(
    (await changes()).map((e) => [e[1], e[2].value, e[2].variant.price]),
    [
      ['input', 'wp', 799],
      ['change', 'wp', 799]
    ]
  )
  await choice('降噪').press('ArrowLeft')
  await page.keyboard.press('Space')
  assert.equal(await order(), 'w')
  await choice('石墨').click()
  assert.equal(await order(), 'b')
  assert.ok(await choice('降噪').isDisabled())
  await choice('石墨').click()
  assert.equal(await order(), null)
  await changes()

  // Stock and initial selection can arrive in any order; an unavailable
  // combination must never silently substitute a different order line.
  assert.deepEqual(
    await sku.evaluate((el) => {
      el.value = 'wp'
      const snapshot = el.selected
      snapshot.values[0] = '其他'
      const original = el.selected.values[0]
      el.variants = el.variants.map((v) => (v.id === 'wp' ? { ...v, stock: 0 } : v))
      const partial = el.selection
      const result = [original, partial, el.complete, el.value, el.checkValidity()]
      el.setAttribute('value', 'b')
      el.clear()
      el.form.reset()
      return [...result, el.value]
    }),
    ['雾白', ['雾白', null], false, '', false, 'b']
  )
  assert.equal(await order(), 'b')
  await sku.evaluate((el) => {
    el.disabled = true
  })
  assert.equal(await order(), null)
  assert.ok(await choice('标准').isDisabled())
  await sku.evaluate((el) => {
    el.disabled = false
  })
  assert.equal(await order(), 'b')
  assert.deepEqual(await changes(), [])
  assert.deepEqual(
    await page.evaluate(() => {
      const test = document.createElement('grow-sku-picker')
      test.value = 'single'
      test.variants = [{ id: 'single', values: ['<b>原文</b>'], stock: 1, price: 0 }]
      test.options = '[{"name":"包装","values":["<b>原文</b>"]}]'
      document.body.append(test)
      const results = [test.value, test.complete, test.shadowRoot.querySelectorAll('b').length]
      test.setAttribute('variants', 'malformed')
      results.push(test.selected, test.shadowRoot.querySelector('button').disabled)
      test.remove()
      return results
    }),
    ['single', true, 0, null, true]
  )

  await button('cart', '去结算').press('Enter')
  assert.deepEqual(await changes(), [['cart', 'checkout', { amount: 1398, count: 2, currency: 'CNY' }]])
  await id('cart').evaluate((el) => {
    el.count = 0
    el.click()
    el.count = 1
    el.loading = true
    el.click()
    el.loading = false
    el.disabled = true
    el.click()
  })
  assert.deepEqual(await changes(), [])
  await button('home', '编辑收货地址').click()
  assert.deepEqual(
    (await changes()).map((e) => e.slice(0, 2)),
    [['home', 'edit']]
  )
  await id('home').evaluate((el) => {
    el.address = '新地址'
    el.editable = false
  })
  assert.equal(await id('home').locator('[part=address]').textContent(), '新地址')
  assert.equal(await id('home').getByRole('button').count(), 0)

  const timeline = id('delivery')
  const current = timeline.locator('[aria-current=step] [part=title]')
  assert.equal(await current.textContent(), '运输中')
  await timeline.evaluate((el) => {
    el.current = 2
  })
  assert.equal(await current.textContent(), '已签收')
  assert.equal(await timeline.locator('[data-state=done]').count(), 2)
  await timeline.evaluate((el) => {
    el.steps = []
  })
  assert.equal(await current.count(), 0)
  assert.ok(await timeline.locator('[part=empty]').isVisible())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  try {
    assert.equal(
      await price.evaluate((el) => {
        el.amount = 10
        return el.shadowRoot.getAnimations().length
      }),
      0
    )
    assert.deepEqual(
      await page.evaluate(() =>
        [...document.querySelectorAll('main>*,grow-sku-picker')]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.localName)
      ),
      []
    )
  } finally {
    await page.emulateMedia({ reducedMotion: null })
  }
}
