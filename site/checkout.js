// Keep the catalog, validator, quote and local submitter independent of the DOM.
export function createCheckoutData() {
  return {
    options: [
      { name: '版本', values: ['轻享版', '降噪版'] },
      { name: '配件', values: ['单机', '旅行套装'] }
    ],
    variants: [
      { id: 'base', values: ['轻享版', '单机'], price: 599, original: 699, stock: 8 },
      { id: 'pack', values: ['轻享版', '旅行套装'], price: 669, original: 769, stock: 2 },
      { id: 'quiet', values: ['降噪版', '单机'], price: 799, original: 999, stock: 4 },
      { id: 'out', values: ['降噪版', '旅行套装'], price: 899, original: 1099, stock: 0 }
    ],
    sku: 'quiet',
    coupon: { amount: 50, threshold: 699, expired: false },
    address: { recipient: '林夏', phone: '13800000000', district: 'binjiang', street: '云溪路 18 号' },
    regions: [
      {
        label: '浙江省',
        value: 'zj',
        children: [
          {
            label: '杭州市',
            value: 'hz',
            children: [
              { label: '滨江区', value: 'binjiang' },
              { label: '西湖区', value: 'xihu' }
            ]
          },
          {
            label: '宁波市',
            value: 'nb',
            children: [
              { label: '海曙区', value: 'haishu' },
              { label: '鄞州区', value: 'yinzhou' }
            ]
          }
        ]
      },
      {
        label: '江苏省',
        value: 'js',
        children: [
          {
            label: '南京市',
            value: 'nj',
            children: [
              { label: '玄武区', value: 'xuanwu' },
              { label: '鼓楼区', value: 'gulou' }
            ]
          },
          {
            label: '苏州市',
            value: 'sz',
            children: [
              { label: '姑苏区', value: 'gusu' },
              { label: '吴中区', value: 'wuzhong' }
            ]
          }
        ]
      }
    ]
  }
}

export function validateAddress(input, regions) {
  const clean = (value) => String(value ?? '').trim()
  const value = {
    recipient: clean(input.recipient),
    phone: clean(input.phone).replace(/[\s-]/g, '').replace(/^\+86/, ''),
    district: clean(input.district),
    street: clean(input.street)
  }
  let location = ''
  for (const province of regions) {
    for (const city of province.children) {
      const district = city.children.find((item) => item.value === value.district)
      if (district && !province.disabled && !city.disabled && !district.disabled)
        location = [province.label, city.label, district.label].join(' ')
    }
  }
  const errors = {}
  if (!/\p{L}/u.test(value.recipient) || value.recipient.length > 24)
    errors.recipient = '请填写收件人姓名，最多 24 个字符'
  if (!/^1[3-9]\d{9}$/.test(value.phone)) errors.phone = '请填写 11 位大陆手机号'
  if (!location) errors.district = '请选择省、市和区'
  if (value.street.length < 4 || value.street.length > 80 || !/[\p{L}\d]/u.test(value.street))
    errors.street = '请填写街道和门牌号，4 至 80 个字符'
  return { value, errors, location, valid: !Object.keys(errors).length }
}

export function checkoutQuote(data, { sku, quantity, claimed }) {
  const variant = data.variants.find((row) => row.id === sku)
  if (!variant?.stock) return { valid: false, message: '请选择有库存的版本和配件' }
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > variant.stock)
    return { valid: false, message: '购买数量应为 1 至 ' + variant.stock + ' 件' }

  // Accumulate in fen. The price components consume major currency units.
  const cents = (n) => Math.round(n * 100)
  const subtotal = cents(variant.price) * quantity
  const coupon = data.coupon
  const missing = Math.max(0, cents(coupon.threshold) - subtotal)
  const saving = claimed && !coupon.expired && !missing ? Math.min(subtotal, cents(coupon.amount)) : 0
  return {
    valid: true,
    sku,
    quantity,
    selection: variant.values.join(' · '),
    subtotal: subtotal / 100,
    missing: missing / 100,
    saving: saving / 100,
    total: (subtotal - saving) / 100
  }
}

