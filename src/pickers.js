import { setIcon } from '../icons/internal.js'
import { copy, close } from '../icons/paths/core.js'
import { eye, eyeOff } from '../icons/paths/more.js'
import { define, emit, bindLanguage, message as msg } from './core.js'
import { basePlacement, bounds, clamp, floatingCSS, watchLayer } from './anchor.js'
import { Picker, action, common, control, number, reflect, setAttr, text } from './picker-core.js'
import { GrowCalendar } from './calendar.js'

export { GrowCalendar }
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
    if (this.max <= this.min) return [{ customError: true }, msg(this, '上界必须大于下界')]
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
      setAttr(
        input,
        'aria-label',
        this.getAttribute(i ? 'high-label' : 'low-label') || (i ? msg(this, '上限') : msg(this, '下限'))
      )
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
    bindLanguage(this)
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
        ${action('copy', '复制 HEX', copy)}
      </div>
      <div part="presets" role="group" aria-label="预设颜色"></div>
      <span class="muted" part="status" role="status"></span>`,
      `
      .text{font:550 16px/1.5 ui-monospace,monospace;padding-inline:4px}
      [part=swatch],.chip{width:44px;height:44px;position:relative;display:grid;place-items:center}
      [part=swatch] input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
      [part=swatch]::before,.chip::before{content:"";display:block;width:26px;height:26px;border-radius:8px;
        background:var(--color,transparent);box-shadow:inset 0 0 0 1px #0002,0 0 0 1px #fff3;forced-color-adjust:none}
      [part=swatch]:has(:focus-visible)::before{outline:2px solid var(--grow-focus);outline-offset:2px}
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
      return [{ patternMismatch: true }, msg(this, '请输入 3 位或 6 位十六进制颜色')]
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
    if (this._status.textContent) this._copyStatus(this._copied)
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
  _copyStatus(success) {
    this._copied = success
    text(
      this._status,
      success ? msg(this, '已复制 ') + this.value : msg(this, '已选中色值，请用系统复制命令')
    )
  }
  async copy() {
    const value = this.value
    if (this._blocked || !value) return false
    const revision = ++this._revision
    clearTimeout(this._timer)
    try {
      await navigator.clipboard.writeText(value)
      if (this._revision === revision && this.isConnected) {
        this._copyStatus(true)
        this._timer = setTimeout(() => text(this._status, ''), 1800)
        emit(this, 'grow-copy', { value, code: value })
      }
      return true
    } catch {
      if (this._revision === revision && this.isConnected) {
        this._control.value = value
        this._control.select()
        this._copyStatus(false)
      }
      return false
    }
  }
  disconnectedCallback() {
    bindLanguage(this)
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
    this._toggle.setAttribute('aria-label', msg(this, enabled ? '隐藏密码' : '显示密码'))
    setIcon(this._toggle.querySelector('svg'), enabled ? eyeOff : eye)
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
    this._toggle.setAttribute('aria-label', msg(this, this.visible ? '隐藏密码' : '显示密码'))
    this._toggle.disabled = this._blocked
    this._meter.hidden = !this.strength
    if (!this.strength) return
    const score = this.score
    const phrase = msg(this, ['等待输入', '偏弱', '一般', '较好', '较高'][score])
    setAttr(this._meter, 'aria-valuenow', String(score))
    setAttr(this._meter, 'aria-valuetext', phrase)
    this._meter.querySelectorAll('i').forEach((bar, i) => bar.toggleAttribute('data-on', i < score))
    text(this._meter.lastElementChild, phrase)
  }
  disconnectedCallback() {
    bindLanguage(this)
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
        ${action('clear', '清空输入', close)}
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
    bindLanguage(this)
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
    else if (this.open && !this._filtered.length)
      text(this._empty, this.getAttribute('empty-text') || msg(this, '没有匹配项，可保留当前输入'))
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
      this._filtered.length ? '' : this.getAttribute('empty-text') || msg(this, '没有匹配项，可保留当前输入')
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
