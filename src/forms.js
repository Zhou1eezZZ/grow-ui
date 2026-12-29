import { svg } from '../icons/internal.js'
import { plus as add, close, search, minus } from '../icons/paths/core.js'
import { calendar, star as rating } from '../icons/paths/more.js'
import { upload } from '../icons/paths/ui.js'
import { define, emit, mount, bindLanguage, message as msg, validation } from './core.js'
import { fieldActions, fieldFrame } from './field-frame.js'
import { basePlacement, bounds, clamp, floatingCSS, watchLayer } from './anchor.js'
import { calendarTag, calendarSelection, GrowCalendar, day, iso } from './calendar.js'

// forms.js is also usable as a standalone bundle; pickers remains the public owner.
define(calendarTag, GrowCalendar)

const baseAttrs = ['name', 'value', 'disabled', 'required', 'label', 'aria-label', 'hint', 'error']
const editable = [...baseAttrs, 'readonly']
const limits = ['min', 'max', 'step']
const textAttrs = ['placeholder', 'autocomplete', 'minlength', 'maxlength', 'inputmode']
const frame = `
  :host{display:block;min-inline-size:0;max-inline-size:100%;font-size:14px;line-height:1.45;
    color:var(--grow-fg);--_focus:var(--grow-focus)}
  :host(:disabled){opacity:.55;cursor:not-allowed}
  .heading{display:block;width:fit-content;max-width:100%;font-weight:550;margin-block-end:7px;overflow-wrap:anywhere}
  .meta{display:flex;align-items:baseline;gap:8px;min-height:1.45em;margin-top:5px;
    color:var(--grow-muted);font-size:13px;overflow-wrap:anywhere}
  #count{margin-inline-start:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
  [aria-invalid=true]{--_focus:var(--grow-danger)}
  #help[data-error]{color:var(--grow-danger)}
  ${fieldFrame}
  :host(:disabled) .frame{background-color:var(--grow-soft)}
  .text{display:block;min-width:0;flex:1;width:100%;height:2.75em;padding:0 12px;
    font-size:16px;line-height:1.4;background:none;border:0;outline:none;caret-color:var(--_focus)}
  .text::placeholder{color:var(--grow-muted);opacity:1}
  button{display:inline-flex;flex:none;align-items:center;justify-content:center;gap:6px;
    font-weight:550;cursor:pointer;border:0;background:none;border-radius:10px;
    padding:0;min-height:44px;min-width:44px;touch-action:manipulation;user-select:none;
    transition:background-color var(--grow-time-color)}
  button:focus-visible{outline-offset:-3px}
  button:disabled{opacity:.45}
  button:disabled,input:disabled,textarea:disabled{cursor:not-allowed}
  svg{pointer-events:none;flex:none}
  ${fieldActions}
  @media(forced-colors:active){.frame{border-color:ButtonText}.frame:has(.text:focus-visible){outline-color:Highlight}}
`

// Only constant paths and copy enter the templates. User content always uses native values or textContent.
const plus = svg(add, 19)
const remove = svg(close, 19)
const clearButton = `<button type="button" part="clear" aria-label="清空" hidden>${remove}</button>`
const native = 'id="field" part="control" aria-describedby="help"'
const input = (type, extra = '') => `<input ${native} type="${type}" ${extra}>`
const box = (content) => `<div class="frame" part="frame">${content}</div>`
const text = (node, value) => {
  if (node.textContent !== value) node.textContent = value
}
const number = (raw, fallback, max = Number.MAX_SAFE_INTEGER) => {
  const n = Math.floor(Number(raw))
  return n > 0 && Number.isFinite(n) ? Math.min(n, max) : fallback
}
const composing = (e, el) => e.isComposing || e.keyCode === 229 || el._composing
function reflect(Type, strings, booleans = []) {
  for (const key of [...strings, ...booleans]) {
    const flag = booleans.includes(key),
      attr = key.toLowerCase()
    Object.defineProperty(Type.prototype, key, {
      configurable: true,
      get() {
        return flag ? this.hasAttribute(attr) : (this.getAttribute(attr) ?? '')
      },
      set(value) {
        if (flag) this.toggleAttribute(attr, !!value)
        else if (value == null) this.removeAttribute(attr)
        else this.setAttribute(attr, value)
      }
    })
  }
}

// One form participant per field. Editing a draft and committing a form value
// are separate operations for tags, radios and ratings.
class FormField extends HTMLElement {
  static formAssociated = true
  _dirty = false
  _formDisabled = false
  _attempted = false
  _composing = false
  _feedback = ''

  constructor(fallback, content, style = '') {
    super()
    this._internals = this.attachInternals()
    this._fallback = fallback
    const root = mount(
      this,
      `
      <label class="heading" for="field" part="label" hidden></label>
      ${content}
      <div class="meta" hidden>
        <span id="help" part="hint" aria-live="polite"></span>
        <span id="count" part="counter"></span>
      </div>`,
      frame + style
    )
    this._control = root.getElementById('field')
    this._caption = root.querySelector('.heading')
    this._help = root.getElementById('help')
    this._count = root.getElementById('count')
    const c = this._control
    if (!c.matches('input,textarea')) this._caption.addEventListener('click', () => this.focus())
    this.addEventListener('click', (e) => {
      if (e.composedPath()[0] === this && !e.defaultPrevented) this.focus()
    })
    this.addEventListener('invalid', () => {
      this._attempted = true
      this._validate()
    })
    c.addEventListener('compositionstart', () => {
      this._composing = true
    })
    c.addEventListener('compositionend', () => {
      this._composing = false
      this._composed()
    })
    c.addEventListener('blur', () => {
      this._composing = false
    })
  }

  _nativeEvents() {
    const handle = (event) => {
      this._dirty = true
      this._edit(event)
      this._sync()
      // InputEvent already crosses the boundary. Retain its native IME metadata.
      if (!event.composed) emit(this, event.type)
      this._afterEdit(event)
    }
    this._control.addEventListener('input', handle)
    this._control.addEventListener('change', handle)
  }