export function simulateCheckout(order, { scenario = 'normal', signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const cancel = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel)
      if (scenario === 'network') resolve({ status: 'network' })
      else if (scenario === 'stock') resolve({ status: 'stock', stock: order.quantity - 1 })
      else if (scenario === 'expired' && order.saving) resolve({ status: 'expired' })
      else resolve({ status: 'confirmed', id: order.requestId })
    }, 900)
    signal?.addEventListener('abort', cancel, { once: true })
  })
}

export function checkoutView() {
  return `<grow-stack data-checkout gap="20">
  <grow-stack row spread wrap gap="8">
    <h3 tabindex="-1" data-checkout-title>填写订单</h3>
    <grow-badge dot tone="accent">本地模拟 · 无需付款</grow-badge>
  </grow-stack>
  <grow-steps label="下单进度" current="1"><span>填写</span><span>核对</span><span>结果</span></grow-steps>
  <grow-alert data-problem hidden tone="warning" urgent></grow-alert>
  <grow-grid data-bill columns="2" gap="24">
    <grow-stack gap="16">
      <grow-stack row gap="13" data-product>
        <grow-image src="./assets/pods.webp" alt="雾白色头戴耳机" ratio="1/1" fit="cover"></grow-image>
        <grow-stack gap="3">
          <strong>云雾 01</strong>
          <small>无线头戴耳机 · 雾白</small>
          <b data-spec hidden></b>
        </grow-stack>
      </grow-stack>
      <grow-stack data-edit-item gap="12">
        <grow-sku-picker label="购买规格" required></grow-sku-picker>
        <grow-stack row spread wrap gap="8">
          <b>购买数量</b>
          <grow-stepper aria-label="购买数量" value="1" min="1" step="1" required></grow-stepper>
        </grow-stack>
      </grow-stack>
      <grow-address-card editable></grow-address-card>
    </grow-stack>
    <grow-stack data-cost gap="15">
      <grow-coupon heading="首单体验券" precision="0"></grow-coupon>
      <grow-stack gap="10" data-lines>
        <grow-stack row spread gap="6">商品小计<grow-price data-subtotal></grow-price></grow-stack>
        <grow-stack row spread gap="6">配送费<span>包邮</span></grow-stack>
        <grow-stack row spread wrap gap="6">首单优惠<output data-saving aria-live="polite"></output></grow-stack>
      </grow-stack>
      <grow-stack data-actions gap="8">
        <grow-cart-bar label="核对订单" disabled></grow-cart-bar>
        <grow-button block variant="secondary" data-change hidden>返回修改</grow-button>
      </grow-stack>
      <grow-disclosure label="模拟异常情况">
        <grow-stack gap="6">
          <grow-radio-group label="下次提交" value="normal" data-scenario>
            <grow-radio value="normal">正常提交</grow-radio>
            <grow-radio value="network">网络中断一次</grow-radio>
            <grow-radio value="stock">库存不足</grow-radio>
            <grow-radio value="expired">优惠券过期</grow-radio>
          </grow-radio-group>
          <small data-scenario-tip>领券并达到门槛后可模拟过期。</small>
          <grow-button variant="link" data-reset>重置示例</grow-button>
        </grow-stack>
      </grow-disclosure>
    </grow-stack>
  </grow-grid>
  <grow-stack data-receipt gap="16" hidden>
    <grow-result heading="订单已确认" tone="success">
      <span data-receipt-id></span>
    </grow-result>
    <grow-card pad="16" soft>
      <grow-stack gap="10">
        <grow-stack row wrap spread gap="12"><b data-receipt-item></b><grow-price data-total></grow-price></grow-stack>
        <small data-receipt-destination></small>
      </grow-stack>
    </grow-card>
    <grow-stack row center wrap gap="12">
      <grow-button variant="secondary" data-cancel>取消订单</grow-button>
      <grow-button data-restart>再试一次</grow-button>
    </grow-stack>
  </grow-stack>

  <grow-dialog data-editor heading="编辑收货地址">
    <form novalidate autocomplete="off">
      <grow-stack gap="10">
        <grow-input name="recipient" label="收件人" maxlength="24" autocomplete="off" required></grow-input>
        <grow-input name="phone" label="手机号码" type="tel" inputmode="tel" maxlength="22" autocomplete="off" required></grow-input>
        <grow-cascader name="district" label="所在地区" placeholder="选择省 / 市 / 区" searchable clearable required></grow-cascader>
        <grow-input name="street" label="详细地址" placeholder="街道、小区和门牌号" maxlength="80" autocomplete="off" required></grow-input>
      </grow-stack>
    </form>
    <grow-button slot="footer" variant="secondary" data-discard>取消</grow-button>
    <grow-button slot="footer" data-save>保存地址</grow-button>
  </grow-dialog>
  <grow-dialog data-cancellation heading="取消这笔订单？">
    <p>确认后将结束这笔模拟订单，商品和地址保留在草稿中。</p>
    <grow-button slot="footer" variant="secondary" data-keep>保留订单</grow-button>
    <grow-button slot="footer" variant="danger" data-confirm-cancel>确认取消</grow-button>
  </grow-dialog>
</grow-stack>`
}

