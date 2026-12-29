import { define, emit, mount } from './core.js'
import { basePlacement, bounds, clamp, floatingCSS, watchLayer } from './anchor.js'

const common = ['name', 'value', 'disabled', 'required', 'readonly', 'label', 'aria-label', 'hint', 'error']
const css = `
  :host{display:block;min-width:0;max-inline-size:100%;color:var(--grow-fg);font-size:14px;
    line-height:1.45;overflow-wrap:anywhere;--_focus:var(--grow-focus)}
  :host(:disabled){opacity:.55;cursor:not-allowed}
  .label{display:block;width:fit-content;max-width:100%;font-weight:560;margin-block-end:7px}
  .frame{display:flex;align-items:center;min-height:46px;min-width:0;background:var(--grow-surface);
    border:1px solid var(--grow-border);box-shadow:inset 0 1px 2px #00000008;
    border-radius:var(--grow-radius-control);transition:border-color var(--grow-time-press)}
  .frame:has([aria-invalid=true]){--_focus:var(--grow-danger);border-color:var(--_focus)}
  .frame:focus-within{outline:2px solid var(--_focus);outline-offset:2px;border-color:var(--_focus)}
  .text{width:100%;min-width:0;flex:1;padding:0 12px;line-height:1.45;font-size:16px;height:2.75em;
    color:inherit;background:none;border:0;outline:none;caret-color:var(--_focus)}
  .text::placeholder{opacity:1;color:var(--grow-muted)}
  #hint{margin:5px 0 0;font-size:13px;min-height:1.45em;color:var(--grow-muted)}
  #hint[data-error]{color:var(--grow-danger)}
  .muted{color:var(--grow-muted);font-size:13px}
  button{display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;
    flex:none;cursor:pointer;touch-action:manipulation;border:0;padding:0;background:none;
    color:var(--grow-fg);border-radius:10px;transition:background-color var(--grow-time-press),
      transform var(--grow-time-press) var(--grow-ease)}
  button:focus-visible{outline-offset:-3px}
  svg{display:block;pointer-events:none;flex:none}
  button:disabled{opacity:.5}
  input:disabled,button:disabled{cursor:not-allowed}
  @media(hover:hover){button:enabled:hover{background:var(--grow-soft)}}
  @media(prefers-reduced-motion:no-preference){button:enabled:active{transform:scale(.94)}}
  @media(forced-colors:active){
    .frame{border-color:ButtonText}
    .frame:focus-within{outline-color:Highlight}
    button:disabled{opacity:1;color:GrayText}
  }
`
const icon = (path) => `<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>`
const action = (part, name, path) =>
  `<button type="button" part="${part}" aria-label="${name}">${icon(path)}</button>`
const text = (node, value) => {
  if (node.textContent !== value) node.textContent = value
}
const control = 'id="control" part="control" aria-describedby="hint"'
const number = (raw, fallback) =>
  raw != null && String(raw).trim() !== '' && Number.isFinite(+raw) ? +raw : fallback
const setAttr = (node, name, value) => {
  if (value == null) node.removeAttribute(name)
  else if (node.getAttribute(name) !== String(value)) node.setAttribute(name, value)
}
function reflect(Type, strings, flags = []) {
  for (const key of [...strings, ...flags]) {
    const flag = flags.includes(key),
      name = key.toLowerCase()
    Object.defineProperty(Type.prototype, key, {
      configurable: true,
      get() {
        return flag ? this.hasAttribute(name) : (this.getAttribute(name) ?? '')
      },
      set(value) {
        if (flag) this.toggleAttribute(name, !!value)
        else setAttr(this, name, value)
      }
    })
  }
}