  _edit() {}
  _afterEdit() {}
  _composed() {}
  _draw() {}
  _write(value) {
    this._control.value = value ?? ''
  }
  _read() {
    return this._control.value
  }
  _store() {
    this._internals.setFormValue(this.value)
  }
  _problem() {
    const c = this._control
    if (c.willValidate && !c.validity.valid) return [c.validity, validation(this, c)]
  }
  _validate() {
    const issue = this.error ? [{ customError: true }, this.error] : this._problem()
    if (issue && !this._blocked && !this.readOnly)
      this._internals.setValidity(issue[0], issue[1], this._control)
    else this._internals.setValidity({})
    const message = this.error || (this._attempted && issue?.[1]) || ''
    const help = message || (this._feedback && msg(this, this._feedback, this.max)) || this.hint
    text(this._help, help)
    this._help.toggleAttribute('data-error', !!message)
    this._help.parentElement.hidden = !help && !this._count.textContent
    if (message) this._control.setAttribute('aria-invalid', 'true')
    else this._control.removeAttribute('aria-invalid')
  }
  _sync() {
    this._draw()
    this._store()
    this._validate()
  }
  _commit() {
    this._sync()
    emit(this, 'input')
    emit(this, 'change')
  }
  _configure() {
    const c = this._control
    text(this._caption, this.label)
    this._caption.hidden = !this.label
    const name =
      this.getAttribute('aria-label') ||
      this.label ||
      Array.from(this.labels ?? [], (l) => l.textContent.trim())
        .join(' ')
        .trim() ||
      msg(this, this._fallback)
    c.setAttribute('aria-label', name)
    if (c.matches('input,textarea')) {
      c.disabled = this._blocked
      c.required = this.required
      c.readOnly = !!this.readOnly
    } else {
      c.setAttribute('aria-required', String(this.required))
      c.setAttribute('aria-disabled', String(this._blocked))
    }
  }
  _attribute(key, value) {
    if (textAttrs.includes(key) || limits.includes(key) || key === 'accept') {
      if (value === null) this._control.removeAttribute(key)
      else this._control.setAttribute(key, value)
    }
  }
  attributeChangedCallback(key, previous, value) {
    if (value === previous) return
    if (key === 'value') {
      this._dirty = false
      this._write(value)
    } else this._attribute(key, value)
    this._configure()
    this._sync()
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
  connectedCallback() {
    bindLanguage(this, () => {
      this._configure()
      this._sync()
    })
    // Lazy registration can leave property assignments on the pre-upgrade node.
    for (const key of [
      'disabled',
      'required',
      'label',
      'name',
      'hint',
      'error',
      'readOnly',
      'max',
      'min',
      'step',
      'rows',
      'maxRows',
      'length',
      'multiple',
      'value',
      'valueAsNumber',
      'valueAsDate',
      'values',
      'files'
    ]) {
      if (!Object.hasOwn(this, key)) continue
      const value = this[key]
      delete this[key]
      this[key] = value
    }
    this._configure()
    this._sync()
  }
  formDisabledCallback(disabled) {
    this._formDisabled = disabled
    this._configure()
    this._sync()
  }
  formResetCallback() {
    this._attempted = this._composing = this._dirty = false
    this._feedback = ''
    this._write(this.getAttribute('value'))
    this._sync()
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
  set value(v) {
    this._dirty = true
    this._write(v)
    this._sync()
  }
  get form() {
    return this._internals.form
  }
  get labels() {
    return this._internals.labels
  }
  get validity() {
    return this._internals.validity
  }
  get validationMessage() {
    return this._internals.validationMessage
  }
  get willValidate() {
    return this._internals.willValidate
  }
  checkValidity() {
    return this._internals.checkValidity()
  }
  reportValidity() {
    return this._internals.reportValidity()
  }
  setCustomValidity(value) {
    this.error = value
  }
  focus(options) {
    if (!this._blocked) this._control.focus(options)
  }
  blur() {
    this.shadowRoot.activeElement?.blur()
  }
}
reflect(FormField, ['name', 'label', 'hint', 'error'], ['required', 'disabled'])

class Editable extends FormField {}
reflect(Editable, [], ['readOnly'])
class TextField extends Editable {
  select() {
    this._control.select()
  }
  get maxLength() {
    return this._control.maxLength
  }
  set maxLength(n) {
    this.setAttribute('maxlength', n)
  }
  get minLength() {
    return this._control.minLength
  }
  set minLength(n) {
    this.setAttribute('minlength', n)
  }
}
reflect(TextField, ['placeholder', 'autocomplete'])

export class GrowTextarea extends TextField {
  static observedAttributes = [...editable, ...textAttrs, 'rows', 'max-rows', 'autosize', 'count']
  _width = 0
  _resize = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === this._width) return
    this._width = entry.contentRect.width
    this._fit()
  })

  constructor() {
    super(
      '内容',
      box(`<textarea ${native} class="text"></textarea>`),
      `
      .frame{padding:10px 12px}
      textarea.text{height:auto;line-height:1.55;padding:0;resize:vertical;display:block;overflow-wrap:anywhere}
      :host([autosize]) textarea{resize:none}
    `
    )
    this._nativeEvents()
  }
  get rows() {
    return number(this.getAttribute('rows'), 3, 100)
  }
  set rows(v) {
    this.setAttribute('rows', v)
  }
  get maxRows() {
    return Math.max(this.rows, number(this.getAttribute('max-rows'), 8, 100))
  }
  set maxRows(v) {
    this.setAttribute('max-rows', v)
  }
  _configure() {
    super._configure()
    this._control.rows = this.rows
    this._resize.disconnect()
    if (this.isConnected && this.autosize) this._resize.observe(this)
    if (!this.autosize) {
      this._control.style.height = ''
      this._control.style.overflowY = ''
    }
  }
  _fit() {
    const c = this._control
    if (!this.autosize || !this.isConnected || !c.clientWidth) return
    const line = parseFloat(getComputedStyle(c).lineHeight)
    const previous = c.scrollTop
    c.style.height = '0px'
    const limit = line * this.maxRows
    const height = Math.max(this.rows * line, Math.min(limit, c.scrollHeight))
    c.style.height = height + 'px'
    c.style.overflowY = c.scrollHeight > height + 1 ? 'auto' : 'hidden'
    if (previous) c.scrollTop = previous
  }
  _draw() {
    this._fit()
    const total = this.maxLength
    text(
      this._count,
      this.count || total >= 0 ? String(this.value.length) + (total >= 0 ? ' / ' + total : '') : ''
    )
  }
  disconnectedCallback() {
    bindLanguage(this)
    this._resize.disconnect()
  }
}
reflect(GrowTextarea, [], ['autosize', 'count'])

export class GrowSearch extends TextField {
  static observedAttributes = [...editable, ...textAttrs]
  constructor() {
    super(
      '搜索',
      box(
        input('search', 'class="text" enterkeyhint="search"') +
          clearButton +
          `<button type="button" part="search" aria-label="搜索">${svg(search, 19)}</button>`
      ),
      `
        input::-webkit-search-cancel-button{appearance:none;display:none}
        [part=search]{color:var(--grow-focus)}
        [part=clear]{color:var(--grow-muted)}
      `
    )
    this._nativeEvents()
    const c = this._control
    this._clear = this.shadowRoot.querySelector('[part=clear]')
    this._search = this.shadowRoot.querySelector('[part=search]')
    this._clear.setAttribute('aria-label', '清空搜索')
    this._clear.addEventListener('mousedown', (e) => e.preventDefault())
    this._clear.addEventListener('click', () => this.clear())
    this._search.addEventListener('click', () => this.search())
    c.addEventListener('search', (e) => e.stopPropagation())
    c.addEventListener('keydown', (e) => {
      if (composing(e, this) || e.defaultPrevented || e.repeat) return
      if (e.key === 'Enter') {
        e.preventDefault()
        this.search()
      }
      if (e.key === 'Escape' && this.value && !this._locked) {
        e.preventDefault()
        e.stopPropagation()
        this.clear()
      }
    })
  }
  _draw() {
    this._clear.hidden = !this.value || this._locked
    this._search.disabled = this._blocked
  }
  clear() {
    if (!this.value || this._locked) return
    this._write('')
    this._commit()
    this.focus()
    emit(this, 'clear')
  }
  search() {
    if (!this._blocked && !this._composing && this.reportValidity())
      emit(this, 'search', { value: this.value })
  }
}

class Numeric extends Editable {
  get valueAsNumber() {
    return this._control.valueAsNumber
  }
  set valueAsNumber(value) {
    this._dirty = true
    this._control.valueAsNumber = value
    this._bound?.()
    this._sync()
  }
  stepUp(count = 1) {
    this._dirty = true
    this._control.stepUp(count)
    this._sync()
  }
  stepDown(count = 1) {
    this._dirty = true
    this._control.stepDown(count)
    this._sync()
  }
}
reflect(Numeric, limits)