export function connectCheckout(root, signal, options = {}) {
  if (signal?.aborted) return
  const host = root.querySelector('[data-checkout]')
  const find = (selector) => host.querySelector(selector)
  const lifetime = new AbortController()
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal: lifetime.signal })
  const step = find('grow-steps')
  const title = find('[data-checkout-title]')
  const sku = find('grow-sku-picker')
  const qty = find('grow-stepper')
  const offer = find('grow-coupon')
  const bar = find('grow-cart-bar')
  const address = find('grow-address-card')
  const editor = find('[data-editor]')
  const cancellation = find('[data-cancellation]')
  const form = editor.querySelector('form')
  const fields = [...form.querySelectorAll('[name]')]
  const problem = find('[data-problem]')
  const scenario = find('[data-scenario]')
  const change = find('[data-change]')
  const submit = options.submit ?? simulateCheckout
  const money = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
  let data, destination, phase, review, pending, receiptId
  let sequence = 0

  function announce(heading = '', detail = '') {
    problem.hidden = !heading
    if (heading) {
      problem.setAttribute('heading', heading)
      problem.textContent = detail
    }
  }

  function contact() {
    const { value, location } = destination
    address.recipient = value.recipient
    address.phone = value.phone.slice(0, 3) + ' **** ' + value.phone.slice(-4)
    address.address = location + ' ' + value.street
  }

  function quote() {
    return checkoutQuote(data, { sku: sku.value, quantity: qty.valueAsNumber, claimed: offer.claimed })
  }

  function totals(bill) {
    find('[data-subtotal]').amount = bill.valid ? bill.subtotal : null
    const discount = find('[data-saving]')
    discount.textContent = !bill.valid
      ? bill.message
      : data.coupon.expired
        ? '已过期'
        : bill.saving
          ? '−' + money.format(bill.saving)
          : bill.missing
            ? '还差 ' + money.format(bill.missing) + ' 可用'
            : phase === 'draft'
              ? '可领取'
              : '未使用'
    discount.toggleAttribute('data-applied', !!bill.saving)
    if (!bill.saving && scenario.value === 'expired') scenario.value = 'normal'
    find('grow-radio[value=expired]').disabled = !bill.saving
    find('[data-scenario-tip]').hidden = !!bill.saving || data.coupon.expired
    bar.count = bill.valid ? bill.quantity : 0
    bar.amount = bill.valid ? bill.total : null
    bar.original = bill.saving ? bill.subtotal : null
    bar.disabled = !bill.valid || !destination.valid
  }

  function limit() {
    const stock = sku.selected?.stock
    qty.disabled = !stock
    if (!stock) return false
    const before = qty.valueAsNumber
    qty.max = String(stock)
    if (before > stock) qty.value = String(stock)
    return before > stock
  }

  function show(next, focus = true) {
    phase = next
    host.dataset.phase = next
    const draft = phase === 'draft'
    const sending = phase === 'pending'
    const done = phase === 'confirmed' || phase === 'cancelled'
    title.textContent = done ? '订单结果' : draft ? '填写订单' : sending ? '正在提交' : '核对订单'
    step.current = done ? 3 : draft ? 1 : 2
    step.toggleAttribute('complete', done)
    step.toggleAttribute('error', phase === 'interrupted')
    find('[data-bill]').hidden = done
    find('[data-receipt]').hidden = !done
    find('[data-edit-item]').hidden = !draft
    find('[data-spec]').hidden = draft
    if (review) find('[data-spec]').textContent = review.selection + ' × ' + review.quantity
    find('grow-disclosure').hidden = !draft
    offer.hidden = !draft || data.coupon.expired
    address.editable = draft
    change.hidden = draft
    change.textContent = sending ? '停止提交' : '返回修改'
    bar.loading = sending
    bar.label = draft
      ? '核对订单'
      : phase === 'interrupted'
        ? '重新核对'
        : phase === 'retry'
          ? '确认重试'
          : '提交订单'
    totals(draft ? quote() : review)
    // Leave focus on the busy submitter so a repeated Enter cannot activate Stop.
    if (focus && !sending) {
      title.focus({ preventScroll: true })
      title.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }

  function reset(focus = true) {
    data = options.data ? structuredClone(options.data) : createCheckoutData()
    destination = validateAddress(data.address, data.regions)
    find('grow-cascader').options = data.regions
    sku.options = data.options
    sku.variants = data.variants
    sku.value = data.sku
    qty.value = '1'
    limit()
    offer.amount = data.coupon.amount
    offer.threshold = data.coupon.threshold
    offer.claimed = false
    scenario.value = 'normal'
    find('grow-disclosure').open = false
    review = null
    contact()
    announce()
    show('draft', focus)
  }

  // A modal has its own working copy. Closing without saving discards it.
  on(address, 'edit', () => {
    if (phase !== 'draft') return
    for (const field of fields) {
      field.removeAttribute('error')
      field.value = destination.value[field.getAttribute('name')]
    }
    editor.showModal()
    fields[0].focus()
  })
  on(editor, 'close', () => {
    for (const field of fields) field.value = ''
    address.focus({ preventScroll: true })
  })
  on(find('[data-discard]'), 'click', () => editor.close())
  function saveAddress() {
    if (!editor.open) return
    const draft = Object.fromEntries(fields.map((field) => [field.getAttribute('name'), field.value]))
    const result = validateAddress(draft, data.regions)
    for (const field of fields) {
      const error = result.errors[field.getAttribute('name')]
      if (error) field.setAttribute('error', error)
      else field.removeAttribute('error')
    }
    if (!result.valid) {
      fields.find((field) => field.hasAttribute('error')).focus()
      return
    }
    destination = result
    contact()
    totals(quote())
    editor.close()
  }
  for (const field of fields) on(field, 'input', () => field.removeAttribute('error'))
  on(form, 'submit', (event) => {
    event.preventDefault()
    saveAddress()
  })
  on(form, 'keydown', (event) => {
    if (event.isComposing || event.key !== 'Enter' || !event.target.matches('grow-input')) return
    event.preventDefault()
    saveAddress()
  })
  on(find('[data-save]'), 'click', saveAddress)
  on(sku, 'change', () => {
    if (phase !== 'draft') return
    if (limit()) announce('数量已调整', '所选规格只剩 ' + qty.value + ' 件，请核对数量。')
    else announce()
    totals(quote())
  })
  on(qty, 'input', () => {
    if (phase !== 'draft') return
    announce()
    totals(quote())
  })
  on(offer, 'change', () => {
    if (phase === 'draft') totals(quote())
  })
  on(find('[data-reset]'), 'click', () => reset())

  function inspect(retry) {
    const bill = quote()
    if (!bill.valid || !destination.valid) {
      announce('请检查订单', bill.message || '请先补全收货地址。')
      show('draft')
      return
    }
    const requestId = retry ? review.requestId : 'DEMO-' + String(++sequence).padStart(4, '0')
    review = Object.freeze({
      ...bill,
      requestId,
      address: Object.freeze({ ...destination.value, location: destination.location })
    })
    announce()
    show(retry ? 'retry' : 'review')
  }

  function receipt(cancelled) {
    const result = find('grow-result')
    result.setAttribute('heading', cancelled ? '订单已取消' : '订单已确认')
    result.setAttribute('tone', cancelled ? 'info' : 'success')
    find('[data-receipt-id]').textContent = receiptId + ' · 未发生真实交易'
    find('[data-receipt-item]').textContent = '云雾 01 · ' + review.selection + ' × ' + review.quantity
    find('[data-receipt-destination]').textContent = review.address.location + ' · ' + address.phone
    find('[data-total]').amount = review.total
    find('[data-cancel]').hidden = cancelled
    find('[data-restart]').textContent = cancelled ? '返回草稿' : '再试一次'
    show(cancelled ? 'cancelled' : 'confirmed')
  }

  async function send() {
    if (pending || !['review', 'retry'].includes(phase)) return
    const controller = new AbortController()
    pending = controller
    const mode = scenario.value
    scenario.value = 'normal'
    announce()
    show('pending')
    let reply
    try {
      reply = await submit(review, { scenario: mode, signal: controller.signal })
    } catch {
      reply = { status: 'network' }
    }
    // A cancelled request may resolve after the customer has already moved on.
    if (pending !== controller || !host.isConnected) return
    pending = null
    if (reply?.status === 'confirmed') {
      receiptId = reply.id || review.requestId
      receipt(false)
    } else if (
      reply?.status === 'stock' &&
      Number.isSafeInteger(reply.stock) &&
      reply.stock >= 0 &&
      reply.stock < review.quantity
    ) {
      const row = data.variants.find((item) => item.id === review.sku)
      row.stock = reply.stock
      sku.variants = data.variants
      limit()
      announce(
        '库存已变化',
        row.stock
          ? '该规格仅剩 ' + row.stock + ' 件，数量已同步，请重新核对。'
          : '刚才选择的规格已售罄，请改选其他版本。'
      )
      show('draft')
    } else if (reply?.status === 'expired') {
      data.coupon.expired = true
      offer.claimed = false
      announce('体验券已过期', '原优惠 ' + money.format(review.saving) + ' 已移除，请重新核对金额。')
      show('draft')
    } else {
      announce('暂时无法提交', '暂未收到确认，请核对商品和金额后重试。')
      show('interrupted')
    }
  }

  function stop() {
    pending?.abort()
    pending = null
  }
  on(bar, 'checkout', () => {
    if (phase === 'draft' || phase === 'interrupted') inspect(phase === 'interrupted')
    else send()
  })
  on(change, 'click', () => {
    if (phase === 'pending') {
      stop()
      announce('已停止提交', '可以继续核对，或返回修改。')
      show('review')
      return
    }
    announce()
    show('draft')
  })
  on(find('[data-cancel]'), 'click', () => cancellation.showModal())
  on(find('[data-keep]'), 'click', () => cancellation.close())
  on(find('[data-confirm-cancel]'), 'click', () => {
    cancellation.close()
    receipt(true)
  })
  on(find('[data-restart]'), 'click', () => {
    if (phase === 'cancelled') show('draft')
    else reset()
  })

  function disconnect() {
    lifetime.abort()
    stop()
    editor.close()
    cancellation.close()
  }
  signal?.addEventListener('abort', disconnect, { once: true, signal: lifetime.signal })
  reset(false)
  return disconnect
}

export const checkoutScene = {
  name: '下单',
  title: '订单全流程',
  desc: '从选规格、编辑收货地址到确认订单。展开「模拟异常情况」，试试库存变化、优惠过期和网络中断。',
  guide: 'checkout',
  used: [
    'steps',
    'image',
    'sku-picker',
    'stepper',
    'address-card',
    'cascader',
    'input',
    'coupon',
    'price',
    'cart-bar',
    'accordion',
    'radio-group',
    'dialog',
    'alert',
    'result'
  ],
  html: checkoutView,
  bind(root, signal) {
    connectCheckout(root, signal)
  }
}

// Serialize the pristine example, never the running session or its address.
export function checkoutSource() {
  return [createCheckoutData, validateAddress, checkoutQuote, simulateCheckout, connectCheckout]
    .map((fn) => fn.toString())
    .join('\n\n')
}