class Picker extends HTMLElement {
  static formAssociated = true
  _formDisabled = false
  _attempted = false
  _dirty = false
  constructor(fallback, body, style) {
    super()
    this._form = this.attachInternals()
    this._root = mount(
      this,
      `<label class="label" for="control" part="label" hidden></label>
      ${body}<p id="hint" part="hint" aria-live="polite" hidden></p>`,
      css + style
    )
    this._control = this._root.getElementById('control')
    this._label = this._root.querySelector('.label')
    this._hint = this._root.getElementById('hint')
    this._fallback = fallback
    if (!this._control.matches('input')) this._label.addEventListener('click', () => this.focus())
    this.addEventListener('click', (e) => {
      if (e.composedPath()[0] === this && !e.defaultPrevented) this.focus()
    })
    this.addEventListener('invalid', () => {
      this._attempted = true
      this._validate()
    })
  }
  connectedCallback() {
    for (const key of [
      ...this.constructor.observedAttributes,
      'readOnly',
      'firstDay',
      'low',
      'high',
      'values'
    ]) {
      if (!Object.hasOwn(this, key)) continue
      const value = this[key]
      delete this[key]
      this[key] = value
    }
    this._refresh()
  }
  attributeChangedCallback(key, before, value) {
    if (before === value) return
    if (key === 'value') {
      this._dirty = false
      this._write(value)
    } else this._attribute(key, value)
    this._refresh()
  }
  _attribute(key, value) {
    if (['placeholder', 'minlength', 'maxlength', 'pattern', 'autocomplete', 'inputmode'].includes(key))
      setAttr(this._control, key, value)
  }
  _refresh() {
    text(this._label, this.label)
    this._label.hidden = !this.label
    const name =
      this.getAttribute('aria-label') ||
      this.label ||
      Array.from(this._form.labels ?? [], (label) => label.textContent.trim())
        .join(' ')
        .trim() ||
      this._fallback
    const c = this._control
    setAttr(c, 'aria-label', name)
    if (c.matches('input')) {
      c.disabled = this._blocked
      c.readOnly = this.readOnly
      c.required = this.required
    } else setAttr(c, 'aria-disabled', String(this._blocked))
    this._sync()
  }
  _write(value) {
    this._control.value = value ?? ''
  }
  _read() {
    return this._control.value
  }
  _draw() {}
  _store() {
    this._form.setFormValue(this.value)
  }
  _problem() {
    const c = this._control
    if (c.willValidate && !c.validity.valid) return [c.validity, c.validationMessage]
  }
  _validate() {
    const issue = this.error ? [{ customError: true }, this.error] : this._problem()
    if (issue && !this._locked) this._form.setValidity(issue[0], issue[1], this._control)
    else this._form.setValidity({})
    const message = this.error || (this._attempted && issue?.[1]) || ''
    const label = message || this.hint
    this._hint.hidden = !label
    text(this._hint, label)
    this._hint.toggleAttribute('data-error', !!message)
    setAttr(this._control, 'aria-invalid', message ? 'true' : null)
  }
  _sync() {
    this._draw()
    this._store()
    this._validate()
  }
  _changed(detail, commit = true) {
    this._dirty = true
    this._sync()
    emit(this, 'input', detail)
    if (commit) emit(this, 'change', detail)
  }
  formResetCallback() {
    this._dirty = this._attempted = false
    this._write(this.getAttribute('value'))
    this._refresh()
  }
  formDisabledCallback(disabled) {
    this._formDisabled = disabled
    this._refresh()
  }
  formStateRestoreCallback(state) {
    if (typeof state === 'string') this.value = state
  }
  get _blocked() {
    return this.disabled || this._formDisabled
  }
  get _locked() {
    return this._blocked || this.readOnly
  }
  get value() {
    return this._read()
  }
  set value(value) {
    this._dirty = true
    this._write(value)
    this._sync()
  }
  get form() {
    return this._form.form
  }
  get labels() {
    return this._form.labels
  }
  get validity() {
    return this._form.validity
  }
  get willValidate() {
    return this._form.willValidate
  }
  get validationMessage() {
    return this._form.validationMessage
  }
  setCustomValidity(message) {
    this.error = message
  }
  checkValidity() {
    return this._form.checkValidity()
  }
  reportValidity() {
    return this._form.reportValidity()
  }
  focus(options) {
    if (!this._blocked) this._control.focus(options)
  }
  blur() {
    this._root.activeElement?.blur()
  }
}
reflect(Picker, ['name', 'label', 'hint', 'error'], ['disabled', 'readOnly', 'required'])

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
const previous = action('previous', '上个月', 'M15 5l-7 7 7 7')
const next = action('next', '下个月', 'M9 5l7 7-7 7')
const cells =
  '<div role="row">' +
  '<div role="gridcell"><button type="button" part="day"></button></div>'.repeat(7) +
  '</div>'

export class GrowCalendar extends Picker {
  static observedAttributes = [...common, 'mode', 'min', 'max', 'month', 'locale', 'first-day']
  _start = null
  _end = null
  _month = null
  _cursor = null
  _preview = null

