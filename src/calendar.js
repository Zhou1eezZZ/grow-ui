import { message as msg, inheritedLocale } from './core.js'
import { svg } from '../icons/internal.js'
import { chevron, down } from '../icons/paths/core.js'
import { chevronLeft } from '../icons/paths/ui.js'
import { clamp } from './anchor.js'
import { Picker, action, common, control, number, reflect, setAttr, text } from './picker-core.js'

export const calendarTag = 'grow-calendar'
export const calendarSelection = Symbol.for('grow-ui.calendar-selection')

// Convert local calendar dates to integer day numbers. UTC is used only as
// arithmetic for the Gregorian calendar, never to decide the user's "today".
const dayMs = 86400000
const pad = (n) => String(n).padStart(2, '0')
const date = (n) => new Date(n * dayMs)
const iso = (n) => (n == null ? '' : date(n).toISOString().slice(0, 10))
function day(value) {
  if (value instanceof Date)
    value =
      String(value.getFullYear()).padStart(4, '0') +
      '-' +
      pad(value.getMonth() + 1) +
      '-' +
      pad(value.getDate())
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return null
  const result = Date.parse(value + 'T00:00:00Z') / dayMs
  return Number.isInteger(result) && iso(result) === value ? result : null
}
const firstDay = day('0001-01-01'),
  lastDay = day('9999-12-31')
const monthOf = (n) => n - date(n).getUTCDate() + 1
const shiftMonth = (n, delta) => {
  const result = date(n)
  result.setUTCMonth(result.getUTCMonth() + delta, 1)
  return result.getTime() / dayMs
}
const weekday = (n, first) => (date(n).getUTCDay() - first + 7) % 7
const previous = action('previous', '上个月', chevronLeft)
const next = action('next', '下个月', chevron)
const cells =
  '<div role="row">' +
  '<div role="gridcell"><button type="button" part="day"></button></div>'.repeat(7) +
  '</div>'

const caret = svg(down, 12)
const yearOf = (n) => date(n).getUTCFullYear()
const monthNumber = (n) => date(n).getUTCMonth() + 1
const monthStart = (y, m) => day(String(y).padStart(4, '0') + '-' + pad(m) + '-01')
const pageStart = (y) => Math.min(9988, 1 + Math.floor((y - 1) / 12) * 12)
const isoMonth = (n) => iso(n).slice(0, 7)

// One mounted matrix of 42 day buttons and 12 navigation buttons preserves
// focus during paging. Browsing years and months never edits the selection.
class CalendarControl extends Picker {
  static observedAttributes = [
    ...common,
    'mode',
    'min',
    'max',
    'step',
    'step-base',
    'month',
    'locale',
    'first-day'
  ]
  _start = null
  _end = null
  _cursor = null
  _month = null
  _preview = null
  _view = 'days'

