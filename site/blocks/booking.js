export default {
  id: 'booking',
  title: '预约日程',
  summary: '挑选日期、人数和时段，查看余量，体验预约、改约与取消。',
  category: '出行',
  imports: ['forms', 'pickers', 'social', 'feedback', 'symbols'],
  html: () => `<grow-card data-booking pad="0">
  <grow-stack gap="0">
    <grow-stack data-product row gap="15">
      <grow-image src="./assets/tide.webp" ratio="4/3" alt="阳光照进蓝色海浪"></grow-image>
      <grow-stack gap="5" data-details>
        <grow-stack row wrap gap="9">
          <h2>冲浪入门体验</h2><grow-badge dot tone="accent" data-demo>本地演示</grow-badge>
        </grow-stack>
        <grow-stack row wrap gap="14" data-facts>
          <span><grow-icon name="pin" size="16"></grow-icon>海盐湾 · 北岸</span>
          <span><grow-icon name="clock" size="16"></grow-icon>90 分钟</span>
        </grow-stack>
      </grow-stack>
    </grow-stack>
    <grow-stack data-planner gap="18">
      <grow-stack data-change row wrap spread gap="8" hidden>
        <span></span><grow-button data-back size="sm" variant="link">保留原预约</grow-button>
      </grow-stack>
      <grow-stack data-layout gap="20">
        <grow-stack data-dates gap="12">
          <grow-stack row spread wrap gap="6">
            <h3>选择日期</h3><small>明天起 90 天内可约</small>
          </grow-stack>
          <grow-calendar aria-label="预约日期"></grow-calendar>
        </grow-stack>
        <grow-stack data-choices gap="17">
          <grow-stack row wrap spread data-party gap="9">
            <grow-stack gap="3"><h3>参加人数</h3><small>每组 1 至 6 位</small></grow-stack>
            <grow-stepper min="1" max="6" value="2" step="1" required aria-label="参加人数"></grow-stepper>
          </grow-stack>
          <grow-stack gap="11" data-times>
            <grow-stack row spread wrap gap="7">
              <h3>出发时段</h3><small data-date></small>
            </grow-stack>
            <grow-radio-group aria-label="出发时段" data-slots></grow-radio-group>
            <grow-spinner data-wait hidden delay="160" label="查询时段"></grow-spinner>
            <grow-stack row wrap gap="9" data-help>
              <output data-availability aria-live="polite"></output>
              <grow-button data-reload size="sm" variant="link" hidden>重试查询</grow-button>
              <grow-button data-next-day size="sm" variant="link" hidden>查看次日</grow-button>
            </grow-stack>
          </grow-stack>
          <grow-stack row gap="10" data-reminder>
            <grow-icon name="clock" size="18"></grow-icon>
            <grow-stack gap="2">
              <strong>请提前 15 分钟到北岸集合</strong>
              <span>课程含冲浪板与防寒服。</span>
            </grow-stack>
          </grow-stack>
        </grow-stack>
      </grow-stack>
      <grow-alert data-issue hidden tone="error" urgent></grow-alert>
      <grow-stack gap="10" data-bottom>
        <grow-stack row gap="10" spread wrap>
          <grow-stack gap="3" data-recap>
            <small>本次选择</small>
            <strong data-summary></strong>
          </grow-stack>
          <grow-button data-submit disabled>确认预约</grow-button>
        </grow-stack>
        <grow-stack row spread wrap gap="8">
          <small data-note>演示不占用真实名额。</small>
          <grow-switch data-fail>模拟一次提交失败</grow-switch>
        </grow-stack>
      </grow-stack>
    </grow-stack>
    <grow-stack data-receipt hidden gap="17" tabindex="-1">
      <grow-result tone="success"></grow-result>
      <grow-stack data-ticket gap="13">
        <grow-stack row spread gap="14"><span>体验日期</span><strong data-ticket-date></strong></grow-stack>
        <grow-stack row spread gap="14"><span>出发时间</span><strong data-ticket-time></strong></grow-stack>
        <grow-stack row spread gap="14"><span>参加人数</span><strong data-ticket-people></strong></grow-stack>
        <grow-stack row spread gap="14"><span>预约编号</span><strong data-ticket-id></strong></grow-stack>
      </grow-stack>
      <grow-stack row center wrap gap="12">
        <grow-button variant="ghost" data-cancel>取消预约</grow-button>
        <grow-button variant="secondary" data-edit>改约</grow-button>
        <grow-button data-again hidden>重新预约</grow-button>
      </grow-stack>
    </grow-stack>
  </grow-stack>
  <grow-dialog heading="取消这次预约？">
    <p data-cancel-detail></p>
    <output data-cancel-error role="alert"></output>
    <grow-button variant="secondary" slot="footer" data-keep>保留预约</grow-button>
    <grow-button variant="danger" slot="footer" data-confirm-cancel>确认取消</grow-button>
  </grow-dialog>
</grow-card>`,
  mount(root, signal, options = {}) {
    if (signal?.aborted) return
    const ui = (selector) => root.querySelector(selector)
    const life = new AbortController()
    const on = (node, type, handler) => node.addEventListener(type, handler, { signal: life.signal })
    const calendar = ui('grow-calendar'),
      stepper = ui('grow-stepper'),
      group = ui('[data-slots]')
    const availability = ui('[data-availability]'),
      summary = ui('[data-summary]'),
      issue = ui('[data-issue]')
    const submit = ui('[data-submit]'),
      fail = ui('[data-fail]'),
      planner = ui('[data-planner]'),
      receipt = ui('[data-receipt]')
    const modal = ui('grow-dialog'),
      cancel = ui('[data-confirm-cancel]'),
      keep = ui('[data-keep]')
    const local = !options.save
    const dateFormat = new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
      timeZone: 'UTC'
    })
    const localToday = () => {
      const now = new Date()
      return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0')
      ].join('-')
    }
    const instant = (date) => Date.parse(date + 'T00:00:00Z')
    const shift = (date, n) => new Date(instant(date) + n * 86400000).toISOString().slice(0, 10)
    const dateLabel = (date) => dateFormat.format(instant(date))
    const today = options.today ?? localToday()
    const first = shift(today, 1),
      last = shift(today, 90)
    const requestId = () =>
      globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
    let pending = null,
      confirmed = null,
      slots = [],
      time = '',
      phase = 'idle',
      attempt = null,
      sequence = 0,
      failed = false
    const people = () => {
      const n = stepper.valueAsNumber
      return Number.isInteger(n) && n >= 1 && n <= 6 ? n : 0
    }
    const copy = () => (confirmed ? { ...confirmed } : null)
    const recap = (item) => dateLabel(item.date) + ' · ' + item.time + ' · ' + item.people + ' 位'
    function begin(kind) {
      pending?.controller.abort()
      pending = { kind, controller: new AbortController() }
      return pending
    }
    function stop() {
      pending?.controller.abort()
      pending = null
    }
    const live = (op) => pending === op && !op.controller.signal.aborted && !life.signal.aborted
    function wait(signal, delay) {
      return new Promise((resolve) => {
        const done = () => {
          clearTimeout(timer)
          signal.removeEventListener('abort', done)
          resolve()
        }
        const timer = setTimeout(done, delay)
        signal.addEventListener('abort', done, { once: true })
      })
    }
    async function sampleSlots({ date, signal }) {
      await wait(signal, 200)
      const day = (instant(date) - instant(first)) / 86400000
      const stock = [4, 0, 2, 6, 1, 3]
      return ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'].map((time, i) => ({
        time,
        remaining: day % 7 === 6 ? 0 : stock[(i + day) % stock.length]
      }))
    }
    async function sampleSave({ signal, previous }) {
      const reject = fail.checked
      fail.checked = false
      await wait(signal, 440)
      if (reject) throw Error('Demo offline')
      return {
        id: previous?.id ?? 'SEA-' + String(++sequence).padStart(4, '0')
      }
    }
    function normalize(list) {
      if (!Array.isArray(list)) throw TypeError()
      const seen = new Set()
      return list
        .map(({ time, remaining }) => {
          if (
            typeof time !== 'string' ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
            seen.has(time) ||
            !Number.isSafeInteger(remaining) ||
            remaining < 0
          )
            throw TypeError()
          seen.add(time)
          return { time, remaining }
        })
        .sort((a, b) => a.time.localeCompare(b.time))
    }
    function renderSlots() {
      const rows = slots.map(({ time, remaining }) => {
        const row = document.createElement('grow-radio')
        row.value = time
        row.setAttribute('aria-label', time + (remaining ? '，剩余 ' + remaining + ' 位' : '，已满'))
        row.innerHTML = '<grow-stack gap="1"><strong></strong><small></small></grow-stack>'
        row.querySelector('strong').textContent = time
        row.querySelector('small').textContent = remaining ? '余 ' + remaining + ' 位' : '已满'
        row.toggleAttribute('data-full', !remaining)
        return row
      })
      group.replaceChildren(...rows)
    }
    function warn(text = '') {
      issue.hidden = !text
      issue.textContent = text
    }
    function sync() {
      const count = people()
      const date = calendar.value
      const saving = pending?.kind === 'save'
      const loading = phase === 'loading'
      const ready = phase === 'ready'
      const available = ready && slots.some((row) => row.remaining >= count && row.remaining > 0)
      const full = ready && !slots.some((row) => row.remaining > 0)
      if (!count || !slots.some((row) => row.time === time && row.remaining >= count)) time = ''
      const unchanged =
        confirmed && date === confirmed.date && time === confirmed.time && count === confirmed.people
      group.hidden = !ready || slots.length === 0
      group.disabled = saving
      for (const [i, radio] of [...group.children].entries()) {
        radio.disabled = !count || slots[i].remaining < count
        radio.toggleAttribute('data-selected', !!time && time === slots[i].time)
      }
      group.value = time
      ui('[data-date]').textContent = date ? dateLabel(date) : ''
      ui('[data-wait]').hidden = !loading
      ui('[data-times]').setAttribute('aria-busy', String(loading))
      ui('[data-reload]').hidden = phase !== 'error'
      ui('[data-next-day]').hidden = !count || !ready || available || date === last
      availability.textContent =
        phase === 'error'
          ? '时段查询失败，请稍后重试。'
          : !date
            ? '请先选一个日期。'
            : loading
              ? ''
              : !count
                ? '请输入 1 至 6 之间的整数。'
                : full
                  ? '这天已约满，换个日期试试。'
                  : !available
                    ? '余量不足，可减少人数或更换日期。'
                    : !time
                      ? '请选择余量充足的时段。'
                      : unchanged
                        ? '请选择新的时间或人数。'
                        : ''
      ui('[data-help]').hidden = !availability.textContent
      summary.textContent =
        date && time && count ? recap({ date, time, people: count }) : date ? dateLabel(date) : '尚未选择日期'
      calendar.disabled = stepper.disabled = saving
      ui('[data-back]').disabled = saving
      fail.disabled = saving
      submit.loading = saving
      submit.disabled = saving || !ready || !count || !time || !!unchanged
      submit.textContent = saving ? '提交中' : failed ? '重试提交' : confirmed ? '确认改约' : '确认预约'
    }
    function changed() {
      failed = false
      attempt = null
      warn()
    }
    async function load(preferred = '') {
      changed()
      stop()
      const date = calendar.value
      time = ''
      slots = []
      phase = date ? 'loading' : 'idle'
      group.replaceChildren()
      sync()
      if (!date) return false
      const op = begin('availability')
      try {
        const rows = await (options.availability ?? sampleSlots)({
          date,
          previous: copy(),
          signal: op.controller.signal
        })
        if (!live(op)) return
        slots = normalize(rows)
        phase = 'ready'
        const enabled = slots.filter((row) => row.remaining >= people() && people())
        time = preferred
          ? enabled.some((row) => row.time === preferred)
            ? preferred
            : ''
          : (enabled[0]?.time ?? '')
        renderSlots()
      } catch {
        if (!live(op)) return
        phase = 'error'
      }
      if (live(op)) {
        pending = null
        sync()
        return true
      }
    }
    function plan(previous = null) {
      stop()
      planner.hidden = false
      receipt.hidden = true
      ui('[data-change]').hidden = !previous
      ui('[data-change] span').textContent = previous ? '原预约 · ' + recap(previous) : ''
      const date = previous?.date ?? first
      calendar.month = date.slice(0, 7)
      calendar.value = date
      stepper.value = String(previous?.people ?? 2)
      load(previous?.time)
    }
    function showReceipt(data, title, cancelled = false) {
      stop()
      planner.hidden = true
      receipt.hidden = false
      const result = ui('grow-result')
      result.tone = cancelled ? 'info' : 'success'
      result.heading = title
      result.textContent = cancelled
        ? '原时段已释放。'
        : local
          ? '演示预约已记录在当前页面。'
          : '请提前 15 分钟到北岸集合。'
      ui('[data-ticket-date]').textContent = dateLabel(data.date)
      ui('[data-ticket-time]').textContent = data.time
      ui('[data-ticket-people]').textContent = data.people + ' 位'
      ui('[data-ticket-id]').textContent = data.id
      ui('[data-again]').hidden = !cancelled
      ui('[data-cancel]').hidden = cancelled || (!local && !options.cancel)
      ui('[data-edit]').hidden = cancelled
      receipt.focus()
    }
    async function save() {
      if (pending || submit.disabled || !receipt.hidden) return
      const selection = { date: calendar.value, time, people: people() }
      if (
        !selection.date ||
        !selection.people ||
        !slots.some((row) => row.time === time && row.remaining >= selection.people)
      )
        return
      const previous = copy()
      // A retry keeps the same idempotency key until the draft is changed.
      attempt ??= requestId()
      const op = begin('save')
      warn()
      sync()
      try {
        const result = await (options.save ?? sampleSave)({
          ...selection,
          previous,
          requestId: attempt,
          signal: op.controller.signal
        })
        if (!live(op)) return
        if (
          !result ||
          !(typeof result.id === 'string' || Number.isFinite(result.id)) ||
          !String(result.id).trim()
        )
          throw TypeError()
        pending = null
        confirmed = { ...selection, id: String(result.id) }
        showReceipt(confirmed, previous ? '改约成功' : '预约成功')
      } catch (error) {
        if (!live(op)) return
        pending = null
        if (error?.code === 'FULL') {
          const latest = await load(selection.time)
          if (latest && phase === 'ready') warn('该时段刚刚约满，请重新确认可选时段。')
        } else {
          failed = true
          sync()
          warn(previous ? '改约未完成，原预约仍保留。' : '没有收到确认，请重试。')
        }
      }
    }
    async function cancelBooking() {
      if (pending || !confirmed || !modal.open) return
      const previous = copy()
      const op = begin('cancel')
      cancel.loading = true
      ui('[data-cancel-error]').textContent = ''
      try {
        const params = {
          reservation: previous,
          requestId: (attempt ??= requestId()),
          signal: op.controller.signal
        }
        if (options.cancel) await options.cancel(params)
        else await wait(params.signal, 240)
        if (!live(op)) return
        pending = null
        confirmed = null
        modal.close()
        showReceipt(previous, '已取消预约', true)
      } catch {
        if (!live(op)) return
        pending = null
        ui('[data-cancel-error]').textContent = '取消未完成，请重试。'
      } finally {
        if (!life.signal.aborted && pending?.kind !== 'cancel') cancel.loading = false
      }
    }
    on(calendar, 'change', () => load(time))
    on(group, 'click', (event) => {
      // The padded part of a time card sits outside the radio's label.
      const row = event.composedPath()[0]
      if (row?.localName === 'grow-radio' && !row.disabled && !group.disabled) row.click()
    })
    on(group, 'change', () => {
      time = group.value
      changed()
      sync()
    })
    on(stepper, 'input', () => {
      changed()
      sync()
    })
    on(stepper, 'change', sync)
    on(ui('[data-reload]'), 'click', () => load())
    on(ui('[data-next-day]'), 'click', () => {
      if (calendar.value && calendar.value < last) {
        calendar.value = shift(calendar.value, 1)
        load()
      }
    })
    on(submit, 'click', save)
    on(ui('[data-edit]'), 'click', () => {
      plan(confirmed)
      calendar.focus()
    })
    on(ui('[data-back]'), 'click', () => showReceipt(confirmed, '预约详情'))
    on(ui('[data-again]'), 'click', () => {
      plan()
      calendar.focus()
    })
    on(ui('[data-cancel]'), 'click', () => {
      if (!confirmed) return
      attempt = null
      ui('[data-cancel-detail]').textContent = recap(confirmed) + '。确认后将释放名额。'
      ui('[data-cancel-error]').textContent = ''
      modal.showModal()
    })
    on(cancel, 'click', cancelBooking)
    on(keep, 'click', () => modal.close())
    on(modal, 'close', () => {
      if (pending?.kind === 'cancel') {
        stop()
        cancel.loading = false
      }
    })
    calendar.min = first
    calendar.max = last
    ui('[data-demo]').hidden = fail.hidden = !local
    if (!local) ui('[data-note]').textContent = '预约以提交后的确认结果为准。'
    plan()
    function disconnect() {
      if (life.signal.aborted) return
      life.abort()
      stop()
      modal.close()
      confirmed = null
      slots = []
    }
    signal?.addEventListener('abort', disconnect, {
      once: true,
      signal: life.signal
    })
    return disconnect
  }
}