  constructor() {
    super(
      '日历',
      `<div ${control} role="group" class="calendar" tabindex="-1">
      <div part="header">${previous}<strong id="month" part="month" aria-live="polite"></strong>${next}</div>
      <div role="grid" aria-labelledby="month" part="grid">
        <div role="row" part="week">${'<span role="columnheader"></span>'.repeat(7)}</div>
        ${cells.repeat(6)}
      </div>
      <div part="footer">
        <span class="muted" role="status" id="summary"></span>
        <button type="button" part="clear">清空</button>
      </div>
    </div>`,
      `
      :host{inline-size:346px}
      .calendar{min-width:0;padding:6px 8px 3px;border:1px solid var(--grow-line);
        background:var(--grow-surface);border-radius:var(--grow-radius-panel);font-variant-numeric:tabular-nums}
      [part=header],[part=footer]{display:flex;align-items:center;justify-content:space-between;gap:4px}
      [part=header] strong{font-size:15px;font-weight:620;text-align:center;min-width:0}
      :host(:dir(rtl)) [part=header] svg{transform:scaleX(-1)}
      [role=row]{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:center}
      [part=week]{font-size:12px;color:var(--grow-muted);text-align:center;margin-bottom:4px}
      [part=week] span{line-height:1.8}
      [role=gridcell]{display:grid;min-width:0;position:relative;margin-block:2px}
      [role=gridcell]::before{content:"";position:absolute;inset:0;background:transparent;pointer-events:none}
      [data-between]::before{background:color-mix(in srgb,var(--grow-accent) 18%,transparent)}
      [data-start]::before{inset-inline-start:50%}
      [data-end]::before{inset-inline-end:50%}
      [data-preview]::before{background:color-mix(in srgb,var(--grow-accent) 10%,transparent)}
      [part=day]{position:relative;min-width:0;min-height:30px;width:100%;aspect-ratio:1;max-height:44px;
        border-radius:10px;isolation:isolate;line-height:1.3}
      [part=day][data-adjacent]{color:var(--grow-muted)}
      [part=day][aria-current=date]::after{content:"";position:absolute;inset-block-end:3px;width:4px;
        height:4px;border-radius:100%;background:currentColor}
      [part=day][data-picked],[part=day][data-picked]:enabled:hover{background:var(--grow-accent);
        color:var(--grow-on-accent);font-weight:650;box-shadow:inset 0 0 0 1px var(--grow-active)}
      [part=day]:disabled{opacity:.43}
      :host([readonly]) [part=day]:disabled{opacity:1}
      [part=footer]{padding-inline-start:6px;min-height:44px}
      [part=clear]{color:var(--grow-focus);font-size:13px;padding:0 8px}
      @media(forced-colors:active){
        [part=day][data-picked]{color:HighlightText;background:Highlight;forced-color-adjust:none}
        [data-between]{outline:1px solid Highlight}
      }
    `
    )
    const root = this._root
    this._grid = root.querySelector('[role=grid]')
    this._days = Array.from(root.querySelectorAll('[part=day]'))
    this._headers = Array.from(root.querySelectorAll('[role=columnheader]'))
    this._previous = root.querySelector('[part=previous]')
    this._next = root.querySelector('[part=next]')
    this._clear = root.querySelector('[part=clear]')
    this._previous.addEventListener('click', () => this.previousMonth())
    this._next.addEventListener('click', () => this.nextMonth())
    this._clear.addEventListener('click', () => {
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
    return iso(this._month).slice(0, 7)
  }
  set month(value) {
    const start = day(String(value) + '-01')
    if (start == null) return
    this._month = start
    this._cursor = this._preview = null
    this._draw()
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
    if (this._invalid) return [{ customError: true }, '可选日期范围为空']
    if (this.mode === 'range' && this._start != null && !this.complete)
      return [{ customError: true }, '请选择结束日期']
    if (this.required && !this.complete) return [{ valueMissing: true }, '请选择日期']
  }
  _detail() {
    return { value: this.value, start: this.start, end: this.end, complete: this.complete, days: this.days }
  }
  _attribute(key, v) {
    if (key === 'month') {
      this._month = day(v + '-01')
      this._cursor = null
    }
    if (['mode', 'min', 'max'].includes(key) && !this._dirty) this._write(this.getAttribute('value'))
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
    this._cursor = this._start
    this._preview = null
    this._month =
      (this._dirty ? null : day(this.getAttribute('month') + '-01')) ??
      (this._start == null ? null : monthOf(this._start))
  }
  _format() {
    if (this._formatter === this.locale) return
    this._formatter = this.locale
    let locale = this.locale || 'zh-CN'
    try {
      new Intl.DateTimeFormat(locale)
    } catch {
      locale = 'zh-CN'
    }
    const format = (options) =>
      new Intl.DateTimeFormat(locale, { calendar: 'gregory', timeZone: 'UTC', ...options })
    this._title = format({ month: 'long', year: 'numeric' })
    this._name = format({ dateStyle: 'full' })
    this._short = format({ weekday: 'narrow' })
    this._long = format({ weekday: 'long' })
  }
  _draw() {
    this._format()
    const today = day(new Date())
    this._lo = day(this.min) ?? firstDay
    this._hi = day(this.max) ?? lastDay
    this._invalid = this._lo > this._hi
    if (this._invalid) this._hi = this._lo
    const allowed = (v) => !this._invalid && v != null && v >= this._lo && v <= this._hi
    if (!allowed(this._start)) this._start = this._end = null
    if (!allowed(this._end)) this._end = null
    this._month = monthOf(clamp(this._month ?? this._start ?? today, this._lo, this._hi))
    const from = this._month
    const to = shiftMonth(from, 1) - 1
    const visible = (v) => allowed(v) && v >= from && v <= to
    if (!visible(this._cursor)) {
      this._cursor = visible(this._start) ? this._start : visible(today) ? today : Math.max(from, this._lo)
    }
    text(this._root.getElementById('month'), this._title.format(date(from)))
    this._previous.disabled = this._blocked || this._invalid || from <= this._lo
    this._next.disabled = this._blocked || this._invalid || to >= this._hi
    this._clear.disabled = this._locked || this._start == null
    setAttr(this._grid, 'aria-multiselectable', this.mode === 'range' ? 'true' : null)
    const left = from - weekday(from, this.firstDay)
    this._headers.forEach((header, i) => {
      const d = date(left + i)
      text(header, this._short.format(d))
      setAttr(header, 'aria-label', this._long.format(d))
    })
    this._days.forEach((button, i) => {
      const n = left + i
      const d = date(n)
      button._day = n
      button.disabled = this._locked || !allowed(n)
      button.tabIndex = n === this._cursor ? 0 : -1
      button.toggleAttribute('data-adjacent', n < from || n > to)
      setAttr(button, 'data-date', n < firstDay || n > lastDay ? null : iso(n))
      setAttr(button, 'aria-current', n === today ? 'date' : null)
      const status =
        this.mode !== 'range' ? '' : n === this._start ? '，开始日期' : n === this._end ? '，结束日期' : ''
      setAttr(button, 'aria-label', this._name.format(d) + status)
      text(button, String(d.getUTCDate()))
    })
    this._paint()
    const message = this._invalid
      ? '暂无可选日期'
      : this._start == null
        ? '请选择日期'
        : this.mode === 'single'
          ? this.start
          : this._end == null
            ? '请选择结束日期'
            : '相隔 ' + this.days + ' 天'
    text(this._root.getElementById('summary'), message)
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
    if (this._invalid || this._blocked) return
    this._cursor = clamp(n, this._lo, this._hi)
    this._month = monthOf(this._cursor)
    this._preview = null
    this._draw()
    if (focus) this.focus({ preventScroll: true })
  }
  _shift(delta, focus, origin = this._cursor) {
    if (this._month == null) return
    const to = shiftMonth(origin, delta)
    this._navigate(Math.min(to + date(origin).getUTCDate() - 1, shiftMonth(to, 1) - 1), focus)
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
      this._navigate(n + step, true)
    }
    if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      this._shift((e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1), true, n)
    }
  }
  focus(options) {
    if (!this._blocked) this._days.find((b) => b.tabIndex === 0)?.focus(options)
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
reflect(GrowCalendar, ['min', 'max', 'locale'])

define('grow-calendar', GrowCalendar)

const thumb = (part) =>
  `<span class="handle"><input type="range" aria-describedby="hint" part="${part}"><i aria-hidden="true"></i></span>`
export class GrowRange extends Picker {
  static observedAttributes = [...common, 'min', 'max', 'step', 'prefix', 'suffix', 'low-label', 'high-label']
  _pair = [0, 100]
  constructor() {
    super(
      '范围',
      `<div ${control} role="group" tabindex="-1">
      <div class="numbers" part="values" aria-hidden="true"><span></span><i>–</i><span></span></div>
      <div part="rail">
        <div part="track"><div part="fill"></div></div>
        ${thumb('lower')}${thumb('upper')}
      </div>
    </div>`,
      `
      .label{margin-bottom:3px}
      .numbers{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 9px;line-height:1.5;
        font-weight:600;font-variant-numeric:tabular-nums}
      .numbers i{font-style:normal;color:var(--grow-muted)}
      [part=rail]{position:relative;min-height:44px;display:grid;align-items:center;
        touch-action:pan-y pinch-zoom;cursor:pointer;user-select:none}
      [part=track]{position:absolute;inset-inline:11px;height:7px;border-radius:10px;background:var(--grow-line);
        box-shadow:inset 0 0 0 1px var(--grow-border)}
      [part=fill]{position:absolute;height:100%;border-radius:inherit;background:var(--grow-accent);
        box-shadow:inset 0 0 0 1px var(--grow-active)}
      .handle{pointer-events:none;position:absolute;inset-block:0;width:22px;display:flex;align-items:center;justify-content:center}
      .handle:focus-within,.handle[data-drag]{z-index:1}
      .handle input{position:absolute;inset:0;width:100%;height:100%;opacity:0}
      .handle i{width:22px;height:22px;border-radius:50%;border:1px solid var(--grow-border);
        background:white;box-shadow:0 1px 3px #0002;transition:transform var(--grow-time-press) var(--grow-ease)}
      .handle input:focus-visible + i{outline:2px solid var(--grow-focus);outline-offset:3px}
      :host(:disabled) [part=rail],:host([readonly]) [part=rail]{cursor:default}
      @media(prefers-reduced-motion:no-preference){.handle[data-drag] i{transform:scale(1.09)}}
      @media(forced-colors:active){
        .handle i{background:Canvas;border:2px solid ButtonText}
        [part=track]{background:ButtonText;forced-color-adjust:none}
        [part=fill]{background:Highlight}
      }
    `
    )
    this._handles = Array.from(this._root.querySelectorAll('input'))
    this._numbers = this._root.querySelectorAll('.numbers span')
    this._fill = this._root.querySelector('[part=fill]')
    this._rail = this._root.querySelector('[part=rail]')
    this._handles.forEach((input, index) => {
      input.addEventListener('input', (e) => {
        e.stopPropagation()
        if (this._locked) return
        this._pair[index] = input.valueAsNumber
        this._dirty = true
        this._sync()
        emit(this, 'input', this._detail())
      })
      input.addEventListener('change', (e) => {
        e.stopPropagation()
        if (!this._locked) emit(this, 'change', this._detail())
      })
    })
    this._rail.addEventListener('pointerdown', (e) => this._begin(e))
    this._rail.addEventListener('pointermove', (e) => this._move(e))
    this._rail.addEventListener('pointerup', (e) => this._finish(e, true))
    this._rail.addEventListener('pointercancel', (e) => this._finish(e, false))
    this._rail.addEventListener('lostpointercapture', (e) => this._finish(e, false))
    this._rail.addEventListener('keydown', (e) => {
      if (this._drag && e.key === 'Escape') {
        e.preventDefault()
        this._finish(null, false)
      }
    })
  }
  get min() {
    return number(this.getAttribute('min'), 0)
  }
  set min(value) {
    setAttr(this, 'min', value)
  }
  get max() {
    return number(this.getAttribute('max'), 100)
  }
  set max(value) {
    setAttr(this, 'max', value)
  }
  get step() {
    const n = number(this.getAttribute('step'), 1)
    return n > 0 ? n : 1
  }
  set step(value) {
    setAttr(this, 'step', value)
  }
  get values() {
    return [...this._pair]
  }
  set values(pair) {
    this.value = pair
  }
  get low() {
    return this._pair[0]
  }
  set low(v) {
    this.value = [Math.min(this.high, number(v, this.min)), this.high]
  }
  get high() {
    return this._pair[1]
  }
  set high(v) {
    this.value = [this.low, Math.max(this.low, number(v, this.max))]
  }
  _detail() {
    return { value: this.value, low: this.low, high: this.high, values: this.values }
  }
  _snap(raw) {
    const { min, max, step } = this
    if (max <= min) return min
    const steps = Math.floor((max - min) / step + 1e-10)
    const index = clamp(Math.round((raw - min) / step), 0, steps)
    return Number((min + step * index).toPrecision(14))
  }
  _attribute(key) {
    if (['min', 'max', 'step'].includes(key)) {
      this._write(this._dirty ? this._pair : this.getAttribute('value'))
    }
  }
  _read() {
    return this._pair.join(',')
  }
  _write(v) {
    this._abort()
    const pair = Array.isArray(v) ? v : String(v ?? '').split(',')
    const a = this._snap(number(pair[0], this.min)),
      b = this._snap(number(pair[1], this.max))
    this._pair = [Math.min(a, b), Math.max(a, b)]
  }
  _problem() {
    if (this.max <= this.min) return [{ customError: true }, '上界必须大于下界']
  }
  _draw() {
    const { min, max, step } = this
    if (this._drag && (this._locked || max <= min)) {
      this._pair = this._drag.origin
      this._abort()
    }
    this._handles.forEach((input, i) => {
      const value = this._pair[i]
      const formatted = this.prefix + value + this.suffix
      input.disabled = this._locked || max <= min
      setAttr(input, 'min', i ? this.low : min)
      setAttr(input, 'max', i ? max : this.high)
      setAttr(input, 'step', step)
      if (input.valueAsNumber !== value) input.value = String(value)
      setAttr(input, 'aria-label', this.getAttribute(i ? 'high-label' : 'low-label') || (i ? '上限' : '下限'))
      setAttr(input, 'aria-valuetext', formatted)
      text(this._numbers[i], formatted)
      const ratio = max > min ? clamp((value - min) / (max - min), 0, 1) : 0
      input.parentElement.style.insetInlineStart = 'calc(' + ratio * 100 + '% - ' + ratio * 22 + 'px)'
      this._fill.style[i ? 'insetInlineEnd' : 'insetInlineStart'] = (i ? 1 - ratio : ratio) * 100 + '%'
    })
  }
  _position(e) {
    const rect = this._rail.getBoundingClientRect()
    const ratio = clamp((e.clientX - rect.left - 11) / Math.max(rect.width - 22, 1), 0, 1)
    return this.min + (this.matches(':dir(rtl)') ? 1 - ratio : ratio) * (this.max - this.min)
  }
  _begin(e) {
    if (this._drag || this._locked || this.min >= this.max || !e.isPrimary || e.button !== 0) return
    e.preventDefault()
    const at = this._position(e)
    const index = at < (this.low + this.high) / 2 ? 0 : 1
    const offset = at - this._pair[index]
    const pixels = (Math.abs(offset) / (this.max - this.min)) * Math.max(1, this._rail.clientWidth - 22)
    this._drag = {
      id: e.pointerId,
      index,
      x: e.clientX,
      y: e.clientY,
      origin: this.values,
      offset: pixels <= 11 ? offset : 0,
      moved: false
    }
    this._handles[index].focus({ preventScroll: true })
    this._handles[index].parentElement.toggleAttribute('data-drag', true)
    try {
      this._rail.setPointerCapture(e.pointerId)
    } catch {
      /* Synthetic pointer. */
    }
  }
  _move(e, last = false) {
    const drag = this._drag
    if (!drag || drag.id !== e.pointerId) return
    if (!drag.moved) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (!last && Math.max(Math.abs(dx), Math.abs(dy)) < 4) return
      if (e.pointerType === 'touch' && Math.abs(dy) > Math.max(4, Math.abs(dx))) {
        this._abort()
        return
      }
      drag.moved = true
    }
    const raw = this._snap(this._position(e) - drag.offset)
    if (drag.origin[0] === drag.origin[1] && this.low === this.high && raw !== this.low) {
      const index = raw < this.low ? 0 : 1
      if (index !== drag.index) {
        this._handles[drag.index].parentElement.removeAttribute('data-drag')
        drag.index = index
        this._handles[index].parentElement.toggleAttribute('data-drag', true)
        this._handles[index].focus({ preventScroll: true })
      }
    }
    const next = drag.index ? Math.max(raw, this.low) : Math.min(raw, this.high)
    if (next === this._pair[drag.index]) return
    this._pair[drag.index] = next
    this._changed(this._detail(), false)
  }
  _finish(e, commit) {
    const drag = this._drag
    if (!drag || (e && drag.id !== e.pointerId)) return
    if (commit) this._move(e, true)
    if (!this._drag) return
    this._abort()
    if (drag.origin.join(',') === this.value) return
    if (commit) emit(this, 'change', this._detail())
    else {
      this._pair = drag.origin
      this._changed(this._detail(), false)
    }
  }
  _abort() {
    const drag = this._drag
    if (!drag) return
    this._drag = null
    this._handles[drag.index].parentElement.removeAttribute('data-drag')
    if (this._rail.hasPointerCapture(drag.id)) this._rail.releasePointerCapture(drag.id)
  }
  disconnectedCallback() {
    this._finish(null, false)
  }
  focus(options) {
    this._handles[0].focus(options)
  }
}
reflect(GrowRange, ['prefix', 'suffix'])
define('grow-range', GrowRange)

const hex = (value) => {
  const raw = String(value ?? '')
    .trim()
    .replace(/^#/, '')
    .toUpperCase()
  if (!/^(?:[0-9A-F]{3}|[0-9A-F]{6})$/.test(raw)) return ''
  return '#' + (raw.length === 3 ? raw.replace(/./g, '$&$&') : raw)
}
const list = (value) => {
  if (Array.isArray(value)) return value
  if (!value) return []
  if (!String(value).trim().startsWith('['))
    return String(value)
      .split(',')
      .map((item) => item.trim())
  try {
    const data = JSON.parse(value)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}
const defaults = ['#39E6BE', '#56AEFF', '#A38BFA', '#FF818B', '#FFB648', '#121920']
const copyPath = 'M8 8h13v13H8zM16 5V3H3v13h2'
const editing = (e) => e.isComposing || e.keyCode === 229

export class GrowColorPicker extends Picker {
  static observedAttributes = [...common, 'presets']
  _colors = defaults
  _revision = 0
  constructor() {
    super(
      '颜色',
      `
      <div class="frame" part="frame">
        <label part="swatch"><input type="color" aria-label="系统取色器"></label>
        <input ${control} class="text" type="text" spellcheck="false" autocomplete="off"
          autocapitalize="characters" placeholder="#RRGGBB" value="#39E6BE">
        ${action('copy', '复制 HEX', copyPath)}
      </div>
      <div part="presets" role="group" aria-label="预设颜色"></div>
      <span class="muted" part="status" role="status"></span>`,
      `
      .text{font:550 16px/1.5 ui-monospace,monospace;padding-inline:4px}
      [part=swatch],.chip{width:44px;height:44px;position:relative;display:grid;place-items:center}
      [part=swatch] input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
      [part=swatch]::before,.chip::before{content:"";display:block;width:26px;height:26px;border-radius:8px;
        background:var(--color,transparent);box-shadow:inset 0 0 0 1px #0002,0 0 0 1px #fff3;forced-color-adjust:none}
      [part=swatch]:focus-within::before{outline:2px solid var(--grow-focus);outline-offset:2px}
      [part=copy]{color:var(--grow-muted)}
      [part=presets]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(36px,100%),1fr));margin-top:5px}
      .chip{width:100%;max-width:44px;min-width:0}
      .chip::before{border-radius:50%;transition:transform var(--grow-time-move) var(--grow-spring)}
      .chip[aria-pressed=true]::before{outline:2px solid var(--grow-focus);outline-offset:2px}
      @media(prefers-reduced-motion:no-preference){.chip[aria-pressed=true]::before{transform:scale(.85)}}
      [part=status]:empty{display:none}
    `
    )
    this._swatch = this._root.querySelector('[part=swatch]')
    this._native = this._swatch.firstElementChild
    this._copy = this._root.querySelector('[part=copy]')
    this._buttons = this._root.querySelector('[part=presets]')
    this._status = this._root.querySelector('[part=status]')
    this._copy.addEventListener('click', () => this.copy())
    this._buttons.addEventListener('click', (e) => {
      const next = e.target.closest('button')?.dataset.color
      if (this._locked || !next) return
      const prior = this.value
      this._write(next)
      if (prior !== next) this._changed({ value: next })
      else this._sync()
    })
    for (const source of [this._native, this._control]) {
      for (const type of ['input', 'change'])
        source.addEventListener(type, (e) => {
          this._dirty = true
          if (source === this._native) this._write(source.value)
          if (type === 'change') {
            this._attempted = true
            if (this.value) this._control.value = this.value
          }
          this._sync()
          if (!e.composed) emit(this, type, { value: this.value })
        })
    }
    this._control.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !editing(e)) {
        e.preventDefault()
        this._control.blur()
        this.focus()
      }
    })
  }
  get presets() {
    return [...this._colors]
  }
  set presets(values) {
    this._colors = values == null ? defaults : Array.from(new Set(list(values).map(hex).filter(Boolean)))
    this._painted = null
    this._draw()
  }
  _attribute(key, value) {
    if (key === 'presets') this.presets = value
  }
  _write(value) {
    this._control.value = value == null ? defaults[0] : hex(value) || String(value)
  }
  _read() {
    return hex(this._control.value)
  }
  _problem() {
    if (this._control.value && !this.value)
      return [{ patternMismatch: true }, '请输入 3 位或 6 位十六进制颜色']
    return super._problem()
  }
  _draw() {
    const color = this.value
    if (this._last !== color) {
      this._revision++
      this._last = color
      clearTimeout(this._timer)
      text(this._status, '')
    }
    this._swatch.style.setProperty('--color', color || 'transparent')
    if (color && this._native.value.toUpperCase() !== color) this._native.value = color
    this._native.disabled = this._locked
    this._copy.disabled = this._blocked || !color
    if (this._painted !== this._colors) {
      this._painted = this._colors
      this._buttons.hidden = !this._colors.length
      this._buttons.replaceChildren(
        ...this._colors.map((value) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'chip'
          button.part.add('preset')
          button.setAttribute('aria-label', value)
          button.title = value
          button.dataset.color = value
          button.style.setProperty('--color', value)
          return button
        })
      )
    }
    for (const item of this._buttons.children) {
      item.disabled = this._locked
      setAttr(item, 'aria-pressed', String(item.dataset.color === color))
    }
  }
  async copy() {
    const value = this.value
    if (this._blocked || !value) return false
    const revision = ++this._revision
    clearTimeout(this._timer)
    try {
      await navigator.clipboard.writeText(value)
      if (this._revision === revision && this.isConnected) {
        text(this._status, '已复制 ' + value)
        this._timer = setTimeout(() => text(this._status, ''), 1800)
        emit(this, 'grow-copy', { value, code: value })
      }
      return true
    } catch {
      if (this._revision === revision && this.isConnected) {
        this._control.value = value
        this._control.select()
        text(this._status, '已选中色值，请用系统复制命令')
      }
      return false
    }
  }
  disconnectedCallback() {
    this._revision++
    clearTimeout(this._timer)
    text(this._status, '')
  }
}
define('grow-color-picker', GrowColorPicker)