  constructor() {
    super(
      '日历',
      `<div ${control} role="group" class="calendar" tabindex="-1">
      <div part="header">
        ${previous}
        <div id="month" part="month">
          <button type="button" part="year-trigger" aria-label="选择年份" title="选择年份" aria-controls="navigator"><span></span>${caret}</button>
          <button type="button" part="month-trigger" aria-label="选择月份" title="选择月份" aria-controls="navigator"><span></span>${caret}</button>
        </div>
        <button type="button" part="period" aria-label="返回月历" hidden></button>
        ${next}
      </div>
      <span id="caption" class="sr" aria-live="polite"></span>
      <div class="pages"><div class="stage">
        <div role="grid" aria-labelledby="caption" part="grid">
          <div role="row" part="week">${'<span role="columnheader"></span>'.repeat(7)}</div>
          ${cells.repeat(6)}
        </div>
        <div id="navigator" hidden>
          <div role="group" part="choices">${'<button type="button" part="choice"></button>'.repeat(12)}</div>
          <div part="jump">
            <input type="text" part="year-input" maxlength="4" inputmode="numeric" enterkeyhint="go"
              autocomplete="off" aria-label="输入年份" placeholder="输入年份" dir="ltr">
            <button type="button" part="go">前往</button>
          </div>
        </div>
      </div></div>
      <div part="footer">
        <span role="status" class="muted" id="summary" dir="auto"></span>
        <button type="button" part="today" title="回到今天">今天</button>
        <button type="button" part="clear">清空</button>
        <slot name="actions"></slot>
      </div>
    </div>`,
      `
      :host{inline-size:min(100%,346px);container-type:inline-size}
      .calendar{display:flex;flex-direction:column;overflow:clip;max-height:var(--grow-calendar-height,none);min-width:0;padding:6px 8px 3px;border:1px solid var(--grow-line);
        background:var(--grow-surface);border-radius:var(--grow-radius-panel);font-variant-numeric:tabular-nums}
      .sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;white-space:nowrap;overflow:hidden}
      [part=header],[part=footer],#month,#month button,[part=jump]{display:flex;align-items:center;gap:4px}
      [part=header],[part=footer]{flex:none;justify-content:space-between;min-height:44px}
      [part=header] button{font-size:15px;font-weight:620}
      [part=previous],[part=next],[part=footer] button,::slotted(button[slot=actions]){
        border-radius:calc(var(--grow-radius-panel) - 6px)}
      #month{min-width:0}
      #month button{padding:0 4px;white-space:nowrap}
      #month span{min-width:0;overflow:hidden;text-overflow:ellipsis}
      #month svg{color:var(--grow-muted)}
      #month [aria-expanded=true]{color:var(--grow-focus)}
      #month [aria-expanded=true] svg{transform:rotate(180deg)}
      :host(:dir(rtl)) [part=header]>button svg{transform:scaleX(-1)}
      [part=period]{padding-inline:6px;min-width:0;overflow-wrap:anywhere}
      .pages{position:relative;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
      .stage{position:relative}
      [role=row]{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:center}
      [part=week]{font-size:12px;color:var(--grow-muted);text-align:center;margin-bottom:4px}
      [part=week] span{line-height:1.8}
      [role=gridcell]{display:grid;min-width:0;position:relative;margin-block:2px}
      [role=gridcell]::before{content:"";position:absolute;inset:0;background:transparent;pointer-events:none}
      [data-between]::before{background:color-mix(in srgb,var(--grow-accent) 18%,transparent)}
      [data-start]::before{inset-inline-start:50%}
      [data-end]::before{inset-inline-end:50%}
      [data-preview]::before{background:color-mix(in srgb,var(--grow-accent) 10%,transparent)}
      [part=day]{position:relative;min-width:0;min-height:30px;width:100%;aspect-ratio:1;max-height:var(--grow-calendar-cell,44px);
        border-radius:10px;isolation:isolate;line-height:1.3}
      [part=day][data-adjacent]{color:var(--grow-muted)}
      [part=day][aria-current=date]::after{content:"";position:absolute;inset-block-end:3px;width:4px;
        height:4px;border-radius:100%;background:currentColor}
      button[data-picked],button[data-picked]:enabled:hover{background:var(--grow-accent);
        color:var(--grow-on-accent);font-weight:650;box-shadow:inset 0 0 0 1px var(--grow-active)}
      [part=day]:disabled{opacity:.43}
      :host([readonly]) [part=day]:disabled{opacity:1}
      [part=grid][inert]{visibility:hidden}
      #navigator{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding-block:4px}
      [part=choices]{flex:1;display:grid;gap:4px;grid-template-columns:repeat(3,minmax(0,1fr));
        grid-template-rows:repeat(4,minmax(0,1fr))}
      [part=choice]{min-height:0;min-width:0;font-variant-numeric:tabular-nums}
      [part=jump]{flex:none;gap:8px}
      [part=year-input]{font-size:16px;border:1px solid var(--grow-border);border-radius:10px;
        background:var(--grow-surface);min-width:0;width:100%;padding:0 12px;min-height:44px}
      [part=year-input][aria-invalid=true]{border-color:var(--grow-danger)}
      [part=year-input]::placeholder{color:var(--grow-muted)}
      [part=go]{padding:0 12px;background:var(--grow-soft);color:var(--grow-focus)}
      [part=footer]{padding-inline-start:5px;gap:0;flex-wrap:wrap}
      :host(:dir(rtl)) #summary{text-align:right}
      #summary{margin-inline-end:auto;overflow-wrap:anywhere;flex:1 1 58px}
      [part=footer] button{color:var(--grow-focus);font-size:13px;padding:0 6px}
      @container (max-width:275px){
        #month svg{width:10px;height:10px;flex:none}
        #month{gap:0}
        #month button{gap:2px;padding-inline:2px;font-size:14px}
        [part=header]{gap:0}
      }
      @container (max-width:212px){#month svg{display:none}}
      @media(forced-colors:active){
        button[data-picked]{color:HighlightText;background:Highlight;forced-color-adjust:none}
        [data-between]{outline:1px solid Highlight}
      }
    `
    )
    const find = (name) => this._root.querySelector('[part=' + name + ']')
    this._grid = find('grid')
    this._pages = this._root.querySelector('.pages')
    this._days = Array.from(this._grid.querySelectorAll('button'))
    this._headers = Array.from(this._grid.querySelectorAll('[role=columnheader]'))
    this._previous = find('previous')
    this._next = find('next')
    this._clear = find('clear')
    this._today = find('today')
    this._summary = this._root.getElementById('summary')
    this._period = find('period')
    this._yearTrigger = find('year-trigger')
    this._monthTrigger = find('month-trigger')
    this._navigator = this._root.getElementById('navigator')
    this._choices = Array.from(find('choices').children)
    this._jump = find('year-input')
    this._previous.addEventListener('click', () => this._page(-1))
    this._next.addEventListener('click', () => this._page(1))
    this._yearTrigger.addEventListener('click', () => this.showYears())
    this._monthTrigger.addEventListener('click', () =>
      this._view === 'months' ? this.showDays() : this.showMonths()
    )
    this._today.addEventListener('click', () => this.today())
    this._period.addEventListener('click', () => this.showDays())
    this._clear.addEventListener('click', () => {
      if (this._view !== 'days') return this.showDays()
      if (this._locked || this._start == null) return
      this._start = this._end = this._preview = null
      this._changed(this._detail())
      this.focus()
    })
    this._grid.addEventListener('click', (e) => {
      const chosen = e.target.closest('[part=day]')
      if (chosen && !chosen.disabled && !this._locked) this._pick(chosen._day)
    })
    this._grid.addEventListener('keydown', (e) => this._key(e))
    this._grid.addEventListener('pointerover', (e) => {
      if (
        e.pointerType === 'touch' ||
        this._locked ||
        this.mode !== 'range' ||
        this._start == null ||
        this._end != null
      )
        return
      const cell = e.target.closest('[part=day]')
      this._preview = cell && !cell.disabled ? cell._day : null
      this._paint()
    })
    this._grid.addEventListener('pointerleave', () => {
      if (this._preview != null) {
        this._preview = null
        this._paint()
      }
    })
    this._control.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._view !== 'days' && !e.defaultPrevented && !e.isComposing) {
        e.preventDefault()
        e.stopPropagation()
        this.showDays()
      }
    })
    find('choices').addEventListener('keydown', (e) => this._choiceKey(e))
    find('choices').addEventListener('click', (e) => {
      const button = e.target.closest('button')
      if (!button || button.disabled || this._blocked) return
      if (this._view === 'years') this._chooseYear(Number(button.dataset.year))
      else this._chooseMonth(day(button.dataset.month + '-01'))
    })
    for (const type of ['input', 'change'])
      this._jump.addEventListener(type, (e) => {
        // The navigation field is a draft, not a date edit.
        e.stopPropagation()
        this._jump.removeAttribute('aria-invalid')
        this._summaryText()
      })
    find('go').addEventListener('click', () => this._jumpYear())
    this._jump.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault()
        this._jumpYear()
      }
    })
  }

  get mode() {
    return this.getAttribute('mode') === 'range' ? 'range' : 'single'
  }
  set mode(v) {
    setAttr(this, 'mode', v)
  }
  get firstDay() {
    return clamp(Math.trunc(number(this.getAttribute('first-day'), 1)), 0, 6)
  }
  set firstDay(v) {
    setAttr(this, 'first-day', v)
  }
  get month() {
    return isoMonth(this._month)
  }
  set month(value) {
    const start = day(String(value) + '-01')
    if (start == null) return
    this._view = 'days'
    this._month = start
    this._cursor = this._preview = null
    this._draw()
  }
  get view() {
    return this._view
  }
  get start() {
    return iso(this._start)
  }
  get end() {
    return iso(this._end)
  }
  get complete() {
    return this._start != null && (this.mode !== 'range' || this._end != null)
  }
  get days() {
    return this._end == null ? 0 : this._end - this._start
  }
  _read() {
    return this.start + (this.end ? '/' + this.end : '')
  }
  _store() {
    this._form.setFormValue(this.complete ? this.value : null)
  }
  _problem() {
    if (this._invalid) return [{ customError: true }, msg(this, '可选日期范围为空')]
    if (this.mode === 'range' && this._start != null && !this.complete)
      return [{ customError: true }, msg(this, '请选择结束日期')]
    if (this.required && !this.complete) return [{ valueMissing: true }, msg(this, '请选择日期')]
  }
  _changed(detail, commit = true) {
    // The field owns an isolated draft. A partial range must never escape to
    // the outer form, including a framework listening during event capture.
    if (!this[calendarSelection]) return super._changed(detail, commit)
    this._dirty = true
    this._sync()
    if (commit) this[calendarSelection](detail)
  }
  _detail() {
    return { value: this.value, start: this.start, end: this.end, complete: this.complete, days: this.days }
  }
  _attribute(key, v) {
    if (key === 'month') {
      this._month = day(v + '-01')
      this._cursor = null
      this._view = 'days'
    }
    if (['mode', 'min', 'max', 'step', 'step-base'].includes(key)) {
      this._view = 'days'
      this._preview = null
      if (!this._dirty) this._write(this.getAttribute('value'))
    }
    if (key === 'mode' && this.mode === 'single') this._end = null
  }
  _write(value) {
    const [a, b] = Array.isArray(value)
      ? value
      : value instanceof Date
        ? [value]
        : String(value ?? '').split('/')
    this._start = day(a)
    this._end = this._start != null && this.mode === 'range' ? day(b) : null
    if (this._end != null && this._start > this._end) [this._start, this._end] = [this._end, this._start]
    this._view = 'days'
    this._cursor = this._start
    this._preview = null
    this._month =
      (this._dirty ? null : day(this.getAttribute('month') + '-01')) ??
      (this._start == null ? null : monthOf(this._start))
  }
  _format() {
    const requested = this.locale || inheritedLocale(this)
    if (this._formatter === requested) return
    this._formatter = requested
    let locale = requested
    try {
      new Intl.DateTimeFormat(locale)
    } catch {
      locale = /^en(?:-|$)/i.test(inheritedLocale(this)) ? 'en' : 'zh-CN'
    }
    const format = (options) =>
      new Intl.DateTimeFormat(locale, { calendar: 'gregory', timeZone: 'UTC', ...options })
    this._title = format({ month: 'long', year: 'numeric' })
    this._name = format({ dateStyle: 'full' })
    this._yearName = format({ year: 'numeric' })
    this._monthName = format({ month: 'short' })
    this._short = format({ weekday: 'narrow' })
    this._long = format({ weekday: 'long' })
    const monthFirst =
      this._title.formatToParts(date(0)).find((p) => ['year', 'month'].includes(p.type))?.type === 'month'
    this._monthTrigger.style.order = monthFirst ? '-1' : ''
  }
  _allowed(n) {
    return n != null && n >= this._lo && n <= this._hi && (n - this._base) % this._step === 0
  }
  _nearest(n, lo = this._lo, hi = this._hi, dir = 0) {
    const base = this._base,
      step = this._step
    const first = Math.ceil((Math.max(lo, this._lo) - base) / step)
    const last = Math.floor((Math.min(hi, this._hi) - base) / step)
    if (first > last) return null
    const k = (n - base) / step
    const rounded = dir > 0 ? Math.ceil(k) : dir < 0 ? Math.floor(k) : Math.round(k)
    return base + step * clamp(rounded, first, last)
  }
  _draw() {
    this._format()
    const today = day(new Date())
    this._lo = day(this.min) ?? firstDay
    this._hi = day(this.max) ?? lastDay
    this._base =
      day(this.min) ??
      day(this.getAttribute('step-base')) ??
      day(this.getAttribute('value')?.split('/')[0]) ??
      0
    this._step = Math.max(1, Math.round(number(this.step, 1)))
    this._invalid = this._nearest(today) == null
    if (!this._allowed(this._start)) this._start = this._end = null
    if (!this._allowed(this._end)) this._end = null
    const visible = this._month ?? this._start ?? today
    this._month = monthOf(this._invalid ? this._lo : clamp(visible, this._lo, this._hi))
    const from = this._month,
      to = shiftMonth(from, 1) - 1
    const candidate = this._start >= from && this._start <= to && this._start != null ? this._start : today
    if (!this._allowed(this._cursor) || this._cursor < from || this._cursor > to)
      this._cursor = this._nearest(candidate, from, to)
    this._today.disabled = this._blocked || today < this._lo || today > this._hi || this._invalid
    this._clear.disabled = this._view === 'days' ? this._locked || this._start == null : this._blocked
    text(this._clear, this._view === 'days' ? msg(this, '清空') : msg(this, '返回'))
    this._grid.inert = this._view !== 'days'
    this._navigator.hidden = this._view === 'days'
    this._period.hidden = this._view !== 'years'
    this._yearTrigger.parentElement.hidden = this._view === 'years'
    this._yearTrigger.disabled = this._monthTrigger.disabled = this._blocked || this._invalid
    setAttr(this._yearTrigger, 'aria-expanded', String(this._view === 'years'))
    setAttr(this._monthTrigger, 'aria-expanded', String(this._view === 'months'))
    this._summaryText()
    if (this._view !== 'days') return this._drawChoices()
    this._header('上个月', '下个月', from <= this._lo, to >= this._hi)
    this._titles(from)
    setAttr(this._grid, 'aria-multiselectable', this.mode === 'range' ? 'true' : null)
    const left = from - weekday(from, this.firstDay)
    this._headers.forEach((header, i) => {
      const d = date(left + i)
      text(header, this._short.format(d))
      setAttr(header, 'aria-label', this._long.format(d))
    })
    this._days.forEach((button, i) => {
      const n = left + i,
        d = date(n)
      button._day = n
      button.disabled = this._locked || !this._allowed(n)
      button.tabIndex = n === this._cursor ? 0 : -1
      button.toggleAttribute('data-adjacent', n < from || n > to)
      setAttr(button, 'data-date', n < firstDay || n > lastDay ? null : iso(n))
      setAttr(button, 'aria-current', n === today ? 'date' : null)
      const status =
        this.mode !== 'range'
          ? ''
          : n === this._start
            ? msg(this, '，开始日期')
            : n === this._end
              ? msg(this, '，结束日期')
              : ''
      setAttr(button, 'aria-label', this._name.format(d) + status)
      text(button, String(d.getUTCDate()))
    })
    this._paint()
  }
  _titles(month) {
    text(this._yearTrigger.firstElementChild, this._yearName.format(date(month)))
    text(this._monthTrigger.firstElementChild, this._monthName.format(date(month)))
    setAttr(this._yearTrigger, 'aria-label', msg(this, '选择年份，') + this._yearTrigger.textContent)
    setAttr(this._monthTrigger, 'aria-label', msg(this, '选择月份，') + this._monthTrigger.textContent)
    text(this._root.getElementById('caption'), this._title.format(date(month)))
  }
  _header(before, after, first, last) {
    this._previous.setAttribute('aria-label', msg(this, before))
    this._next.setAttribute('aria-label', msg(this, after))
    this._previous.disabled = this._blocked || this._invalid || first
    this._next.disabled = this._blocked || this._invalid || last
  }
  _summaryText() {
    const summary =
      this._view === 'years'
        ? msg(this, '选择年份')
        : this._view === 'months'
          ? msg(this, '选择月份')
          : this._invalid
            ? msg(this, '暂无可选日期')
            : this._start == null
              ? msg(this, '请选择日期')
              : this.mode === 'single'
                ? this.start
                : this._end == null
                  ? msg(this, '请选择结束日期')
                  : msg(this, '相隔 {} 天', this.days)
    text(this._summary, summary)
  }
  _paint() {
    const start = this._start,
      end = this._end ?? this._preview
    const range = this.mode === 'range' && start != null && end != null
    const lo = Math.min(start, end),
      hi = Math.max(start, end)
    for (const button of this._days) {
      const n = button._day,
        cell = button.parentElement
      const selected = start === n || (this._end != null && n >= start && n <= this._end)
      setAttr(cell, 'aria-selected', String(selected))
      button.toggleAttribute('data-picked', n === start || n === this._end)
      cell.toggleAttribute('data-between', range && n >= lo && n <= hi)
      cell.toggleAttribute('data-start', range && n === lo)
      cell.toggleAttribute('data-end', range && n === hi)
      cell.toggleAttribute('data-preview', range && this._end == null && n >= lo && n <= hi)
    }
  }
  _pick(n) {
    if (this.mode === 'range' && this._start != null && this._end == null) {
      this._end = Math.max(this._start, n)
      this._start = Math.min(this._start, n)
    } else {
      this._start = n
      this._end = null
    }
    this._preview = null
    this._cursor = n
    this._month = monthOf(n)
    this._changed(this._detail(), this.complete)
    this.focus({ preventScroll: true })
  }
  _navigate(n, focus) {
    if (this._invalid || this._blocked || n == null) return
    this._cursor = n
    this._month = monthOf(n)
    this._preview = null
    this._view = 'days'
    this._draw()
    if (focus) this.focus({ preventScroll: true })
  }
  _shift(delta, focus, origin = this._cursor ?? this._month) {
    if (this._month == null) return
    const to = shiftMonth(origin, delta)
    const end = shiftMonth(to, 1) - 1
    const target = Math.min(to + date(origin).getUTCDate() - 1, end)
    this._navigate(this._nearest(target, to, end) ?? this._nearest(target, this._lo, this._hi, delta), focus)
  }
  _key(e) {
    if (this._locked || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.target._day == null)
      return
    const n = e.target._day,
      dir = this.matches(':dir(rtl)') ? -1 : 1
    const offset = weekday(n, this.firstDay)
    const step = {
      ArrowRight: dir,
      ArrowLeft: -dir,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -offset,
      End: 6 - offset
    }[e.key]
    if (typeof step === 'number') {
      e.preventDefault()
      if (e.key === 'Home' || e.key === 'End') {
        const start = n - offset
        this._navigate(this._nearest(n + step, start, start + 6, e.key === 'Home' ? 1 : -1), true)
      } else this._navigate(this._nearest(n + step, this._lo, this._hi, step), true)
    }
    if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      this._shift((e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1), true, n)
    }
  }
  _drawChoices() {
    const years = this._view === 'years'
    if (years) {
      this._header(
        '前 12 年',
        '后 12 年',
        this._pageYear <= yearOf(this._lo),
        this._pageYear + 11 >= yearOf(this._hi)
      )
      const label = this._pageYear + ' – ' + (this._pageYear + 11)
      text(this._period, label)
      setAttr(this._period, 'aria-label', label + msg(this, '，返回月历'))
      text(this._root.getElementById('caption'), label)
    } else {
      this._header('上一年', '下一年', this._year <= yearOf(this._lo), this._year >= yearOf(this._hi))
      this._titles(monthStart(this._year, monthNumber(this._month)))
    }
    this._jump.parentElement.hidden = !years
    this._jump.disabled = this._root.querySelector('[part=go]').disabled = this._blocked
    const preferred = years ? this._year : monthNumber(this._month)
    let current
    this._choices.forEach((button, i) => {
      const value = years ? this._pageYear + i : i + 1
      const first = years ? monthStart(value, 1) : monthStart(this._year, value)
      const last = shiftMonth(first, years ? 12 : 1) - 1
      button.disabled = this._blocked || this._nearest(first, first, last) == null
      setAttr(button, 'data-year', years ? String(value) : null)
      setAttr(button, 'data-month', years ? null : isoMonth(first))
      text(button, years ? String(value) : this._monthName.format(date(first)))
      const active = years ? value === this._year : first === this._month
      button.toggleAttribute('data-picked', active)
      setAttr(button, 'aria-pressed', String(active))
      button.tabIndex = -1
      if (!button.disabled && (!current || value === preferred)) current = button
    })
    if (current) current.tabIndex = 0
    this._choices[0].parentElement.setAttribute('aria-label', years ? msg(this, '年份') : msg(this, '月份'))
  }
  _page(delta) {
    if (this._view === 'days') return this._shift(delta, false)
    if (this._view === 'years') this._pageYear = clamp(this._pageYear + delta * 12, 1, 9988)
    else this._year = clamp(this._year + delta, yearOf(this._lo), yearOf(this._hi))
    this._drawChoices()
  }
  _choiceKey(e) {
    const buttons = this._choices
    const i = buttons.indexOf(e.target)
    if (i < 0 || e.altKey || e.metaKey || e.ctrlKey) return
    const dir = this.matches(':dir(rtl)') ? -1 : 1
    const step = { ArrowLeft: -dir, ArrowRight: dir, ArrowUp: -3, ArrowDown: 3, Home: -i, End: 11 - i }[e.key]
    if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      const next = e.key === 'PageDown' ? this._next : this._previous
      if (!next.disabled) {
        next.click()
        this.focus()
      }
    } else if (typeof step === 'number') {
      e.preventDefault()
      let index = clamp(i + step, 0, 11)
      const scan = e.key === 'Home' ? 1 : e.key === 'End' ? -1 : Math.sign(step)
      while (buttons[index]?.disabled && scan) index += scan
      if (buttons[index] && !buttons[index].disabled) {
        buttons[i].tabIndex = -1
        buttons[index].tabIndex = 0
        buttons[index].focus()
      }
    }
  }
  _chooseYear(year) {
    this._year = year
    this.showMonths()
  }
  _jumpYear() {
    const raw = this._jump.value.trim().normalize('NFKC')
    const first = monthStart(+raw, 1)
    if (
      !/^[0-9]{1,4}$/.test(raw) ||
      first == null ||
      this._nearest(first, first, shiftMonth(first, 12) - 1) == null
    ) {
      this._jump.setAttribute('aria-invalid', 'true')
      text(this._summary, msg(this, '该年份不可选'))
      this._jump.focus()
      return
    }
    this._chooseYear(+raw)
  }
  _chooseMonth(start) {
    const end = shiftMonth(start, 1) - 1
    const offset = this._cursor == null ? 0 : date(this._cursor).getUTCDate() - 1
    this._navigate(this._nearest(Math.min(start + offset, end), start, end), true)
  }
  _changeView(view) {
    if (this._blocked) return
    this._view = view
    this._pages.scrollTop = 0
    this._preview = null
    this._draw()
    this.focus({ preventScroll: true })
  }
  showYears() {
    if (this._month == null) return
    if (this._view === 'days') this._year = yearOf(this._month)
    this._pageYear = pageStart(this._year)
    this._jump.value = ''
    this._jump.removeAttribute('aria-invalid')
    this._changeView('years')
  }
  showMonths() {
    if (this._month == null) return
    if (this._view === 'days') this._year = yearOf(this._month)
    this._changeView('months')
  }
  showDays() {
    this._changeView('days')
  }
  today() {
    const today = day(new Date())
    if (today >= this._lo && today <= this._hi) this._navigate(today, true)
  }
  focus(options) {
    if (this._blocked) return
    const list = this._view === 'days' ? this._days : this._choices
    const target = list.find((b) => b.tabIndex === 0 && !b.disabled) ?? this._yearTrigger
    target.focus(options)
    this._reveal()
  }
  _reveal() {
    // On short screens scroll only the grid. The heading, footer and page
    // beneath the popover must stay in place while focus crosses weeks.
    const pane = this._pages,
      target = this._root.activeElement
    if (!target || !pane.contains(target) || pane.scrollHeight <= pane.clientHeight) return
    let y = 0
    for (let node = target; node && node !== pane; node = node.offsetParent) y += node.offsetTop
    if (y < pane.scrollTop) pane.scrollTop = y
    else if (y + target.offsetHeight > pane.scrollTop + pane.clientHeight)
      pane.scrollTop = y + target.offsetHeight - pane.clientHeight
  }
  previousMonth() {
    this._shift(-1, false)
  }
  nextMonth() {
    this._shift(1, false)
  }
  clear() {
    this._start = this._end = this._preview = null
    this._dirty = true
    this._sync()
  }
}
reflect(CalendarControl, ['min', 'max', 'step', 'locale'])

// The two independently bundled entries may load in either order. Reuse the
// class already registered in this window so instanceof and the tag agree.
export const GrowCalendar = globalThis.customElements?.get(calendarTag) ?? CalendarControl

export { day, iso }