export class GrowStepper extends Numeric {
  static observedAttributes = [...editable, ...limits]
  constructor() {
    super(
      '数量',
      box(`
      <button type="button" part="decrement" aria-label="减少数量">${svg(minus, 19)}</button>
      ${input('number', 'class="text" inputmode="decimal" min="0" step="1" value="1"')}
      <button type="button" part="increment" aria-label="增加数量">${plus}</button>`),
      `
        .frame{max-width:100%;width:var(--grow-stepper-width,178px)}
        input.text{appearance:textfield;padding:0 2px;text-align:center;font-variant-numeric:tabular-nums}
        input::-webkit-inner-spin-button,input::-webkit-outer-spin-button{appearance:none}
        button:enabled{color:var(--grow-focus)}
      `
    )
    this._nativeEvents()
    this._minus = this.shadowRoot.querySelector('[part=decrement]')
    this._plus = this.shadowRoot.querySelector('[part=increment]')
    const act = (direction) => {
      if (this._locked) return
      this._dirty = true
      const initial = this.value
      this._control.stepUp(direction)
      if (this.value !== initial) this._commit()
    }
    this._minus.addEventListener('click', () => act(-1))
    this._plus.addEventListener('click', () => act(1))
  }
  _attribute(key, value) {
    if (key === 'min') this._control.min = value ?? '0'
    else if (key === 'step') this._control.step = Number(value) > 0 ? value : '1'
    else super._attribute(key, value)
    // Initial bounds can arrive after value during markup upgrade.
    if (limits.includes(key)) {
      if (!this._dirty) this._control.value = this.getAttribute('value') ?? '1'
      this._bound()
    }
  }
  _write(v) {
    this._control.value = v ?? '1'
    this._bound()
  }
  _bound() {
    const c = this._control
    if (c.validity.rangeOverflow) {
      c.value = c.max
      if (c.validity.stepMismatch) c.stepDown()
    } else if (c.validity.rangeUnderflow) c.value = c.min
  }
  _edit(e) {
    if (e.type === 'change') this._bound()
  }
  _draw() {
    const c = this._control,
      value = c.valueAsNumber
    this._minus.disabled = this._locked || value <= Number(c.min)
    const max = Number(c.max)
    const epsilon = Number.EPSILON * Math.max(1, Math.abs(max), Math.abs(value)) * 4
    this._plus.disabled =
      this._locked ||
      (c.max !== '' && (value >= max || (!c.validity.stepMismatch && value + Number(c.step) > max + epsilon)))
  }
}

class Picker extends Numeric {
  static observedAttributes = [...editable, ...limits, 'autocomplete']
  constructor(type, caption) {
    super(
      caption,
      box(input(type, 'class="text"') + clearButton),
      `
      input.text{height:auto;padding-block:9px;padding-inline-end:8px;font-variant-numeric:tabular-nums;appearance:auto}
      input::-webkit-date-and-time-value{text-align:start}
      [part=clear]{color:var(--grow-muted)}
    `
    )
    this._nativeEvents()
    this._clear = this.shadowRoot.querySelector('button')
    this._clear.setAttribute('aria-label', '清空' + caption)
    this._clear.addEventListener('click', () => {
      if (this._locked || !this.value) return
      this._write('')
      this._commit()
      this.focus()
    })
  }
  _draw() {
    this._clear.hidden = this._locked || !this.value
  }
  get valueAsDate() {
    return this._control.valueAsDate
  }
  set valueAsDate(v) {
    this._control.valueAsDate = v
    this._sync()
  }
  showPicker() {
    if (this._locked) return
    this.focus()
    if (this._control.showPicker) this._control.showPicker()
    else this._control.click()
  }
}
reflect(Picker, ['autocomplete'])
export class GrowTimePicker extends Picker {
  constructor() {
    super('time', '时间')
  }
}

// A detached date input provides HTML's UTC date conversion, step arithmetic
// and validity flags. It is never connected, focused or used to open a picker.
function dateModel() {
  const input = document.createElement('input')
  input.type = 'date'
  return input
}

