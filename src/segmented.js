import { upgradeProps, define, mount, emit, focusByInput } from './core.js'

export class GrowOption extends HTMLElement {
  constructor() {
    super()
    mount(
      this,
      '<button role="radio" part="base" type="button"><slot></slot></button>',
      `
      :host{display:flex;min-width:0;position:relative;z-index:1;flex:1 0 auto}
      button{display:inline-flex;justify-content:center;align-items:center;
        gap:6px;min-height:36px;padding:6px 14px;width:100%;border:none;cursor:pointer;
        color:var(--grow-muted);background:transparent;font-weight:550;line-height:1.5;
        white-space:nowrap;border-radius:10px;transition:color .16s;touch-action:manipulation}
      /* Hit-test the button, including taps directly over its slotted text. */
      slot{pointer-events:none}
      button:focus-visible,button[data-input=key]:focus{outline-offset:-2px}
      button:disabled{opacity:.46;cursor:not-allowed}
      button[aria-checked="true"]{color:var(--grow-fg)}
      @media(hover:hover){button:not(:disabled):hover{color:var(--grow-fg)}}
      @media(forced-colors:active){button[aria-checked="true"]{outline:1px solid Highlight}}
    `
    )
    focusByInput(this.control)
  }
  connectedCallback() {
    upgradeProps(this, ['value', 'disabled'])
  }
  get control() {
    return this.shadowRoot.querySelector('button')
  }
  get value() {
    return this.getAttribute('value') ?? this.textContent.trim()
  }
  set value(v) {
    this.setAttribute('value', v)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  focus(options) {
    this.control.focus(options)
  }
  click() {
    this.control.click()
  }
}
define('grow-option', GrowOption)

// A parent may connect before its children are upgraded during innerHTML parsing.
const optionValue = (el) => el.getAttribute('value') ?? el.textContent.trim()
const available = (el) => !el.hidden && !el.hasAttribute('disabled')

export class GrowSegmented extends HTMLElement {
  static observedAttributes = ['value', 'disabled', 'label', 'aria-label']
  static formAssociated = true
  #internals = this.attachInternals?.()
  #initial
  #user
  #mutations = new MutationObserver(() => this.#sync())
  #resize = new ResizeObserver(() => this.#place(false))
  #disabledByForm = false
  #track
  #indicator
  #selected
  constructor() {
    super()
    const root = mount(
      this,
      '<div part="track" role="radiogroup"><i part="indicator"></i><slot></slot></div>',
      `
      :host{display:inline-flex;vertical-align:middle;max-width:100%;font-size:14px}
      div{isolation:isolate;display:flex;position:relative;background:var(--grow-soft);border-radius:14px;
        gap:2px;padding:4px;flex:1;max-width:100%;overflow:auto;scrollbar-width:thin}
      i{position:absolute;inset:4px auto 4px 0;pointer-events:none;border-radius:10px;
        box-shadow:0 1px 3px #0002,0 2px 6px #00000008,inset 0 0 0 1px var(--grow-line);
        background:var(--grow-surface)}
      i[data-slide]{transition:transform var(--grow-time-move) var(--grow-ease),width var(--grow-time-move) var(--grow-ease)}
      @media(pointer:coarse){::slotted(grow-option){min-height:44px}}
    `
    )
    this.#track = root.querySelector('div')
    this.#indicator = root.querySelector('i')
    root.querySelector('slot').addEventListener('slotchange', () => this.#sync())
    this.addEventListener('click', (e) => {
      const target = e.composedPath().find((n) => n.localName === 'grow-option')
      if (target && target.parentElement === this && !e.defaultPrevented) this.#choose(target)
    })
    this.addEventListener('keydown', (e) => {
      if (
        this.disabled ||
        this.#disabledByForm ||
        e.defaultPrevented ||
        e.isComposing ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return
      const enabled = this.options.filter(available)
      if (!enabled.length) return
      const dir = getComputedStyle(this).direction === 'rtl' ? -1 : 1
      const i = enabled.indexOf(this.#selected)
      const next = {
        ArrowRight: i + dir,
        ArrowLeft: i - dir,
        ArrowUp: i - 1,
        ArrowDown: i + 1,
        Home: 0,
        End: enabled.length - 1
      }[e.key]
      if (typeof next !== 'number') return
      e.preventDefault()
      const option = enabled[(next + enabled.length) % enabled.length]
      this.#choose(option)
      option.focus()
    })
  }

  connectedCallback() {
    this.#initial ??= this.getAttribute('value') ?? ''
    upgradeProps(this, ['value', 'disabled'])
    // During an innerHTML upgrade the group can connect before its options.
    queueMicrotask(() => {
      if (this.isConnected) this.#sync()
    })
    this.#mutations.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['disabled', 'hidden', 'value', 'label', 'aria-label']
    })
    this.#sync()
  }
  disconnectedCallback() {
    this.#mutations.disconnect()
    this.#resize.disconnect()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#sync()
  }
  formDisabledCallback(disabled) {
    this.#disabledByForm = disabled
    this.#sync()
  }
  formResetCallback() {
    this.value = this.#initial
  }
  formStateRestoreCallback(v) {
    this.value = v
  }

  get options() {
    return Array.from(this.children).filter((option) => option.localName === 'grow-option')
  }
  get value() {
    return this.#selected ? optionValue(this.#selected) : ''
  }
  set value(v) {
    this.setAttribute('value', String(v))
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  focus(opts) {
    this.#selected?.focus(opts)
  }

  #choose(option) {
    if (this.disabled || this.#disabledByForm || !available(option) || this.#selected === option) return
    this.#user = true
    this.value = option.value
    this.#user = false
    emit(this, 'input')
    emit(this, 'change')
  }
  #sync() {
    const options = this.options
    const enabled = options.filter(available)
    this.#selected = enabled.find((o) => optionValue(o) === this.getAttribute('value')) ?? enabled[0]
    this.#track.setAttribute(
      'aria-label',
      this.getAttribute('label') || this.getAttribute('aria-label') || ''
    )
    this.#resize.disconnect()
    for (const option of options) {
      const on = this.#selected === option
      const control = option.control
      if (!control) continue
      control.disabled = option.disabled || this.disabled || this.#disabledByForm
      control.tabIndex = on ? 0 : -1
      control.setAttribute('aria-checked', String(on))
      const label = option.getAttribute('label') || option.getAttribute('aria-label')
      if (label) control.setAttribute('aria-label', label)
      else control.removeAttribute('aria-label')
      this.#resize.observe(option)
    }
    this.#internals?.setFormValue(this.#selected ? this.value : null)
    this.#place(this.#user)
  }
  #place(slide) {
    const el = this.#selected
    this.#indicator.hidden = !el
    if (!el) return
    // offsetParent can skip a positioned ancestor across a slot boundary.
    const box = el.getBoundingClientRect()
    const track = this.#track.getBoundingClientRect()
    const left = box.left - track.left + this.#track.scrollLeft
    const transform = 'translateX(' + left + 'px)'
    const width = box.width + 'px'
    if (slide && (box.left < track.left || box.right > track.right)) {
      this.#track.scrollLeft = left - (track.width - box.width) / 2
    }
    const style = this.#indicator.style
    if (
      Math.abs((parseFloat(style.transform.slice(11)) || 0) - left) < 0.01 &&
      Math.abs((parseFloat(style.width) || 0) - box.width) < 0.01
    )
      return
    this.#indicator.toggleAttribute('data-slide', !!slide)
    style.width = width
    style.transform = transform
  }
}
define('grow-segmented', GrowSegmented)
