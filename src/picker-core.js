import { emit, mount } from './core.js'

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
  .frame:has([aria-expanded=true]){border-color:var(--_focus)}
  .frame:has(.text:focus-visible){outline:2px solid var(--_focus);outline-offset:2px;border-color:var(--_focus)}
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
    .frame:has(.text:focus-visible){outline-color:Highlight}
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

export { Picker, action, common, control, number, reflect, setAttr, text }
