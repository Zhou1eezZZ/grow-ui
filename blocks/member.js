export default {
  id: 'member',
  title: '订阅会员',
  summary: '比较两档会员的权益与年付优惠，确认开通后可以取消续订。',
  category: '账户',
  imports: ['commerce', 'feedback'],
  html: () => `<grow-card data-member pad="0">
  <grow-stack gap="18">
    <grow-stack data-banner gap="20">
      <grow-stack row spread gap="10">
        <grow-stack row gap="9">
          <grow-icon name="spark" size="22" animated></grow-icon><h2>Grow Plus</h2>
        </grow-stack>
        <span data-badge>会员预览</span>
      </grow-stack>
      <grow-stack row wrap gap="8" data-cost>
        <grow-price precision="0"></grow-price><span data-period></span>
      </grow-stack>
    </grow-stack>
    <grow-stack data-choices gap="14">
      <grow-segmented label="会员等级" value="plus" data-tier>
        <grow-option value="plus">Plus 会员</grow-option>
        <grow-option value="pro">Pro 会员</grow-option>
      </grow-segmented>
      <grow-stack row spread wrap gap="10">
        <grow-segmented label="订阅周期" data-cycle value="year">
          <grow-option value="month">月付</grow-option>
          <grow-option value="year">年付</grow-option>
        </grow-segmented>
        <span data-saving></span>
      </grow-stack>
    </grow-stack>
    <grow-stack gap="14" data-benefits aria-live="polite">
      <grow-stack row spread wrap gap="6">
        <span><grow-icon name="layers" size="18"></grow-icon>云端空间</span>
        <strong data-capacity></strong>
      </grow-stack>
      <grow-stack row spread wrap gap="6">
        <span><grow-icon name="download" size="18"></grow-icon>高清导出</span>
        <strong data-exports></strong>
      </grow-stack>
      <grow-stack row spread wrap gap="6">
        <span><grow-icon name="cube" size="18"></grow-icon>协作席位</span>
        <strong data-seats></strong>
      </grow-stack>
    </grow-stack>
    <grow-stack gap="10">
      <grow-button block data-primary>开通会员</grow-button>
      <output aria-live="polite" data-summary></output>
    </grow-stack>
  </grow-stack>
  <grow-dialog data-confirmation heading="确认开通会员">
    <grow-stack gap="12">
      <strong data-plan></strong>
      <p data-prompt></p>
      <grow-alert tone="error" urgent hidden></grow-alert>
    </grow-stack>
    <grow-button slot="footer" variant="secondary" data-decline>返回选择</grow-button>
    <grow-button slot="footer" data-accept>确认开通</grow-button>
  </grow-dialog>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const find = (selector) => root.querySelector(selector)
    const lifetime = new AbortController()
    const on = (node, type, fn) => node.addEventListener(type, fn, { signal: lifetime.signal })
    const tier = find('[data-tier]')
    const cycle = find('[data-cycle]')
    const action = find('[data-primary]')
    const dialog = find('[data-confirmation]')
    const accept = find('[data-accept]')
    const error = find('grow-alert')
    const local = !options.subscribe && !options.cancelSubscription
    const levels = {
      plus: { name: 'Plus', month: 18, year: 168, capacity: 20, exports: '50 次 / 月', seats: 2 },
      pro: { name: 'Pro', month: 38, year: 348, capacity: 100, exports: '不限次数', seats: 6 }
    }
    let active = null,
      next = null,
      job = null

    function selection() {
      const level = levels[tier.value]
      return Object.freeze({
        tier: tier.value,
        cycle: cycle.value,
        amount: level[cycle.value],
        currency: 'CNY'
      })
    }
    function nextDate(period) {
      // Clamp Jan 31 and leap days to the last day of the target month.
      const date = new Date()
      const day = date.getDate()
      date.setDate(1)
      date.setMonth(date.getMonth() + (period === 'year' ? 12 : 1))
      const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
      return date.setDate(Math.min(last, day))
    }
    const formatted = (timestamp) =>
      new Date(timestamp).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
    function render() {
      const offer = active || selection()
      const level = levels[offer.tier]
      const annual = offer.cycle === 'year'
      const state = !active ? '选择方案' : active.renew ? '订阅中' : '已取消续订'
      find('[data-badge]').textContent = state
      find('h2').textContent = 'Grow ' + level.name
      find('grow-price').amount = offer.amount
      find('[data-period]').textContent = annual ? '/ 年' : '/ 月'
      find('[data-saving]').textContent = annual ? '一年省 ¥' + (12 * level.month - level.year) : '按月续订'
      find('[data-capacity]').textContent = level.capacity + ' GB'
      find('[data-exports]').textContent = level.exports
      find('[data-seats]').textContent = level.seats + ' 人'
      find('[data-choices]').hidden = !!active
      const details = !active
        ? '到期自动续订，可随时取消。'
        : active.renew
          ? '下次续订 ' + formatted(active.renewAt)
          : '本期权益保留至 ' + formatted(active.renewAt)
      find('[data-summary]').textContent = (local ? '本地模拟，不会扣款。' : '') + details
      action.textContent = !active ? '开通会员' : active.renew ? '取消续订' : '重新体验'
      action.hidden = !!active && !active.renew && !local
      if (active) action.setAttribute('variant', 'secondary')
      else action.removeAttribute('variant')
    }
    function open() {
      if (job) return
      if (active && !active.renew) {
        if (local) {
          active = null
          render()
          tier.querySelector('[value="' + tier.value + '"]').focus()
        }
        return
      }
      next = active || selection()
      const period = next.cycle === 'year' ? '年' : '月'
      dialog.heading = active ? '取消自动续订？' : '确认开通会员'
      find('[data-plan]').textContent =
        'Grow ' + levels[next.tier].name + ' · ¥' + next.amount + ' / ' + period
      find('[data-prompt]').textContent = active
        ? '取消后不再续订，已有权益保留至 ' + formatted(active.renewAt) + '。'
        : '按' + period + '自动续订，开通后可在此取消。' + (local ? '本次仅模拟开通，无真实扣款。' : '')
      find('[data-decline]').textContent = active ? '保留订阅' : '返回选择'
      accept.textContent = active ? '确认取消' : '确认开通'
      if (active) accept.setAttribute('variant', 'danger')
      else accept.removeAttribute('variant')
      error.hidden = true
      dialog.showModal()
      find('[data-decline]').focus()
    }
    function simulate(task) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => resolve(active ? true : { id: 'sample-member' }), 480)
        task.addEventListener(
          'abort',
          () => {
            clearTimeout(timer)
            reject(task.reason)
          },
          { once: true }
        )
      })
    }
    async function commit() {
      if (!dialog.open || !next || job) return
      const request = new AbortController()
      job = request
      error.hidden = true
      accept.loading = true
      try {
        const params = { signal: request.signal }
        const result = local
          ? await simulate(params.signal)
          : active
            ? await options.cancelSubscription({ id: active.id }, params)
            : await options.subscribe(next, params)
        if (params.signal.aborted) return
        if (active) {
          if (result !== true) throw Error()
          active = { ...active, renew: false }
        } else {
          if (typeof result?.id !== 'string' || !result.id.trim()) throw Error()
          const renewAt = result.renewAt ?? nextDate(next.cycle)
          if (!Number.isFinite(renewAt) || !Number.isFinite(new Date(renewAt).getTime())) throw Error()
          active = { ...next, id: result.id, renewAt, renew: true }
        }
        job = null
        render()
        dialog.close()
        if (action.hidden) {
          find('[data-summary]').tabIndex = -1
          find('[data-summary]').focus()
        } else action.focus({ preventScroll: true })
      } catch {
        if (request.signal.aborted) return
        error.textContent = active ? '取消未完成，请稍后重试。' : '开通未完成，请稍后重试。'
        error.hidden = false
      } finally {
        if (job === request) {
          job = null
          accept.loading = false
        }
      }
    }
    function stop() {
      job?.abort()
      job = next = null
      accept.loading = false
    }
    on(tier, 'change', render)
    on(cycle, 'change', render)
    on(action, 'click', open)
    on(accept, 'click', commit)
    on(find('[data-decline]'), 'click', () => dialog.close())
    on(dialog, 'close', stop)
    render()
    if (
      !local &&
      !(typeof options.subscribe === 'function' && typeof options.cancelSubscription === 'function')
    ) {
      action.disabled = true
      find('[data-summary]').textContent = '订阅服务未配置完整。'
    }
    function disconnect() {
      lifetime.abort()
      stop()
      dialog.close()
    }
    signal?.addEventListener('abort', disconnect, { once: true, signal: lifetime.signal })
    return disconnect
  }
}
