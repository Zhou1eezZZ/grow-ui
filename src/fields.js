import { svg } from '../icons/internal.js'
import { check } from '../icons/paths/core.js'
import { upgradeProps, define, emit, mount, focusByInput, bindLanguage, validation } from './core.js'

const common = `
  :host { display: block; min-width: 0; color: var(--grow-fg); font-size: 14px; line-height: 1.45 }
  :host(:disabled) { opacity: .55; cursor: not-allowed }
  input { min-width: 0; width: 100%; margin: 0; color: inherit; font: inherit; accent-color: var(--grow-accent) }
  input:disabled { cursor: not-allowed }
  label > slot { pointer-events:none }
  [part=label] { display: block; margin-bottom: 7px; font-weight: 500; overflow-wrap: anywhere }
`
const caption = '<slot></slot><span></span>'
const attrs = ['name', 'value', 'label', 'disabled', 'required', 'aria-label']
const bounds = ['min', 'max', 'step']

// A single native input owns focus, keyboard interaction and validation. The
// host participates in its outer form, even when associated by a form ID.
class Field extends HTMLElement {
  static formAssociated = true

  constructor(html, css) {
    super()
    this._form = this.attachInternals()
    const root = mount(this, html, common + css)
    const control = (this._input = root.querySelector('input'))
    this._binary = control.type === 'checkbox'
    this._slot = root.querySelector('slot:not([name])')
    this._slot.addEventListener('slotchange', () => this._caption())
    // An external <label for> sends its click to the host, not the inner input.
    this.addEventListener('click', (event) => {
      if (event.composedPath()[0] !== this || event.defaultPrevented || control.disabled) return
      control.focus()
      if (this._binary) control.click()
    })
    const edit = (event) => {
      this._dirty = true
      this._sync(true)
      // Preserve native InputEvent data and composition. Only bridge events
      // that the browser keeps inside this shadow root (usually change).
      if (!event.composed)
        emit(
          this,
          event.type,
          this._binary ? { checked: control.checked, value: this.value } : { value: this.value }
        )
    }
    control.addEventListener('input', edit)
    control.addEventListener('change', edit)
  }

  disconnectedCallback() {
    bindLanguage(this)
  }
  connectedCallback() {
    // Apply type and bounds before setting the current value. Otherwise a
    // native range may clamp a valid value to its default maximum of 100.
    upgradeProps(this, [
      'name',
      'label',
      'disabled',
      'required',
      'readOnly',
      'type',
      'hint',
      'error',
      'placeholder',
      'autocomplete',
      ...bounds,
      'value',
      'valueAsNumber',
      'checked'
    ])
    bindLanguage(this, () => this._sync())
    this._caption()
    this._sync()
  }

  _caption() {
    const slot = this._slot
    const label = this.getAttribute('label') || ''
    slot.hidden = !!label
    slot.nextElementSibling.textContent = label
    slot.parentElement.hidden = !label && !slot.assignedNodes().some((node) => node.textContent.trim())
    const name =
      this.getAttribute('aria-label') ||
      (slot.parentElement.hidden &&
        Array.from(this.labels ?? [], (node) => node.textContent.trim())
          .join(' ')
          .trim())
    if (name) this._input.setAttribute('aria-label', name)
    else this._input.removeAttribute('aria-label')
  }

  attributeChangedCallback(name, old, value) {
    if (this._reflecting || value === old) return
    const input = this._input
    if (name === 'label' || name === 'aria-label') return this._caption()
    if (name === 'checked') input.checked = input.defaultChecked = value !== null
    else if (name === 'disabled') input.disabled = value !== null || this.matches(':disabled')
    else if (name === 'error') {
      input.setCustomValidity(value || '')
      if (value) input.setAttribute('aria-invalid', 'true')
      else input.removeAttribute('aria-invalid')
    } else if (name === 'type') {
      input.type = /^(text|email|url|search|tel|password|number)$/.test(value) ? value : 'text'
    } else if (name !== 'hint') {
      if (value === null) input.removeAttribute(name)
      else input.setAttribute(name, value)
    }
    if (!this._binary && (name === 'value' || (!this._dirty && bounds.includes(name)))) {
      // Attributes can arrive in any order. Reapply the original value after
      // range constraints change until a user or JS edits the current value.
      input.value = this.getAttribute('value') ?? ''
      this._dirty = false
    }
    this._sync()
  }