const inputAttrs = [
  ...common,
  'placeholder',
  'minlength',
  'maxlength',
  'pattern',
  'autocomplete',
  'inputmode'
]
class TextPicker extends Picker {
  get minLength() {
    return this._control.minLength
  }
  set minLength(v) {
    setAttr(this, 'minlength', v)
  }
  get maxLength() {
    return this._control.maxLength
  }
  set maxLength(v) {
    setAttr(this, 'maxlength', v)
  }
  select() {
    this._control.select()
  }
  _edit() {}
  _bind() {
    const c = this._control
    c.addEventListener('compositionstart', () => {
      this._composing = true
    })
    c.addEventListener('compositionend', () => {
      this._composing = false
      this._sync()
      this._edit()
    })
    c.addEventListener('input', (e) => {
      this._committed = undefined
      this._dirty = true
      this._sync()
      if (!this._composing && !editing(e)) this._edit()
      if (!e.composed) emit(this, 'input')
    })
    c.addEventListener('change', (e) => {
      // Some engines send another native change on blur after a list selection.
      if (this._committed === this.value) {
        this._committed = undefined
        e.stopPropagation()
        return
      }
      this._sync()
      if (!e.composed) emit(this, 'change')
    })
    c.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.repeat || this._composing || editing(e) || !this.form) return
      const form = this.form
      setTimeout(() => {
        if (e.defaultPrevented || !this.isConnected || this.form !== form || this._blocked) return
        const entries = Array.from(form.elements)
        const submit = entries.find(
          (el) => el.type === 'submit' || el.matches('grow-button[type="submit"]:not([href])')
        )
        if (submit) submit.click()
        else if (
          entries.filter((el) =>
            el.matches('grow-input,grow-password,grow-autocomplete,input:not([type=hidden])')
          ).length === 1
        )
          form.requestSubmit()
      })
    })
  }
}
reflect(TextPicker, ['placeholder', 'autocomplete', 'pattern'])