export class GrowDatePicker extends Numeric {
  static observedAttributes = [
    ...editable,
    ...limits,
    'autocomplete',
    'placeholder',
    'locale',
    'first-day',
    'mode',
    'open'
  ]
  #date = dateModel()
  #end = dateModel()
  #calendar
  #close
  #reflect = false
  #ready = false
  constructor() {
    super(
      '日期',
      box(`<button ${native} type="button" role="combobox" aria-haspopup="dialog"
        aria-expanded="false" aria-controls="date-panel" aria-describedby="date-text help">
        <span part="value" id="date-text" dir="auto"></span>${svg(calendar, 19)}
      </button>${clearButton}`) +
        `<div popover="manual" hidden>
        <div part="panel" id="date-panel" role="dialog" aria-label="选择日期"></div>
      </div>`,
      floatingCSS +
        `
      #field{width:100%;min-width:0;flex:1;gap:10px;justify-content:space-between;padding:6px 12px;
        border-radius:calc(var(--grow-radius-control) - 1px);
        font-size:16px;font-weight:450;text-align:start;font-variant-numeric:tabular-nums}
      #field:enabled:is(:hover,:active){background-color:transparent}
      .frame:has(#field:enabled:active:not([aria-readonly=true])){background-color:var(--grow-soft)}
      @media(hover:hover){
        .frame:has(#field:enabled:hover:not([aria-readonly=true])){background-color:var(--grow-soft)}
      }
      #field svg{color:var(--grow-muted)}
      #field[aria-expanded=true] svg{color:var(--grow-focus)}
      #field[aria-readonly=true]{cursor:default}
      [part=value]{min-width:0;overflow-wrap:anywhere}
      [data-empty],[part=clear]{color:var(--grow-muted)}
      :host([mode=range]) [part=value]{font-size:14px}
      [part=panel]{padding:0;overscroll-behavior:contain;border-radius:var(--grow-radius-panel)}
      [part=panel] grow-calendar{width:100%;display:block}
      [part=panel] grow-calendar::part(control){border:0}
      [part=cancel]{font-size:13px;padding:0 6px;border-radius:calc(var(--grow-radius-panel) - 6px)}
      [part=panel][data-side=center]{transform-origin:center;--dy:4px;--sx:.98;--sy:.98}
    `
    )
    const root = this.shadowRoot
    this._text = root.getElementById('date-text')
    this._panel = root.getElementById('date-panel')
    this._layer = this._panel.parentElement
    this._clear = root.querySelector('[part=clear]')
    this._clear.setAttribute('aria-label', '清空日期')
    this._clear.addEventListener('click', () => this.#select(''))
    this._control.addEventListener('click', () => {
      if (this.open) this.hidePicker()
      else this.showPicker()
    })
    this._control.addEventListener('keydown', (e) => {
      if (this._locked || e.defaultPrevented) return
      if (['ArrowDown', 'ArrowUp', 'F4'].includes(e.key)) {
        e.preventDefault()
        this.showPicker()
      }
      if (['Backspace', 'Delete'].includes(e.key) && this.value) {
        e.preventDefault()
        this.#select('')
      }
    })
  }
  connectedCallback() {
    for (const key of ['mode', 'locale', 'firstDay', 'placeholder', 'open']) {
      if (!Object.hasOwn(this, key)) continue
      const value = this[key]
      delete this[key]
      this[key] = value
    }
    super.connectedCallback()
    this.#ready = true
    if (this.hasAttribute('open')) this.showPicker()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#ready = false
    this.hidePicker(false)
  }
  attributeChangedCallback(key, old, v) {
    if (key === 'open') {
      if (!this.#reflect && this.#ready && this.isConnected) this.open = v !== null
      return
    }
    super.attributeChangedCallback(key, old, v)
  }
  _attribute(key, v) {
    if ([...limits, 'locale', 'first-day', 'mode'].includes(key)) this.hidePicker(false)
    if (key === 'mode') {
      if (!this._dirty) this._write(this.getAttribute('value'))
      if (this.mode === 'single') this.#end.value = ''
    }
  }
  _configure() {
    super._configure()
    this._control.disabled = this._blocked
    this._control.setAttribute('aria-readonly', String(this.readOnly))
    this._panel.setAttribute(
      'aria-label',
      this.label ? msg(this, '选择{}', this.label) : msg(this, '选择日期')
    )
    for (const model of [this.#date, this.#end]) {
      model.required = this.required
      model.min = this.min
      model.max = this.max
      model.step = this.step
      model.defaultValue = this.getAttribute('value')?.split('/')[0] || ''
    }
    if (this._locked) this.hidePicker(false)
  }
  get mode() {
    return this.getAttribute('mode') === 'range' ? 'range' : 'single'
  }
  set mode(v) {
    this.setAttribute('mode', v)
  }
  get firstDay() {
    return Math.min(6, Math.max(0, Math.trunc(Number(this.getAttribute('first-day') ?? 1) || 0)))
  }
  set firstDay(value) {
    this.setAttribute('first-day', value)
  }
  get start() {
    return this.#date.value
  }
  get end() {
    return this.#end.value
  }
  get days() {
    return this.end ? day(this.end) - day(this.start) : 0
  }
  get complete() {
    return !!this.start && (this.mode === 'single' || !!this.end)
  }
  get valueAsNumber() {
    return this.#date.valueAsNumber
  }
  set valueAsNumber(value) {
    this.#move((c) => {
      c.valueAsNumber = value
    })
  }
  get valueAsDate() {
    return this.#date.valueAsDate
  }
  set valueAsDate(value) {
    this.#move((c) => {
      c.valueAsDate = value
    })
  }
  stepUp(count = 1) {
    this.#move((c) => c.stepUp(count), true)
  }
  stepDown(count = 1) {
    this.#move((c) => c.stepDown(count), true)
  }
  #move(operation, constrained = false) {
    const initial = this.value,
      nights = this.days
    operation(this.#date)
    if (!this.start) this.#end.value = ''
    else if (this.end) {
      const last = day(this.start) + nights
      if (last > day('9999-12-31') || (constrained && day(this.max) != null && last > day(this.max)))
        this._write(initial)
      else this.#end.value = iso(last)
    }
    this._dirty = true
    this.hidePicker(false)
    this._sync()
  }
  _read() {
    return this.start + (this.end ? '/' + this.end : '')
  }
  _write(value, selecting = false) {
    const before = this.value
    let [first, last] = String(value ?? '')
      .split('/')
      .map(day)
    if (this.mode !== 'range' || first == null) last = null
    if (last != null && last < first) [first, last] = [last, first]
    this.#date.value = iso(first)
    this.#end.value = iso(last)
    if (!selecting && this.value !== before) this.hidePicker(false)
  }
  _store() {
    this._internals.setFormValue(this.mode === 'range' && !this.complete ? null : this.value)
  }
  _problem() {
    if (day(this.min) != null && day(this.max) != null && day(this.min) > day(this.max))
      return [{ customError: true }, msg(this, '可选日期范围为空')]
    if (!this.#date.validity.valid) return [this.#date.validity, validation(this, this.#date)]
    if (this.mode === 'range' && this.start) {
      if (!this.end) return [{ customError: true }, msg(this, '请选择结束日期')]
      if (!this.#end.validity.valid) return [this.#end.validity, validation(this, this.#end)]
    }
  }
  _draw() {
    this._clear.hidden = this._locked || !this.value
    this._text.toggleAttribute('data-empty', !this.start)
    const end = this.start.slice(0, 4) === this.end.slice(0, 4) ? this.end.slice(5) : this.end
    const value = this.start + (end ? msg(this, ' 至 ') + end : '')
    text(
      this._text,
      value ||
        this.placeholder ||
        (this.mode === 'range' ? msg(this, '请选择日期区间') : msg(this, '请选择日期'))
    )
  }
  #select(value) {
    if (this._locked) return
    const wasOpen = this.open
    if (this.value !== value) {
      this._dirty = true
      this._write(value, true)
      this._commit()
    }
    if (wasOpen) this.hidePicker()
    else this.focus({ preventScroll: true })
  }
  #prepare() {
    if (!this.#calendar) {
      const cal = (this.#calendar = document.createElement(calendarTag))
      const cancel = document.createElement('button')
      cancel.slot = 'actions'
      cancel.part.add('cancel')
      cancel.type = 'button'
      cancel.textContent = msg(this, '取消')
      cancel.addEventListener('click', () => this.hidePicker())
      cal.append(cancel)
      cal[calendarSelection] = (detail) => {
        if (this.open) this.#select(detail.value)
      }
      this._panel.append(cal)
    }
    const cal = this.#calendar
    for (const key of ['mode', 'min', 'max', 'step', 'locale', 'first-day']) {
      const value = this.getAttribute(key)
      if (value == null) cal.removeAttribute(key)
      else if (cal.getAttribute(key) !== value) cal.setAttribute(key, value)
    }
    cal.setAttribute('step-base', this.#date.defaultValue || '1970-01-01')
    cal.value = this.value
  }
  #layout() {
    const area = bounds(this)
    const rect = this._control.parentElement.getBoundingClientRect()
    const width = Math.min(346, area.width)
    this._layer.style.width = width + 'px'
    const ideal = 149 + 6 * clamp((width - 18) / 7, 30, 44)
    const pos = basePlacement(rect, area, width, ideal, this.matches(':dir(rtl)'))
    const center = pos.heightMax < Math.min(330, ideal)
    const limit = Math.floor(center ? area.height : pos.heightMax)
    this._panel.style.maxHeight = limit + 'px'
    this._panel.style.setProperty('--grow-calendar-height', Math.max(1, limit - 2) + 'px')
    this._panel.style.setProperty('--grow-calendar-cell', clamp(Math.floor((limit - 150) / 6), 30, 44) + 'px')
    this._panel.dataset.side = center ? 'center' : pos.up ? 'top' : 'bottom'
    const height = this._panel.offsetHeight
    const y = center
      ? area.top + (area.height - height) / 2
      : pos.up
        ? rect.top - height - 8
        : rect.bottom + 8
    this._layer.style.left = pos.x + 'px'
    this._layer.style.top = clamp(y, area.top, area.bottom - height) + 'px'
    this.#calendar._reveal()
  }
  get open() {
    return !!this.#close
  }
  set open(value) {
    if (!this.#ready || !this.isConnected) this.toggleAttribute('open', !!value)
    else if (value) this.showPicker()
    else this.hidePicker()
  }
  #state(open) {
    this.#reflect = true
    this.toggleAttribute('open', open)
    this.#reflect = false
    this._control.setAttribute('aria-expanded', String(open))
  }
  showPicker() {
    if (!this.isConnected || this.open) return
    if (this._locked) {
      this.#state(false)
      return
    }
    this.#prepare()
    this.#close = watchLayer(
      this,
      this._control.parentElement,
      this._layer,
      () => this.#layout(),
      (restore) => this.hidePicker(restore)
    )
    this.#state(true)
    this._panel.scrollTop = 0
    this.#calendar.focus({ preventScroll: true })
    emit(this, 'grow-open')
  }
  hidePicker(restore = true) {
    if (!this.#close) return
    const close = this.#close
    this.#close = null
    close()
    this.#state(false)
    if (restore) this.focus({ preventScroll: true })
    emit(this, 'grow-close')
  }
  formResetCallback() {
    this.hidePicker(false)
    super.formResetCallback()
  }
  click() {
    this._control.click()
  }
}
reflect(GrowDatePicker, ['placeholder', 'locale', 'autocomplete'])

