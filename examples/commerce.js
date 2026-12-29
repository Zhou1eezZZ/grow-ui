export default [
  {
    id: 'price',
    name: '价格',
    en: 'Price',
    description: '按照读者所在地区排列货币符号、小数和分组，同时标出原价。',
    html: `<grow-stack gap="16">
  <grow-price amount="1299.5" original="1599" currency="EUR" locale="zh-CN"></grow-price>
  <grow-segmented label="数字格式" value="zh-CN">
    <grow-option value="zh-CN">中文</grow-option>
    <grow-option value="de-DE">德语</grow-option>
    <grow-option value="fr-FR">法语</grow-option>
  </grow-segmented>
</grow-stack>`,
    setup: function (root) {
      const price = root.querySelector('grow-price')
      root.querySelector('grow-segmented').addEventListener('change', (e) => {
        price.locale = e.currentTarget.value
      })
    },
    preview: '<grow-price amount="799" original="999"></grow-price>',
    note: '切换地区，比较欧元符号和小数点的位置。这里仅改变显示格式，币种与金额都保持不变。',
    guide: 'notes-34/035'
  },
  {
    id: 'countdown',
    name: '倒计时',
    en: 'Countdown',
    description: '对准同一个截止时刻，后台返回后按实际剩余时间显示。',
    html: `<grow-stack gap="14">
  <grow-countdown label="演示剩余"></grow-countdown>
  <grow-button variant="secondary">重新计时</grow-button>
</grow-stack>`,
    setup: function (root) {
      const timer = root.querySelector('grow-countdown')
      function restart() {
        timer.label = '演示剩余'
        timer.target = Date.now() + 15000
      }
      timer.addEventListener('expire', () => {
        timer.label = '演示已结束'
      })
      root.querySelector('grow-button').addEventListener('click', restart)
      restart()
    },
    preview: `<grow-countdown label="剩余" target="${Date.now() + 5399000}"></grow-countdown>`,
    note: '这里用 15 秒观察到期和重启。传入毫秒时间戳或含时区的 ISO 日期时间，监听 expire 处理到期。',
    guide: 'notes-27/028'
  },
  {
    id: 'coupon',
    name: '优惠券',
    en: 'Coupon',
    description: '把优惠金额、适用条件和领取状态放在同一处。',
    html: `<grow-stack gap="12">
  <grow-coupon amount="50" threshold="699" precision="0" heading="耳机体验券"></grow-coupon>
  <grow-button variant="link">重置示例</grow-button>
</grow-stack>`,
    setup: function (root) {
      const coupon = root.querySelector('grow-coupon')
      root.querySelector('grow-button').addEventListener('click', () => {
        coupon.claimed = false
      })
    },
    preview: '<grow-coupon amount="50" threshold="699" precision="0" heading="体验券"></grow-coupon>',
    note: '领取只更改本页示例。对接服务时，在 claim 事件中调用 preventDefault()，等待服务确认后再把 claimed 设为 true。',
    guide: 'notes-11/016'
  },
  {
    id: 'product-card',
    name: '商品卡片',
    en: 'Product card',
    description: '把图片、名称、价格和常用操作组合在一张卡片里。',
    html: `<grow-product-card heading="云雾 01 头戴耳机" image="./assets/pods.webp"
  alt="雾白色头戴式耳机" amount="799" original="999" style="width:100%;max-width:330px">
  <grow-badge slot="badge" tone="accent">新品</grow-badge>
  雾白 · 主动降噪
  <grow-button slot="actions" variant="secondary" aria-pressed="false">
    <grow-icon name="heart" size="17"></grow-icon>收藏
  </grow-button>
</grow-product-card>`,
    setup: function (root) {
      const save = root.querySelector('[slot=actions]')
      const heart = save.querySelector('grow-icon')
      save.addEventListener('click', () => {
        const active = save.getAttribute('aria-pressed') !== 'true'
        save.setAttribute('aria-pressed', String(active))
        heart.toggleAttribute('filled', active)
        save.lastChild.data = active ? '已收藏' : '收藏'
      })
    },
    preview: `<grow-product-card image="./assets/pods.webp" alt="雾白色头戴式耳机"
  heading="云雾 01 头戴耳机" amount="799" original="999" style="width:100%;max-width:240px">
  <grow-badge slot="badge" tone="accent">新品</grow-badge>
</grow-product-card>`,
    note: '点收藏可切换本地状态。图片预留 8∶5 的空间，按比例完整显示。badge、price、actions 插槽可替换局部内容。',
    guide: 'notes-27/033'
  },
  {
    id: 'sku-picker',
    name: '商品规格',
    en: 'SKU picker',
    description: '联动颜色和版本，只允许选择实际有库存的组合。',
    html: `<grow-sku-picker name="sku" label="耳机规格" required></grow-sku-picker>`,
    setup: function (root) {
      const sku = root.querySelector('grow-sku-picker')
      sku.options = [
        { name: '颜色', values: ['雾白', '石墨'] },
        { name: '版本', values: ['标准', '降噪'] }
      ]
      sku.variants = [
        { id: 'white-basic', values: ['雾白', '标准'], price: 699, stock: 8 },
        { id: 'white-pro', values: ['雾白', '降噪'], price: 799, original: 999, stock: 4 },
        { id: 'gray-basic', values: ['石墨', '标准'], price: 729, stock: 2 },
        { id: 'gray-pro', values: ['石墨', '降噪'], price: 829, stock: 0 }
      ]
    },
    preview: `<grow-sku-picker value="pro"
  options='[{"name":"版本","values":["标准","降噪"]}]'
  variants='[{"id":"base","values":["标准"],"price":699,"stock":8},{"id":"pro","values":["降噪"],"price":799,"stock":4}]'>
</grow-sku-picker>`,
    note: '选择“石墨”后，“降噪”会停用。再点一次已选项可以取消。未选齐时展示符合条件的最低价，选齐后读取 selected。',
    guide: 'notes-20/020'
  },
  {
    id: 'cart-bar',
    name: '结算操作条',
    en: 'Cart bar',
    description: '让件数、合计和结算动作保持相邻，放在商品页或面板底部。',
    html: `<grow-stack gap="12">
  <grow-cart-bar count="1" amount="749" original="799" label="预览结算"></grow-cart-bar>
  <grow-card soft pad="14" role="status" hidden></grow-card>
</grow-stack>`,
    setup: function (root) {
      const bar = root.querySelector('grow-cart-bar')
      const result = root.querySelector('grow-card')
      bar.addEventListener('checkout', (event) => {
        const { amount, count } = event.detail
        result.hidden = false
        result.textContent = '演示订单，共 ' + count + ' 件，合计 ¥' + amount + '。未下单或扣款。'
      })
    },
    preview: '<grow-cart-bar count="1" amount="749" original="799" label="去结算" disabled></grow-cart-bar>',
    note: 'amount 直接填写合计，count 只用于展示件数。操作条留在父容器内，点按仅触发 checkout。示例不会发起交易。',
    guide: 'notes-27/033'
  },
  {
    id: 'address-card',
    name: '收货地址',
    en: 'Address card',
    description: '将收件人、联系方式和详细地址分层显示，可在原处进入编辑。',
    html: `<grow-stack gap="12">
  <grow-address-card editable label="家" recipient="林夏" phone="138 **** 0567"
    address="星河市 南岸区 云栖路 18 号"></grow-address-card>
  <grow-stack gap="8" hidden>
    <grow-input label="示例地址" required maxlength="80"></grow-input>
    <grow-stack row wrap>
      <grow-button variant="secondary">取消</grow-button>
      <grow-button>保存</grow-button>
    </grow-stack>
  </grow-stack>
</grow-stack>`,
    setup: function (root) {
      const card = root.querySelector('grow-address-card')
      const editor = card.nextElementSibling
      const input = editor.querySelector('grow-input')
      const [cancel, save] = editor.querySelectorAll('grow-button')
      function close() {
        editor.hidden = true
        card.focus()
      }
      card.addEventListener('edit', () => {
        input.value = card.address
        editor.hidden = false
        input.focus()
      })
      cancel.addEventListener('click', close)
      save.addEventListener('click', () => {
        input.value = input.value.trim()
        if (!input.reportValidity()) return
        card.address = input.value
        close()
      })
    },
    preview:
      '<grow-address-card recipient="林夏" phone="138 **** 0567" address="星河市 南岸区 云栖路 18 号"></grow-address-card>',
    note: '这里使用虚构地址并在本地修改。启用 editable 后可监听 edit 事件。联系方式显示应用传入的原文，请先完成必要的遮挡。',
    guide: 'notes-27/033'
  },
  {
    id: 'order-status',
    name: '物流进度',
    en: 'Order status',
    description: '按照发生顺序串起订单和物流记录，让当前步骤更容易找到。',
    html: `<grow-stack gap="18">
  <grow-order-status current="1"></grow-order-status>
  <grow-button variant="secondary">演示下一步</grow-button>
</grow-stack>`,
    setup: function (root) {
      const timeline = root.querySelector('grow-order-status')
      const next = root.querySelector('grow-button')
      timeline.steps = [
        { title: '已发货', time: '昨天 16:20', description: '包裹已从商家仓库发出' },
        { title: '运输中', time: '今天 09:45', description: '已到达南岸转运中心' },
        { title: '派送中' },
        { title: '已签收' }
      ]
      next.addEventListener('click', () => {
        const total = timeline.steps.length
        timeline.current = (timeline.current + 1) % total
        next.textContent = timeline.current === total - 1 ? '重新演示' : '演示下一步'
      })
    },
    preview: `<grow-order-status current="1"
  steps='[{"title":"已发货"},{"title":"运输中","time":"09:45"},{"title":"待签收"}]'>
</grow-order-status>`,
    note: 'current 从 0 开始。更新索引只改变进度标记，已有时间与说明保持原位。演示按钮可循环查看各状态。',
    guide: 'notes-11/015'
  }
]