  _sync(reflect = false) {
    const input = this._input
    if (this._binary) {
      // Reflect only actual edits, never half-applied attributes during upgrade.
      // Preserve defaultChecked as the form-reset snapshot.
      if (reflect) {
        this._reflecting = true
        this.toggleAttribute('checked', input.checked)
        this._reflecting = false
      }
      this._form.setFormValue(input.checked ? input.value : null, input.checked ? '1' : '0')
    } else this._form.setFormValue(input.value, input.type === 'password' ? null : input.value)
    if (input.willValidate && !input.validity.valid)
      this._form.setValidity(input.validity, validation(this, input), input)
    else this._form.setValidity({})
  }

  formDisabledCallback(disabled) {
    this._input.disabled = disabled
    this._sync()
  }
  formResetCallback() {
    if (this._binary) this._input.checked = this._input.defaultChecked
    else this._input.value = this.getAttribute('value') ?? ''
    this._dirty = false
    this._sync(true)
  }
  formStateRestoreCallback(state) {
    if (this._binary) this.checked = state === '1'
    else this.value = state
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
  get validationMessage() {
    return this._form.validationMessage
  }
  get willValidate() {
    return this._form.willValidate
  }
  checkValidity() {
    return this._form.checkValidity()
  }
  reportValidity() {
    return this._form.reportValidity()
  }
  focus(options) {
    this._input.focus(options)
  }
  blur() {
    this._input.blur()
  }
  click() {
    this._input.click()
  }
  get required() {
    return this.hasAttribute('required')
  }
  set required(value) {
    this.toggleAttribute('required', !!value)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(value) {
    this.toggleAttribute('disabled', !!value)
  }
  get value() {
    return this._input.value
  }
  set value(value) {
    if (this._binary) this.setAttribute('value', value ?? '')
    else {
      this._dirty = true
      this._input.value = value ?? ''
      this._sync()
    }
  }
}

export class GrowInput extends Field {
  static observedAttributes = [
    ...attrs,
    ...bounds,
    'type',
    'placeholder',
    'hint',
    'error',
    'readonly',
    'autocomplete',
    'inputmode',
    'pattern',
    'minlength',
    'maxlength'
  ]

  constructor() {
    super(
      `
      <label for="control" part="label">${caption}</label>
      <label part="frame"><slot name="prefix" aria-hidden="true"></slot>
        <input part="control" id="control" aria-describedby="hint">
      </label>
      <div part="hint" id="hint" aria-live="polite"></div>
    `,
      `
      :host { --_focus:var(--grow-focus) }
      :host([error]:not([error=""])) { --_focus:var(--grow-danger) }
      [part=frame] {
        display:flex; align-items:center; min-height:46px; padding:0 13px; border-radius:var(--grow-radius-control);
        background:var(--grow-surface); border:1px solid var(--grow-border);
        box-shadow:inset 0 1px 2px #00000008, 0 1px 2px #00000006;
        cursor:text; transition:border-color 120ms, box-shadow 120ms;
      }
      slot[name=prefix] { display:flex; color:var(--grow-muted) }
      slot[name=prefix]::slotted(*) { margin-inline-end:9px; flex:none }
      slot[name=prefix]::slotted(svg) { width:18px; height:18px }
      input { flex:1; font-size:16px; line-height:1.45; background:transparent; border:0; padding:0; height:2.75em; caret-color:var(--_focus) }
      input::placeholder { color:var(--grow-muted); opacity:1 }
      input:focus-visible { outline:none }
      @media (hover:hover) and (pointer:fine) {
        [part=frame]:hover:where(:has(:enabled)) { border-color:var(--grow-muted) }
      }
      [part=frame]:focus-within {
        border-color:var(--_focus);
        box-shadow:0 0 0 3px color-mix(in srgb,var(--_focus) 16%,transparent);
      }
      [part=frame]:has(:focus-visible) { outline:2px solid var(--_focus); outline-offset:2px }
      :host(:disabled) [part=frame] { background:var(--grow-soft); cursor:not-allowed }
      [part=hint] { padding-top:5px; min-height:calc(1.45em + 5px); font-size:13px; color:var(--grow-muted); overflow-wrap:anywhere }
      :host([error]:not([error=""])) [part=hint] { color:var(--grow-danger) }
      :host([error]:not([error=""])) [part=frame] { border-color:var(--grow-danger) }
    `
    )
    this._hint = this.shadowRoot.getElementById('hint')
    // The shadow input has no native form owner. Observe cancellation and IME
    // composition before forwarding Enter to the first associated submitter.
    this._input.addEventListener('keydown', (event) => {
      const form = this.form
      if (!form || event.key !== 'Enter' || event.isComposing || event.keyCode === 229 || event.repeat) return
      setTimeout(() => {
        if (event.defaultPrevented || this.form !== form || !this.isConnected || this._input.disabled) return
        const elements = Array.from(form.elements)
        const submit = elements.find(
          (el) => el.type === 'submit' || el.matches('grow-button[type="submit"]:not([href])')
        )
        if (submit) submit.click()
        else if (elements.filter((el) => el.matches('grow-input,input:not([type=hidden])')).length === 1)
          form.requestSubmit()
      })
    })
  }

  _sync() {
    super._sync()
    const message = this.error || this.hint
    if (this._hint.textContent !== message) this._hint.textContent = message
  }

  get type() {
    return this._input.type
  }
  set type(value) {
    this.setAttribute('type', value)
  }
  get readOnly() {
    return this.hasAttribute('readonly')
  }
  set readOnly(value) {
    this.toggleAttribute('readonly', !!value)
  }
  select() {
    this._input.select()
  }
  setCustomValidity(message) {
    this.error = message
  }
}

const choice = `
  :host { display:inline-flex; vertical-align:middle; max-width:100% }
  label { display:flex; align-items:center; justify-content:center; min-height:44px; min-width:44px; position:relative; cursor:pointer; user-select:none }
  input { position:absolute; inset:0; height:100%; opacity:0; z-index:1; cursor:pointer; border:0; padding:0 }
  [part=label] { margin:0; margin-inline-start:10px; min-width:0 }
  [part=track] {
    flex:none; display:grid; position:relative; place-items:center;
    background:var(--grow-soft);
    box-shadow:inset 0 0 0 1px var(--grow-border),inset 0 1px 2px #0000000d;
    transition:background-color 145ms, box-shadow 145ms, scale 140ms var(--grow-ease);
  }
  input:checked + [part=track] {
    background:var(--grow-accent); color:var(--grow-on-accent);
    box-shadow:inset 0 0 0 1px var(--grow-active);
  }
  input:focus-visible + [part=track] { outline:2px solid var(--grow-focus); outline-offset:3px }
  @media (forced-colors:active) {
    [part=track] { border:1px solid ButtonText; background:Canvas }
    input:checked + [part=track] { background:Highlight; color:HighlightText; forced-color-adjust:none }
    input:focus-visible + [part=track] { outline-color:Highlight }
    :host(:disabled) [part=track] { border-color:GrayText }
  }
`
class Choice extends Field {
  static observedAttributes = [...attrs, 'checked']
  constructor(role, shape, css) {
    super(
      `<label>
      <input type="checkbox" part="control" role="${role}">
      <span part="track" aria-hidden="true">${shape}</span>
      <span part="label">${caption}</span>
    </label>`,
      choice + css
    )
  }
  get checked() {
    return this._input.checked
  }
  set checked(value) {
    this._input.checked = !!value
    this._sync(true)
  }
}

export class GrowSwitch extends Choice {
  constructor() {
    super(
      'switch',
      '<span part="thumb"></span>',
      `
      [part=track] { width:46px; height:28px; border-radius:30px; background:var(--grow-line) }
      [part=thumb] {
        position:absolute; inset-inline-start:3px; top:3px; width:22px; height:22px; border-radius:50%;
        background:#fff; box-shadow:0 0 0 1px #11242390,0 1px 3px #0002;
        transition:transform var(--grow-time-spring) var(--grow-spring),scale 140ms var(--grow-ease);
      }
      input:checked + span [part=thumb] { transform:translateX(18px) }
      :host(:dir(rtl)) input:checked + span [part=thumb] { transform:translateX(-18px) }
      input:enabled:active + span [part=thumb] { scale:.93; transition-duration:240ms,80ms }
      @media (forced-colors:active) {
        [part=thumb] { background:ButtonText; top:2px; inset-inline-start:2px; forced-color-adjust:none }
        input:checked + span [part=thumb] { background:HighlightText }
      }
    `
    )
  }
}

export class GrowCheckbox extends Choice {
  constructor() {
    super(
      'checkbox',
      svg(check, 15, 'mark'),
      `
      [part=track] { width:21px; height:21px; border-radius:6px; background:var(--grow-surface) }
      input:enabled:active + [part=track] { scale:.92; transition-duration:80ms }
      [part=mark] { opacity:0; transform:scale(.65); transition:opacity 100ms, transform 185ms var(--grow-spring) }
      input:checked + span [part=mark] { opacity:1; transform:none }
    `
    )
  }
}

const rail = 'height:7px; border:0; background:transparent'
const grip = `appearance:none; box-sizing:border-box; width:22px; height:22px; border-radius:50%;
  border:1px solid var(--grow-border); background:white; box-shadow:0 1px 3px #0002;
  transition:scale 130ms var(--grow-ease)`

// Leave the static style blocks available to the stylesheet optimizer.
const rangeParts = `
  input::-webkit-slider-runnable-track { ${rail} }
  input::-moz-range-track { ${rail} }
  input::-webkit-slider-thumb { ${grip}; margin-top:-7.5px }
  input::-moz-range-thumb { ${grip} }
`

export class GrowSlider extends Field {
  static observedAttributes = [...attrs, ...bounds]
  constructor() {
    super(
      `
      <label part="label" for="control">${caption}<span part="value" aria-hidden="true"></span></label>
      <div><span part="track" aria-hidden="true"><span part="fill"></span></span>
        <input id="control" part="control" type="range">
      </div>
    `,
      `
      [part=label] { display:flex; align-items:baseline; gap:0; margin:0 }
      [part=value] { flex-shrink:0; min-width:5ch; max-width:70%; text-align:end; margin-inline-start:auto; padding-inline-start:12px; font-variant-numeric:tabular-nums; color:var(--grow-muted) }
      div { position:relative; display:grid; align-items:center; min-height:44px }
      [part=track] {
        position:absolute; inset-inline:11px; height:7px; border-radius:10px; background:var(--grow-line);
        box-shadow:inset 0 0 0 1px var(--grow-border); pointer-events:none;
      }
      [part=fill] { display:block; border-radius:inherit; height:100%; background:var(--grow-accent); box-shadow:inset 0 0 0 1px var(--grow-active) }
      input { position:relative; appearance:none; cursor:pointer; height:44px; border-radius:10px; background:none; padding:0; touch-action:pan-y pinch-zoom }
      ` +
        rangeParts +
        `
      @media (prefers-reduced-motion:no-preference) {
        input:enabled:active::-webkit-slider-thumb { scale:.93 }
        input:enabled:active::-moz-range-thumb { scale:.93 }
      }
      @media (forced-colors:active) {
        [part=track] { background:ButtonText; forced-color-adjust:none }
        [part=fill] { background:Highlight }
        input::-webkit-slider-thumb { background:Canvas; border:2px solid ButtonText }
        input::-moz-range-thumb { background:Canvas; border:2px solid ButtonText }
      }
    `
    )
    focusByInput(this._input)
    this._fill = this.shadowRoot.querySelector('[part=fill]')
    this._number = this.shadowRoot.querySelector('[part=value]')
  }

  _sync() {
    super._sync()
    const min = Number.isFinite(+this.min) ? +this.min : 0
    const max = this.max === '' || !Number.isFinite(+this.max) ? 100 : +this.max
    const ratio = max > min ? (+this.value - min) / (max - min) : 0
    this._fill.style.width = Math.max(0, Math.min(1, ratio)) * 100 + '%'
    if (this._number.textContent !== this.value) this._number.textContent = this.value
  }
  get valueAsNumber() {
    return this._input.valueAsNumber
  }
  set valueAsNumber(value) {
    this.value = value
  }
}

// String properties mirror the small declarative API without reparsing HTML.
function reflect(Type, names) {
  for (const name of names)
    Object.defineProperty(Type.prototype, name, {
      configurable: true,
      get() {
        return this.getAttribute(name) ?? ''
      },
      set(value) {
        value == null ? this.removeAttribute(name) : this.setAttribute(name, value)
      }
    })
}

reflect(Field, ['label', 'name'])
reflect(GrowInput, ['hint', 'error', 'placeholder', 'autocomplete', ...bounds])
reflect(GrowSlider, bounds)

define('grow-input', GrowInput)
define('grow-switch', GrowSwitch)
define('grow-checkbox', GrowCheckbox)
define('grow-slider', GrowSlider)