// Resolve radio navigation before changing anything. Focus follows selection;
// a disabled item is never included in this list.
function adjacent(e, items, current, rtl) {
  if (!items.length || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
  const i = Math.max(items.indexOf(current), 0)
  const next = {
    Home: 0,
    End: items.length - 1,
    ArrowLeft: i + (rtl ? 1 : -1),
    ArrowRight: i + (rtl ? -1 : 1),
    ArrowUp: i - 1,
    ArrowDown: i + 1
  }[e.key]
  if (typeof next !== 'number') return
  e.preventDefault()
  return items[(next + items.length) % items.length]
}

const pickStyle = `
  label.choice{display:flex;align-items:center;min-height:44px;min-width:44px;position:relative;
    cursor:pointer;user-select:none;touch-action:manipulation}
  .choice input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}
  .choice input:disabled{cursor:not-allowed}
  .choice :not(input){pointer-events:none}
  .choice input:focus-visible + *{outline:2px solid var(--grow-focus);outline-offset:3px}
`
export class GrowRadio extends HTMLElement {
  static observedAttributes = ['checked', 'value', 'label', 'disabled', 'aria-label']
  constructor() {
    super()
    const root = mount(
      this,
      `<label class="choice">
      <input part="control" type="radio">
      <span part="mark" aria-hidden="true"></span><slot></slot>
    </label>`,
      pickStyle +
        `
      :host{display:block;color:var(--grow-fg);min-width:0;font-size:14px;line-height:1.45;overflow-wrap:anywhere}
      :host([disabled]){opacity:.52}
      .choice{gap:10px}
      [part=mark]{flex:none;display:grid;place-items:center;width:20px;height:20px;border:1px solid var(--grow-border);
        border-radius:50%;background:var(--grow-surface);transition:border-color var(--grow-time-press)}
      [part=mark]::before{content:"";width:10px;height:10px;border-radius:50%;background:var(--grow-on-accent);
        transform:scale(0);transition:transform var(--grow-time-move) var(--grow-spring)}
      input:checked + [part=mark]{background:var(--grow-accent);border-color:var(--grow-active)}
      input:checked + [part=mark]::before{transform:scale(1)}
      @media(forced-colors:active){
        [part=mark]{border-color:ButtonText}
        input:checked + [part=mark]::before{background:Highlight;forced-color-adjust:none}
      }
    `
    )
    const c = (this._control = root.querySelector('input'))
    c.addEventListener('input', (e) => {
      const group = this._group
      if (!group) return
      e.stopPropagation()
      group._choose(this)
    })
    c.addEventListener('change', (e) => {
      if (this._group) e.stopPropagation()
    })
  }
  get _group() {
    return this.parentElement?.localName === 'grow-radio-group' && this.parentElement._sync
      ? this.parentElement
      : null
  }
  connectedCallback() {
    for (const key of ['value', 'label', 'disabled', 'checked']) {
      if (!Object.hasOwn(this, key)) continue
      const initial = this[key]
      delete this[key]
      if (key === 'checked') this.toggleAttribute(key, !!initial)
      else this[key] = initial
    }
    this._owner = this._group
    if (!this._owner) {
      this._control.disabled = this.disabled
      this._control.tabIndex = 0
    } else this._owner._sync()
  }
  disconnectedCallback() {
    bindLanguage(this)
    if (this._owner?.isConnected) this._owner._sync()
    this._owner = null
  }
  attributeChangedCallback(key, before, value) {
    if (before === value) return
    const c = this._control
    if (key === 'checked') c.checked = value !== null
    if (key === 'disabled') c.disabled = this.disabled
    if (key === 'label' || key === 'aria-label') {
      const label = this.getAttribute('aria-label') || this.label
      if (label) c.setAttribute('aria-label', label)
      else c.removeAttribute('aria-label')
      text(this.shadowRoot.querySelector('slot'), this.label)
    }
    this._group?._sync()
  }
  get value() {
    return this.getAttribute('value') ?? (this.textContent.trim() || this.label)
  }
  set value(v) {
    this.setAttribute('value', v)
  }
  get checked() {
    return this._control.checked
  }
  set checked(value) {
    if (!this._group) this._control.checked = !!value
    else if (value) this._group.value = this.value
    else if (this.checked) this._group.value = ''
  }
  focus(options) {
    this._control.focus(options)
  }
  blur() {
    this._control.blur()
  }
  click() {
    this._control.click()
  }
}
reflect(GrowRadio, ['label'], ['disabled'])

export class GrowRadioGroup extends FormField {
  static observedAttributes = baseAttrs
  _pending = null
  _watch = new MutationObserver(() => this._sync())

  constructor() {
    super(
      '单选',
      `<div ${native} role="radiogroup" tabindex="-1"><slot></slot></div>`,
      `
      #field{display:flex;flex-direction:column;min-width:0}
      :host([row]) #field{flex-direction:row;flex-wrap:wrap;column-gap:20px}
      .heading{margin-block-end:3px}
    `
    )
    this._control.querySelector('slot').addEventListener('slotchange', () => this._sync())
    this.addEventListener('keydown', (e) => {
      if (this._blocked) return
      const enabled = this.options.filter((option) => !option.disabled)
      const next = adjacent(e, enabled, e.target, this.matches(':dir(rtl)'))
      if (next) {
        next.focus()
        next.click()
      }
    })
  }
  connectedCallback() {
    this._watch.observe(this, { childList: true, subtree: true, characterData: true })
    super.connectedCallback()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this._watch.disconnect()
  }
  get options() {
    return Array.from(this.children).filter((child) => child.localName === 'grow-radio' && child._control)
  }
  _read() {
    return this._selected?.value ?? ''
  }
  _write(value) {
    this._pending = value == null ? null : String(value)
  }
  _store() {
    this._internals.setFormValue(this._selected ? this.value : null)
  }
  _problem() {
    if (this.required && !this._selected) return [{ valueMissing: true }, msg(this, '请选择一项')]
  }
  _draw() {
    const items = this.options
    const enabled = items.filter((option) => !option.disabled)
    this._selected = enabled.find((option) =>
      this._pending === null ? option.hasAttribute('checked') : option.value === this._pending
    )
    this._tab = this._selected || enabled[0]
    for (const option of items) {
      const c = option._control
      c.checked = option === this._selected
      c.disabled = option.disabled || this._blocked
      c.tabIndex = option === this._tab ? 0 : -1
    }
  }
  _choose(option) {
    if (this._blocked || option.disabled || option === this._selected) return
    this._pending = option.value
    this._commit()
  }
  focus(options) {
    if (!this._blocked) this._tab?.focus(options)
  }
  blur() {
    this.options.find((option) => option.matches(':focus-within'))?.blur()
  }
}
reflect(GrowRadioGroup, [], ['row'])

const star = svg(rating, 27)

export class GrowRating extends Editable {
  static observedAttributes = [...editable, 'max', 'clearable']
  _score = 0
  _stars = []

  constructor() {
    super(
      '评分',
      `<div class="rating">
      <div ${native} role="radiogroup" tabindex="-1"></div>${clearButton}
    </div>`,
      pickStyle +
        `
      .rating,#field{display:flex;align-items:center;max-width:100%;min-width:0}
      /* A real inline-size contributes to shrink-to-fit layout in centered flex parents. */
      #field{width:calc(var(--stars)*44px);flex:0 1 auto}
      #field:has(:nth-child(6)){flex-wrap:wrap}
      .heading{margin-bottom:3px}
      label.choice{justify-content:center;min-width:0;flex:1 1 36px;max-width:44px}
      .choice svg{width:min(27px,86%);height:auto;aspect-ratio:1}
      .choice svg{fill:transparent;stroke:var(--grow-border);border-radius:5px;
        transition:fill var(--grow-time-press),stroke var(--grow-time-press),transform var(--grow-time-move) var(--grow-spring)}
      [data-filled] svg{fill:var(--grow-accent);stroke:var(--grow-active)}
      [part=clear]{color:var(--grow-muted)}
      @media(prefers-reduced-motion:no-preference){
        [data-tip] svg{transform:translateY(-2px) scale(1.09)}
        input:enabled:active + svg{transform:scale(.91)}
      }
      @media(forced-colors:active){
        .choice svg{stroke:ButtonText;fill:Canvas}
        [data-filled] svg{stroke:Highlight;fill:Highlight;forced-color-adjust:none}
      }
    `
    )
    const c = this._control
    this._clear = this.shadowRoot.querySelector('button')
    this._clear.setAttribute('aria-label', '清空评分')
    this._clear.addEventListener('click', () => this._clearScore())
    c.addEventListener('input', (e) => {
      e.stopPropagation()
      this._score = +e.target.value
      this._commit()
    })
    c.addEventListener('change', (e) => e.stopPropagation())
    c.addEventListener('pointerover', (e) => {
      if (!this._locked && e.pointerType !== 'touch' && e.target.value) this._paint(+e.target.value)
    })
    c.addEventListener('pointerleave', () => this._paint(this._score))
    c.addEventListener('keydown', (e) => {
      if (this._locked) return
      const next = adjacent(e, this._stars, e.target, this.matches(':dir(rtl)'))
      if (next) {
        next.focus()
        next.click()
      }
      if (this.clearable && ['Delete', 'Backspace'].includes(e.key)) {
        e.preventDefault()
        this._clearScore()
      }
    })
  }
  get max() {
    return number(this.getAttribute('max'), 5, 10)
  }
  set max(v) {
    this.setAttribute('max', v)
  }
  get valueAsNumber() {
    return this._score
  }
  set valueAsNumber(v) {
    this.value = v
  }
  _write(v) {
    this._score = Math.max(0, Math.min(this.max, Math.round(Number(v) || 0)))
  }
  _read() {
    return String(this._score)
  }
  _store() {
    this._internals.setFormValue(this._score ? this.value : null)
  }
  _problem() {
    if (this.required && !this._score) return [{ valueMissing: true }, msg(this, '请选择星级')]
  }
  _clearScore() {
    if (!this._locked && this._score) {
      this._score = 0
      this._commit()
      this.focus()
    }
  }
  _draw() {
    const c = this._control
    const max = this.max
    this._score = Math.min(this._score, max)
    if (this._stars.length !== max) {
      c.style.setProperty('--stars', max)
      const focused = c.matches(':focus-within')
      const labels = Array.from({ length: max }, (_, i) => {
        const label = document.createElement('label')
        label.className = 'choice'
        label.part.add('star')
        label.innerHTML = `<input type="radio" name="rating">${star}`
        const control = label.firstElementChild
        control.value = String(i + 1)
        return label
      })
      c.replaceChildren(...labels)
      this._stars = labels.map((l) => l.firstElementChild)
      if (focused) this.focus()
    }
    c.setAttribute('aria-readonly', String(this.readOnly))
    this._stars.forEach((control, i) => {
      control.setAttribute('aria-label', msg(this, '{} 星', i + 1))
      control.checked = i + 1 === this._score
      control.disabled = this._locked
      control.tabIndex = i === Math.max(0, this._score - 1) ? 0 : -1
    })
    this._clear.hidden = !this.clearable || this.readOnly
    this._clear.disabled = this._blocked || !this._score
    this._paint(this._score)
  }
  _paint(score) {
    this._stars.forEach((control, i) => {
      control.parentElement.toggleAttribute('data-filled', i < score)
      control.parentElement.toggleAttribute('data-tip', i + 1 === score && score !== this._score)
    })
  }
  focus(options) {
    if (!this._blocked) this._stars[Math.max(0, this._score - 1)]?.focus(options)
  }
}
reflect(GrowRating, [], ['clearable'])

function digits(value, limit) {
  return String(value ?? '')
    .normalize('NFKC')
    .replace(/[^0-9]/g, '')
    .slice(0, limit)
}

// A single edit buffer lets the browser handle IME, selection, paste, SMS
// autofill and backspace. The individual cells are purely visual.
export class GrowPinInput extends Editable {
  static observedAttributes = [...editable, 'length', 'mask']
  _cells = []
  _complete = ''
  constructor() {
    super(
      '验证码',
      `<div class="pin" part="frame" dir="ltr">
      ${input('text', 'autocomplete="one-time-code" inputmode="numeric" spellcheck="false"')}
    </div>`,
      `
      .pin{display:flex;position:relative;gap:clamp(3px,1.3vw,8px);max-width:calc(var(--digits) * 54px)}
      .pin input{position:absolute;inset:0;z-index:1;opacity:0;width:100%;height:100%;font-size:16px;cursor:text}
      .pin input:disabled{cursor:not-allowed}
      [part=cell]{display:grid;place-items:center;flex:1;min-width:0;height:48px;
        background:var(--grow-surface);font-variant-numeric:tabular-nums;font-size:21px;font-weight:550;
        border-radius:10px;border:1px solid var(--grow-border);transition:border-color var(--grow-time-press),
        background-color var(--grow-time-color),transform var(--grow-time-move) var(--grow-spring)}
      [part=cell][data-filled]{background:var(--grow-soft);border-color:var(--grow-active)}
      input[aria-invalid=true] ~ [part=cell]{border-color:var(--grow-danger)}
      .pin:focus-within [data-caret]{outline:2px solid var(--grow-focus);outline-offset:1px}
      @media(prefers-reduced-motion:no-preference){
        .pin:focus-within [data-caret]{transform:translateY(-2px)}
      }
    `
    )
    this._nativeEvents()
    const c = this._control
    for (const event of ['select', 'selectionchange', 'focus', 'keyup'])
      c.addEventListener(event, () => this._caret())
    c.addEventListener('click', (e) => {
      if (!e.detail) return
      const bounds = c.getBoundingClientRect()
      const index = Math.max(
        0,
        Math.min(
          this.value.length,
          this.length - 1,
          Math.floor(((e.clientX - bounds.left) / bounds.width) * this.length)
        )
      )
      c.setSelectionRange(index, Math.min(index + 1, this.value.length))
      this._caret()
    })
    c.addEventListener('paste', (e) => {
      if (this._locked || composing(e, this) || !e.clipboardData) return
      const next = digits(e.clipboardData.getData('text/plain'), this.length)
      if (next.length !== this.length) return
      e.preventDefault()
      if (next === this.value) return
      c.value = next
      c.setSelectionRange(next.length, next.length)
      this._commit()
      this._checkComplete()
    })
  }
  get length() {
    return Math.max(4, number(this.getAttribute('length'), 6, 8))
  }
  set length(v) {
    this.setAttribute('length', v)
  }
  _configure() {
    super._configure()
    const c = this._control
    const type = this.mask ? 'password' : 'text'
    if (c.type !== type) c.type = type
    c.pattern = '[0-9]{' + this.length + '}'
    if (this._cells.length !== this.length) {
      for (const cell of this._cells) cell.remove()
      c.parentElement.style.setProperty('--digits', this.length)
      this._cells = Array.from({ length: this.length }, () => {
        const cell = document.createElement('span')
        cell.part.add('cell')
        cell.setAttribute('aria-hidden', 'true')
        c.parentElement.append(cell)
        return cell
      })
      this._write(c.value)
    }
  }
  _write(v) {
    this._control.value = digits(v, this.length)
    this._complete = this._control.value
  }
  _read() {
    return digits(this._control.value, this.length)
  }
  _store() {
    this._internals.setFormValue(this.value, null)
  }
  _problem() {
    if (this.required && !this.value) return [{ valueMissing: true }, msg(this, '请输入验证码')]
    if (this.value && this.value.length !== this.length)
      return [{ patternMismatch: true }, msg(this, '请输入 {} 位数字', this.length)]
  }
  _caret() {
    const c = this._control
    const start = Math.min(this.length - 1, c.selectionStart ?? this.value.length)
    this._cells.forEach((cell, i) =>
      cell.toggleAttribute('data-caret', i === start || (i >= start && i < c.selectionEnd))
    )
  }
  _draw() {
    const value = this.value
    this._cells.forEach((cell, i) => {
      const digit = value[i] || ''
      text(cell, digit && this.mask ? '•' : digit)
      cell.toggleAttribute('data-filled', !!digit)
    })
    this._caret()
  }
  _edit(event) {
    const c = this._control
    if (composing(event, this) || c.value === this.value) return
    const index = digits(c.value.slice(0, c.selectionStart), this.length).length
    c.value = this.value
    c.setSelectionRange(index, index)
  }
  _checkComplete() {
    const code = this.value
    if (this._complete === code) return
    this._complete = code
    // Microtasks can run between native event listeners. Deliver completion
    // after the original input has reached the outer form, and drop stale edits.
    clearTimeout(this._completionTimer)
    if (code.length === this.length)
      this._completionTimer = setTimeout(() => {
        if (this.isConnected && !this._locked && this.value === code && this.length === code.length)
          emit(this, 'grow-complete')
      })
  }
  disconnectedCallback() {
    bindLanguage(this)
    clearTimeout(this._completionTimer)
  }
  _afterEdit(event) {
    if (!composing(event, this)) this._checkComplete()
  }
  _composed() {
    this._edit({})
    this._sync()
    this._checkComplete()
  }
  clear() {
    this.value = ''
  }
  select() {
    this._control.select()
  }
}
reflect(GrowPinInput, [], ['mask'])

const splitTags = (source) =>
  String(source ?? '')
    .split(/[,，\r\n]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
export class GrowTagInput extends Editable {
  static observedAttributes = [...editable, 'placeholder', 'max']
  _items = []
  _rendered = null

  constructor() {
    super(
      '标签',
      box(`<div part="tags"></div><div class="editor">${input('text', 'class="text" autocomplete="off" enterkeyhint="done"')}
      <button type="button" part="add" aria-label="添加标签">${plus}</button></div>`),
      `
      .frame{padding-inline:5px 0;gap:3px;flex-wrap:wrap}
      [part=tags]{display:contents}
      [part=tag]{gap:5px;background:var(--grow-soft);min-height:34px;max-width:calc(100% - 6px);
        border-radius:8px;padding-inline:10px 7px;margin-block:4px;line-height:1.4;font-weight:500}
      [part=tag] span{pointer-events:none;overflow-wrap:anywhere;min-width:0}
      [part=tag] svg{color:var(--grow-muted);width:15px}
      [part=tag]:disabled{opacity:1}
      [part=add]{margin-inline-start:auto;color:var(--grow-focus)}
      .editor{display:flex;align-items:center;flex:1 1 124px;min-width:0}
      input.text{padding-inline:7px}
      @media(hover:hover){[part=tag]:enabled:hover{background:color-mix(in srgb,var(--grow-accent) 18%,var(--grow-soft))}}
      @media(pointer:coarse){[part=tag]{min-height:44px}}
      @media(forced-colors:active){[part=tag]{border:1px solid ButtonText}}
    `
    )
    this._tags = this.shadowRoot.querySelector('[part=tags]')
    this._add = this.shadowRoot.querySelector('[part=add]')
    this._add.addEventListener('click', () => this._finish())
    const c = this._control
    c.addEventListener('input', (e) => {
      e.stopPropagation()
      if (!composing(e, this)) this._draft()
    })
    c.addEventListener('change', (e) => e.stopPropagation())
    c.addEventListener('keydown', (e) => {
      if (this._locked || composing(e, this) || e.defaultPrevented) return
      if (['Enter', ',', '，'].includes(e.key)) {
        e.preventDefault()
        this._finish()
      } else if (e.key === 'Backspace' && !c.value && this._items.length && !e.repeat) {
        e.preventDefault()
        this._remove(this._items.length - 1)
      } else if (e.key === 'Escape' && c.value) {
        e.preventDefault()
        e.stopPropagation()
        c.value = ''
        this._draft()
      }
    })
    c.addEventListener('paste', (e) => {
      const contents = e.clipboardData?.getData('text/plain')
      if (!contents || this._locked || composing(e, this) || !/[，,\r\n]/.test(contents)) return
      e.preventDefault()
      this._finish(c.value.slice(0, c.selectionStart) + contents + c.value.slice(c.selectionEnd))
    })
  }
  get max() {
    return number(this.getAttribute('max'), 0)
  }
  set max(v) {
    this.setAttribute('max', v)
  }
  get values() {
    return [...this._items]
  }
  set values(v) {
    this.value = Array.from(v).join(',')
  }
  _configure() {
    super._configure()
    // The text input is the pending draft, not the submitted list.
    this._control.required = false
    this._control.setAttribute('aria-required', String(this.required))
  }
  _read() {
    return this._items.join(',')
  }
  _write(value) {
    this._items = Array.from(new Set(splitTags(value)))
    this._control.value = ''
    this._feedback = ''
  }
  _store() {
    const data = new FormData()
    if (this.name) for (const item of this._items) data.append(this.name, item)
    this._internals.setFormValue(this._items.length && this.name ? data : null, this.value)
  }
  _problem() {
    if (this.required && !this._items.length) return [{ valueMissing: true }, msg(this, '请至少添加一个标签')]
    if (this.max && this._items.length > this.max)
      return [{ customError: true }, msg(this, '最多可添加 {} 个标签', this.max)]
  }
  _composed() {
    this._draft()
  }
  _draft() {
    this._feedback = ''
    if (/[，,]/.test(this._control.value)) this._finish()
    else {
      this._draw()
      this._validate()
    }
  }
  _finish(source = this._control.value) {
    if (this._locked || this._composing) return
    const initial = this._items.length
    const extra = []
    this._feedback = ''
    for (const value of splitTags(source)) {
      if (this._items.includes(value)) this._feedback = '该标签已存在'
      else if (this.max && this._items.length >= this.max) extra.push(value)
      else this._items.push(value)
    }
    this._control.value = extra.join(',')
    if (extra.length) this._feedback = '最多可添加 {} 个标签'
    if (this._items.length !== initial) this._commit()
    else this._sync()
    this.focus()
  }
  _remove(index) {
    if (this._locked || index < 0) return
    this._items.splice(index, 1)
    this._feedback = ''
    this._commit()
    this.focus()
  }
  _draw() {
    const signature = this.value
    if (this._rendered !== signature) {
      this._rendered = signature
      const nodes = this._items.map((value, index) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.part.add('tag')
        button.innerHTML = '<span></span>' + remove
        text(button.firstElementChild, value)
        button.addEventListener('click', () => this._remove(index))
        return button
      })
      this._tags.replaceChildren(...nodes)
    }
    for (const button of this._tags.children) {
      button.disabled = this._locked
      button.setAttribute('aria-label', msg(this, '移除标签 ') + button.textContent)
    }
    this._add.disabled = this._locked || !this._control.value.trim()
    text(this._count, this.max ? this._items.length + ' / ' + this.max : '')
  }
  addTag(tag) {
    const value = String(tag).trim()
    if (
      !value ||
      /[，,\r\n]/.test(value) ||
      this._items.includes(value) ||
      (this.max && this._items.length >= this.max)
    )
      return false
    this._items.push(value)
    this._sync()
    return true
  }
  removeTag(tag) {
    const index = this._items.indexOf(tag)
    if (index < 0) return false
    this._items.splice(index, 1)
    this._sync()
    return true
  }
  clear() {
    this.value = ''
  }
}
reflect(GrowTagInput, ['placeholder'])

function accepts(file, accept) {
  if (!accept.trim()) return true
  const type = file.type.toLowerCase()
  return accept
    .toLowerCase()
    .split(',')
    .some((item) => {
      const value = item.trim()
      if (value.startsWith('.')) return file.name.toLowerCase().endsWith(value)
      if (value.endsWith('/*')) return type.startsWith(value.slice(0, -1))
      return value === type
    })
}

export class GrowFilePicker extends FormField {
  static observedAttributes = [...baseAttrs.filter((key) => key !== 'value'), 'multiple', 'accept', 'preview']
  _urls = []
  _previous = []

  constructor() {
    super(
      '选择文件',
      `<label part="frame" class="frame drop">
      ${input('file')}
      ${svg(upload, 19)}
      <span>点击选择或拖入文件</span>
    </label><ul part="files" hidden></ul>`,
      `
      .drop{justify-content:center;gap:10px;position:relative;min-height:72px;padding:12px 16px;
        text-align:center;border-style:dashed;background:var(--grow-soft);color:var(--grow-muted)}
      .drop[data-over]{border-color:var(--grow-active);color:var(--grow-focus)}
      .drop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
      ul{list-style:none;padding:0;margin:8px 0 0}
      li{display:flex;gap:10px;align-items:center;min-height:48px}
      img{width:44px;height:44px;object-fit:cover;flex:none;border-radius:8px;background:var(--grow-soft)}
      li span{min-width:0;overflow-wrap:anywhere;line-height:1.5}
      li button{color:var(--grow-muted);margin-inline-start:auto}
    `
    )
    this._nativeEvents()
    this._list = this.shadowRoot.querySelector('ul')
    const area = this._control.parentElement
    area.addEventListener('dragover', (e) => {
      e.preventDefault()
      if (!this._blocked) area.toggleAttribute('data-over', true)
    })
    area.addEventListener('dragleave', () => area.removeAttribute('data-over'))
    area.addEventListener('drop', (e) => {
      e.preventDefault()
      area.removeAttribute('data-over')
      if (this._blocked || !e.dataTransfer?.files.length) return
      this._setFiles(e.dataTransfer.files)
      this._attempted = true
      this._commit()
    })
  }
  _edit() {
    this._attempted = true
  }
  _configure() {
    super._configure()
    this._control.multiple = this.multiple
    if (!this.multiple && this.files.length > 1) this._setFiles(this.files)
  }
  get files() {
    return this._control.files
  }
  set files(files) {
    this._setFiles(files)
    this._sync()
  }
  _setFiles(files) {
    const data = new DataTransfer()
    for (const file of files) {
      data.items.add(file)
      if (!this.multiple) break
    }
    this._control.files = data.files
  }
  _write(value) {
    this._control.value = value ?? ''
  }
  _store() {
    const data = new FormData()
    if (this.name) for (const file of this.files) data.append(this.name, file)
    // Files are deliberately omitted from browsing-history restoration.
    this._internals.setFormValue(this.files.length && this.name ? data : null, null)
  }
  _problem() {
    if ([...this.files].some((file) => !accepts(file, this.accept)))
      return [{ customError: true }, msg(this, '文件类型不符合要求，请重新选择')]
    return super._problem()
  }
  _release() {
    for (const img of this._list.querySelectorAll('img')) img.removeAttribute('src')
    for (const url of this._urls) URL.revokeObjectURL(url)
    this._urls = []
    this._previous = []
    this._list.replaceChildren()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this._release()
  }
  formResetCallback() {
    this._attempted = false
    this.clear()
  }
  _draw() {
    if (!this.isConnected) return
    const files = Array.from(this.files)
    if (
      this._preview !== this.preview ||
      this._previous.length !== files.length ||
      files.some((file, i) => file !== this._previous[i])
    ) {
      this._release()
      this._previous = files
      this._preview = this.preview
      files.forEach((file, i) => {
        const li = document.createElement('li')
        if (this.preview && /^image\/(png|jpeg|webp|avif|gif|bmp)$/i.test(file.type)) {
          const img = document.createElement('img')
          img.alt = ''
          img.addEventListener('error', () => img.remove(), { once: true })
          img.src = URL.createObjectURL(file)
          this._urls.push(img.src)
          li.append(img)
        }
        const title = document.createElement('span')
        title.textContent = file.name
        const del = document.createElement('button')
        del.type = 'button'
        del.part.add('remove')
        del.innerHTML = remove
        del.addEventListener('click', () => {
          if (this._blocked) return
          this._setFiles(files.filter((_, index) => index !== i))
          this._commit()
          this.focus()
        })
        li.append(title, del)
        this._list.append(li)
      })
    }
    this._list.hidden = !files.length
    for (const button of this._list.querySelectorAll('button')) {
      button.disabled = this._blocked
      button.setAttribute('aria-label', msg(this, '移除文件 ') + button.previousElementSibling.textContent)
    }
  }
  clear() {
    this.value = ''
  }
  click() {
    this._control.click()
  }
}
reflect(GrowFilePicker, ['accept'], ['multiple', 'preview'])

define('grow-textarea', GrowTextarea)
define('grow-radio', GrowRadio)
define('grow-radio-group', GrowRadioGroup)
define('grow-stepper', GrowStepper)
define('grow-rating', GrowRating)
define('grow-pin-input', GrowPinInput)
define('grow-tag-input', GrowTagInput)
define('grow-search', GrowSearch)
define('grow-date-picker', GrowDatePicker)
define('grow-time-picker', GrowTimePicker)
define('grow-file-picker', GrowFilePicker)