const eye = 'M2 12C5 6 9 4 12 4s7 2 10 8c-3 6-7 8-10 8S5 18 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
export class GrowPassword extends TextPicker {
  static observedAttributes = [...inputAttrs, 'strength']
  constructor() {
    super(
      '密码',
      `
      <div class="frame" part="frame">
        <input ${control} type="password" class="text" autocomplete="current-password">
        ${action('toggle', '显示密码', eye)}
      </div>
      <div part="strength" role="meter" aria-label="密码强度提示" aria-valuemin="0" aria-valuemax="4" hidden>
        <i></i><i></i><i></i><i></i><span class="muted"></span>
      </div>`,
      `
      [part=toggle]{color:var(--grow-muted)}
      [part=strength]{display:flex;align-items:center;gap:4px;min-height:24px;margin-top:4px}
      [part=strength] i{height:4px;flex:1;border-radius:4px;background:var(--grow-line);
        transition:background-color var(--grow-time-color)}
      [part=strength] i[data-on]{background:var(--grow-active)}
      [aria-valuenow="1"] i[data-on]{background:var(--grow-danger)}
      [part=strength] span{margin-inline-start:6px}
      input::-ms-reveal{display:none}
      @media(forced-colors:active){[part=strength] i[data-on]{background:Highlight;forced-color-adjust:none}}
    `
    )
    this._toggle = this._root.querySelector('[part=toggle]')
    this._meter = this._root.querySelector('[part=strength]')
    this._toggle.addEventListener('mousedown', (e) => e.preventDefault())
    this._toggle.addEventListener('click', () => {
      if (this._blocked) return
      this.visible = !this.visible
      emit(this, 'grow-visibility', { visible: this.visible })
    })
    this._bind()
  }
  get visible() {
    return this._control.type === 'text'
  }
  set visible(on) {
    const c = this._control
    const enabled = !!on && !this._blocked
    if (enabled === this.visible) return
    const { selectionStart, selectionEnd, selectionDirection } = c
    c.type = enabled ? 'text' : 'password'
    c.setSelectionRange(selectionStart, selectionEnd, selectionDirection)
    this._toggle.setAttribute('aria-label', enabled ? '隐藏密码' : '显示密码')
    this._toggle.querySelector('path').setAttribute('d', enabled ? eye + ' M3 3l18 18' : eye)
  }
  get score() {
    const chars = Array.from(this.value)
    if (!chars.length) return 0
    const length = chars.length
    const variation = new Set(chars).size
    return Math.min(
      1 + (length >= 8) + (length >= 12) + (length >= 16),
      variation >= 8 ? 4 : variation >= 5 ? 3 : variation >= 3 ? 2 : 1
    )
  }
  _store() {
    this._form.setFormValue(this.value, null)
  }
  _draw() {
    if (this._blocked) this.visible = false
    this._toggle.disabled = this._blocked
    this._meter.hidden = !this.strength
    if (!this.strength) return
    const score = this.score
    const phrase = ['等待输入', '偏弱', '一般', '较好', '较高'][score]
    setAttr(this._meter, 'aria-valuenow', String(score))
    setAttr(this._meter, 'aria-valuetext', phrase)
    this._meter.querySelectorAll('i').forEach((bar, i) => bar.toggleAttribute('data-on', i < score))
    text(this._meter.lastElementChild, phrase)
  }
  disconnectedCallback() {
    this.visible = false
  }
  formResetCallback() {
    this.visible = false
    super.formResetCallback()
  }
}
reflect(GrowPassword, [], ['strength'])
define('grow-password', GrowPassword)

