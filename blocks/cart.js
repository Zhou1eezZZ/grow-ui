export default {
  id: 'cart',
  title: '搜索购物车',
  summary: '从购物车里筛选作品，勾选、改数量或撤销移除。核对时列出所有选中项。',
  category: '购物',
  imports: ['commerce', 'forms', 'social'],
  html: () => `<grow-card data-basket pad="0">
  <grow-stack gap="18">
    <grow-stack row spread wrap gap="10">
      <h2 tabindex="-1">我的收藏画</h2>
      <grow-badge tone="accent" data-total></grow-badge>
    </grow-stack>
    <grow-search aria-label="搜索购物车" placeholder="输入作品名或尺寸" autocomplete="off"></grow-search>
    <grow-stack row spread gap="12" data-select wrap>
      <grow-button size="sm" variant="link" data-toggle>选中全部结果</grow-button>
      <small data-found role="status"></small>
    </grow-stack>
    <grow-stack gap="14" data-list></grow-stack>
    <grow-stack gap="8" data-empty hidden>
      <grow-icon name="search" size="27" duotone></grow-icon>
      <strong></strong>
      <grow-button variant="secondary" size="sm" data-all></grow-button>
    </grow-stack>
    <grow-stack row spread gap="8" data-removed hidden>
      <span role="status"></span>
      <grow-button variant="link" size="sm" data-undo>撤销</grow-button>
    </grow-stack>
    <small data-hidden-count hidden></small>
    <grow-cart-bar precision="0" count="0" amount="0" label="核对清单"></grow-cart-bar>
  </grow-stack>
  <grow-dialog heading="已选作品" data-review>
    <grow-stack gap="15">
      <grow-stack gap="12" data-lines></grow-stack>
      <grow-stack row wrap spread><strong>合计</strong><grow-price precision="0"></grow-price></grow-stack>
      <small>仅预览清单，不会创建订单或扣款。</small>
    </grow-stack>
    <grow-button slot="footer" data-continue>继续挑选</grow-button>
  </grow-dialog>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const lifecycle = new AbortController()
    const on = (node, event, fn) => node.addEventListener(event, fn, { signal: lifecycle.signal })
    const find = (selector) => root.querySelector(selector)
    const search = find('grow-search')
    const bar = find('grow-cart-bar')
    const review = find('[data-review]')
    const toggle = find('[data-toggle]')
    const undo = find('[data-undo]')
    const all = find('[data-all]')
    const removed = []
    const prints = [
      ['aurora', '极光之下', '40 × 60 cm', 129, 4, './assets/aurora.webp'],
      ['tide', '海岸来信', '30 × 40 cm', 89, 6, './assets/tide.webp'],
      ['dune', '日落的形状', '40 × 60 cm', 119, 2, './assets/dune.webp']
    ]
    const rows = prints.map(([id, title, format, price, stock, src], i) => {
      const node = document.createElement('grow-stack')
      node.setAttribute('gap', '10')
      node.dataset.print = id
      node.innerHTML = `<grow-stack data-line row gap="11">
        <grow-checkbox aria-label="选中${title}"></grow-checkbox>
        <grow-image alt="" ratio="1/1" fit="cover" src="${src}"></grow-image>
        <grow-stack gap="2" data-info>
          <strong>${title}</strong>
          <small>${format}</small>
          <grow-price precision="0" amount="${price}"></grow-price>
        </grow-stack>
        <grow-button variant="ghost" shape="circle" aria-label="移除${title}" data-remove>
          <grow-icon name="close" size="15"></grow-icon>
        </grow-button>
      </grow-stack>
      <grow-stepper aria-label="${title}数量" min="1" max="${stock}" value="1"></grow-stepper>`
      const check = node.querySelector('grow-checkbox')
      const stepper = node.querySelector('grow-stepper')
      find('[data-list]').append(node)
      check.checked = i !== 2
      const row = { node, check, stepper, id, title, format, price, deleted: false }
      on(check, 'change', sync)
      on(stepper, 'input', sync)
      on(stepper, 'change', sync)
      on(node.querySelector('[data-remove]'), 'click', () => {
        row.deleted = true
        removed.push(row)
        sync()
        undo.focus()
      })
      return row
    })
    const visible = () => rows.filter((row) => !row.node.hidden)
    const selected = () => rows.filter((row) => !row.deleted && row.check.checked)
    const quantity = (row) =>
      Math.max(1, Math.min(Number(row.stepper.max), Math.trunc(Number(row.stepper.value)) || 1))
    function sync() {
      const term = search.value.trim().replace(/\s+/g, '').toLowerCase()
      for (const row of rows)
        row.node.hidden =
          row.deleted || !(row.title + row.format + row.id).replace(/\s+/g, '').toLowerCase().includes(term)
      const found = visible()
      const left = rows.length - removed.length
      const current = selected()
      const hidden = current.filter((row) => row.node.hidden).length
      find('[data-total]').textContent = left + ' 件作品'
      find('[data-found]').textContent = '显示 ' + found.length + ' 件'
      toggle.textContent = found.every((row) => row.check.checked) ? '取消选中当前结果' : '选中全部结果'
      find('[data-select]').hidden = !found.length
      find('[data-empty]').hidden = !!found.length
      find('[data-empty] strong').textContent = left ? '没有找到这件作品' : '购物车已清空'
      all.textContent = left ? '清空搜索' : '放回全部作品'
      find('[data-removed]').hidden = !removed.length
      find('[data-removed] span').textContent = removed.length ? '已移除「' + removed.at(-1).title + '」' : ''
      find('[data-hidden-count]').hidden = !hidden
      find('[data-hidden-count]').textContent = '合计包含 ' + hidden + ' 件未在当前结果中显示的作品'
      bar.count = current.reduce((total, row) => total + quantity(row), 0)
      bar.amount = current.reduce((total, row) => total + row.price * quantity(row), 0)
    }
    on(search, 'input', (e) => {
      if (!e.isComposing) sync()
    })
    on(search, 'search', sync)
    on(search, 'clear', sync)
    on(toggle, 'click', () => {
      const list = visible()
      const value = list.some((row) => !row.check.checked)
      for (const row of list) row.check.checked = value
      sync()
    })
    on(undo, 'click', () => {
      const row = removed.pop()
      if (!row) return
      row.deleted = false
      sync()
      if (row.node.hidden) search.focus()
      else row.check.focus()
    })
    on(all, 'click', () => {
      if (removed.length === rows.length) for (const row of removed.splice(0)) row.deleted = false
      search.value = ''
      sync()
      search.focus()
    })
    on(bar, 'checkout', () => {
      const lines = selected().map((row) =>
        Object.freeze({ id: row.id, title: row.title, quantity: quantity(row), price: row.price })
      )
      if (!lines.length) return
      const list = find('[data-lines]')
      list.replaceChildren()
      for (const item of lines) {
        const label = document.createElement('p')
        label.textContent = item.title + ' × ' + item.quantity + ' · ¥' + item.quantity * item.price
        list.append(label)
      }
      review.querySelector('grow-price').amount = bar.amount
      review.showModal()
      options.onReview?.(Object.freeze(lines))
    })
    on(find('[data-continue]'), 'click', () => review.close())
    function disconnect() {
      lifecycle.abort()
      if (review.open) review.close()
    }
    signal?.addEventListener('abort', disconnect, { once: true, signal: lifecycle.signal })
    sync()
    return disconnect
  }
}