const normalize = (str) => String(str).normalize('NFKC').toLocaleLowerCase()

export class GrowAutocomplete extends TextPicker {
  static observedAttributes = [...inputAttrs, 'options', 'limit', 'clearable', 'empty-text']
  _source = null
  _items = []
  _filtered = []
  _index = -1
  _watch = new MutationObserver(() => {
    if (this._source == null) this._readOptions()
  })

  constructor() {
    super(
      '输入或选择',
      `
      <div class="frame" part="frame">
        <input ${control} class="text" type="text" autocomplete="off" role="combobox"
          aria-autocomplete="list" aria-expanded="false" aria-controls="suggestions">
        ${action('clear', '清空输入', 'M5 5l14 14M19 5L5 19')}
      </div>
      <div popover="manual" hidden>
        <div part="panel">
          <div role="listbox" id="suggestions" aria-label="候选项"></div>
          <div role="status" class="muted" part="empty" hidden></div>
        </div>
      </div>`,
      floatingCSS +
        `
        [part=clear]{color:var(--grow-muted)}
        [part=panel]{width:100%;padding:5px}
        [role=option]{display:flex;flex-direction:column;justify-content:center;padding:9px 11px;
          gap:2px;min-height:44px;cursor:pointer;border-radius:10px;line-height:1.4;overflow-wrap:anywhere;
          touch-action:manipulation}
        [role=option][aria-selected=true]{background:color-mix(in srgb,var(--grow-active) 12%,var(--grow-surface))}
        [role=option][aria-disabled=true]{cursor:not-allowed;opacity:.53}
        [part=empty]{padding:12px 10px;line-height:1.55}
        @media(forced-colors:active){[role=option][aria-selected=true]{outline:2px solid Highlight;outline-offset:-2px}}
      `
    )
    this._layer = this._root.querySelector('[popover]')
    this._panel = this._root.querySelector('[part=panel]')
    this._list = this._root.getElementById('suggestions')
    this._empty = this._root.querySelector('[part=empty]')
    this._frame = this._root.querySelector('.frame')
    this._clear = this._root.querySelector('[part=clear]')
    const c = this._control
    this._bind()
    c.addEventListener('focus', () => {
      if (!this._quiet) this.show()
    })
    c.addEventListener('click', () => {
      if (!this.open) this.show()
    })
    c.addEventListener('blur', () => {
      queueMicrotask(() => {
        if (!this._root.activeElement) this.hide()
      })
    })
    c.addEventListener('compositionstart', () => this.hide())
    c.addEventListener('keydown', (e) => this._key(e))
    this._clear.addEventListener('mousedown', (e) => e.preventDefault())
    this._clear.addEventListener('click', () => {
      if (!this.value || this._locked) return
      this._write('')
      this._committed = ''
      this._changed({ value: '' })
      this.focus()
      this.show()
    })
    this._layer.addEventListener('mousedown', (e) => e.preventDefault())
    this._list.addEventListener('click', (e) => {
      const option = e.target.closest('[role=option]')
      if (option) this._choose(+option.dataset.index)
    })
    this._list.addEventListener('pointermove', (e) => {
      const option = e.target.closest('[role=option]')
      if (option && e.pointerType !== 'touch' && !this._filtered[+option.dataset.index]?.disabled)
        this._highlight(+option.dataset.index, false)
    })
  }
  connectedCallback() {
    this._watch.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['label', 'value', 'disabled']
    })
    super.connectedCallback()
    this._readOptions()
  }
  disconnectedCallback() {
    this._watch.disconnect()
    this._composing = false
    this.hide()
  }
  _attribute(key, v) {
    if (key === 'options') this.options = v
    else super._attribute(key, v)
  }
  get options() {
    return this._items.map((item) => ({ ...item }))
  }
  set options(v) {
    this._source = v == null ? null : list(v)
    this._readOptions()
  }
  get limit() {
    return clamp(Math.trunc(number(this.getAttribute('limit'), 8)), 1, 100)
  }
  set limit(value) {
    setAttr(this, 'limit', value)
  }
  get open() {
    return !!this._dispose
  }
  set open(value) {
    if (value) this.show()
    else this.hide()
  }
  _readOptions() {
    const items = this._source ?? Array.from(this.querySelectorAll('option'))
    this._items = items
      .map((item) => {
        if (typeof item === 'string') return { value: item, label: item, description: '', disabled: false }
        const value = String(item?.value ?? item?.label ?? '')
        return {
          value,
          label: String(item?.label || value),
          description: String(item?.description ?? ''),
          disabled: !!item?.disabled
        }
      })
      .filter((item) => item.value)
    if (this.open) this._filter()
  }
  _draw() {
    this._clear.hidden = !this.clearable || this._locked || !this.value
    if (this._locked) this.hide()
  }
  _write(value) {
    super._write(value)
    if (this.open) this._filter()
  }
  _edit() {
    if (this._root.activeElement === this._control) this.show()
  }
  _filter() {
    this._highlight(-1, false)
    const words = normalize(this.value).trim().split(/\s+/)
    this._filtered = this._items
      .filter((item) => {
        const target = normalize([item.value, item.label, item.description].join(' '))
        return words.every((word) => target.includes(word))
      })
      .slice(0, this.limit)
    this._list.replaceChildren(
      ...this._filtered.map((item, i) => {
        const node = document.createElement('div')
        node.id = 'suggestion-' + i
        node.dataset.index = String(i)
        node.part.add('option')
        node.setAttribute('role', 'option')
        node.setAttribute('aria-selected', 'false')
        if (item.disabled) node.setAttribute('aria-disabled', 'true')
        const label = document.createElement('span')
        label.textContent = item.label
        node.append(label)
        if (item.description) {
          const note = document.createElement('small')
          note.className = 'muted'
          note.textContent = item.description
          node.append(note)
        }
        return node
      })
    )
    this._empty.hidden = !!this._filtered.length
    text(
      this._empty,
      this._filtered.length ? '' : this.getAttribute('empty-text') || '没有匹配项，可保留当前输入'
    )
    this._panel.scrollTop = 0
    if (this.open) this._layout()
  }
  _layout() {
    const rect = this._frame.getBoundingClientRect()
    const area = bounds(this)
    const width = Math.min(area.width, Math.max(180, rect.width))
    this._layer.style.width = width + 'px'
    const placement = basePlacement(
      rect,
      area,
      width,
      Math.min(312, this._panel.scrollHeight + 2),
      this.matches(':dir(rtl)')
    )
    this._panel.dataset.side = placement.up ? 'top' : 'bottom'
    this._panel.style.maxHeight = Math.min(312, placement.heightMax) + 'px'
    this._layer.style.left = placement.x + 'px'
    this._layer.style.top = placement.y + 'px'
  }
  show() {
    if (!this.isConnected || this._locked || this._composing) return
    this._filter()
    if (this.open) return
    setAttr(this._control, 'aria-expanded', 'true')
    this._dispose = watchLayer(
      this,
      this._frame,
      this._layer,
      () => this._layout(),
      () => this.hide()
    )
    emit(this, 'grow-open')
  }
  hide() {
    if (!this._dispose) return
    const dispose = this._dispose
    this._dispose = null
    dispose()
    this._highlight(-1, false)
    setAttr(this._control, 'aria-expanded', 'false')
    emit(this, 'grow-close')
  }
  _highlight(index, scroll = true) {
    if (index === this._index) return
    this._list.children[this._index]?.setAttribute('aria-selected', 'false')
    this._index = index
    const item = this._list.children[index]
    setAttr(this._control, 'aria-activedescendant', item?.id)
    if (!item) return
    item.setAttribute('aria-selected', 'true')
    if (scroll) {
      const panel = this._panel
      if (item.offsetTop < panel.scrollTop) panel.scrollTop = item.offsetTop
      else if (item.offsetTop + item.offsetHeight > panel.scrollTop + panel.clientHeight)
        panel.scrollTop = item.offsetTop + item.offsetHeight - panel.clientHeight
    }
  }
  _key(e) {
    if (this._locked || this._composing || editing(e) || e.defaultPrevented) return
    if (e.key === 'Tab') {
      this.hide()
      return
    }
    if (e.key === 'Enter' && this.open) {
      if (this._index !== -1) {
        e.preventDefault()
        this._choose(this._index)
      } else this.hide()
      return
    }
    if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    if (!this.open) this.show()
    const enabled = this._filtered.map((_, i) => i).filter((i) => !this._filtered[i].disabled)
    if (!enabled.length) return
    const current = enabled.indexOf(this._index)
    const direction = e.key === 'ArrowDown' ? 1 : -1
    const next =
      current === -1
        ? direction === 1
          ? 0
          : enabled.length - 1
        : (current + direction + enabled.length) % enabled.length
    this._highlight(enabled[next])
  }
  _choose(index) {
    const item = this._filtered[index]
    if (!item || item.disabled || this._locked) return
    const changed = this.value !== item.value
    this.hide()
    this._control.value = item.value
    this._quiet = true
    this.focus({ preventScroll: true })
    this._quiet = false
    if (changed) {
      this._committed = this.value
      this._changed({ value: this.value })
    }
    emit(this, 'grow-select', { value: this.value, option: { ...item } })
  }
  clear() {
    this.value = ''
  }
  formResetCallback() {
    this.hide()
    super.formResetCallback()
  }
}
reflect(GrowAutocomplete, [], ['clearable'])
define('grow-autocomplete', GrowAutocomplete)
