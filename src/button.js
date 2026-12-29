import { define, mount } from './core.js'

const css = `
  :host{display:inline-flex;vertical-align:middle;max-width:100%;font-size:14px;--pad:18px;--height:44px;--gap:8px}
  :host([size="sm"]){--height:36px;--pad:13px;--gap:6px;font-size:13px}
  :host([size="lg"]){--height:50px;--pad:23px;--gap:10px;font-size:16px}
  :host([block]){display:flex}
  button,a{
    --bg:var(--grow-accent);--ink:var(--grow-on-accent);--edge:var(--grow-active);
    --high:#ffffff46;--low:#00000014;--lift:0 2px 4px #0000000d,0 1px 2px #0001;
    position:relative;display:inline-flex;justify-content:center;align-items:center;flex:1;
    font:inherit;font-weight:600;letter-spacing:inherit;min-width:0;min-height:var(--height);
    line-height:1.4;padding:6px var(--pad);border:1px solid var(--edge);cursor:pointer;
    text-decoration:none;color:var(--ink);background:var(--bg);
    box-shadow:inset 0 1px var(--high),inset 0 -1px var(--low),var(--lift);
    border-radius:var(--grow-button-radius,var(--grow-radius-control));touch-action:manipulation;
    transition:transform var(--grow-time-press) var(--grow-ease),box-shadow var(--grow-time-shadow),
      background-color var(--grow-time-color),filter var(--grow-time-color),border-color var(--grow-time-color)
  }
  :host([shape="pill"]) :is(button,a){border-radius:100vmax}
  :host([shape="square"]) :is(button,a){width:var(--height);height:var(--height);padding:0}
  :host([shape="circle"]) :is(button,a){width:var(--height);height:var(--height);padding:0;border-radius:50%}
  :host([variant="secondary"]) :is(button,a){--bg:color-mix(in srgb,var(--grow-secondary) 4%,var(--grow-surface));--ink:var(--grow-fg);--edge:var(--grow-line);--high:#ffffff10;--low:#0000000c}
  :host([variant="accent-secondary"]) :is(button,a){--bg:var(--grow-secondary);--ink:var(--grow-on-secondary);--edge:var(--grow-secondary-active)}
  :host([variant="neutral"]) :is(button,a){--bg:var(--grow-fg);--ink:var(--grow-canvas);--high:#ffffff25}
  :host([variant="danger"]) :is(button,a){--bg:var(--grow-danger);--ink:var(--grow-surface);--edge:var(--bg)}
  :host([variant="soft"]) :is(button,a){background:var(--grow-soft);color:var(--grow-fg);border-color:transparent;box-shadow:none}
  :host(:is([variant="ghost"],[variant="link"])) :is(button,a){background:transparent;color:inherit;box-shadow:none;border-color:transparent}
  :host([variant="link"]) :is(button,a){padding-inline:0;font-weight:inherit;min-height:unset;text-align:inherit}
  [part=content]{pointer-events:none;display:inline-flex;align-items:center;justify-content:center;gap:var(--gap);min-width:0;overflow-wrap:anywhere}
  @media(hover:hover) and (pointer:fine){
    :is(button,a):not([aria-disabled]):hover{filter:brightness(1.045);border-color:color-mix(in srgb,var(--ink) 22%,transparent)}
    :host([variant="ghost"]) :is(button,a):not([aria-disabled]):hover{background:var(--grow-soft);border-color:transparent}
    :host([variant="link"]) :is(button,a):not([aria-disabled]):hover{color:var(--grow-active);border-color:transparent}
  }
  :is(button,a):not([aria-disabled]):active{
    transform:translateY(1px);filter:brightness(.94);
    box-shadow:inset 0 2px 4px #0002,inset 0 -1px #ffffff14,0 0 0 transparent,0 0 0 transparent
  }
  :host([variant="ghost"]) :is(button,a):not([aria-disabled]):active{background:var(--grow-soft)}
  :host([disabled]) :is(button,a){opacity:.48;cursor:not-allowed}
  :host([loading]) :is(button,a){cursor:progress}
  :host([loading]) [part=content]{opacity:0}
  :host([loading]) :is(button,a)::after{
    content:'';position:absolute;border:2px solid currentColor;border-inline-end-color:transparent;
    width:1.15em;height:1.15em;border-radius:50%;animation:spin .64s linear infinite
  }
  @keyframes spin{to{transform:rotate(1turn)}}
  @media(forced-colors:active){button,a{border:1px solid ButtonText}}
`

export class GrowButton extends HTMLElement {
  static formAssociated = true
  static observedAttributes = [
    'href',
    'target',
    'download',
    'skip-tab',
    'disabled',
    'loading',
    'aria-label',
    'aria-expanded',
    'aria-haspopup',
    'aria-pressed',
    'aria-current'
  ]
  #control
  #internals
  #disabledByForm = false

  constructor() {
    super()
    this.#internals = this.attachInternals?.()
    mount(this, '', css)
    this.addEventListener(
      'click',
      (event) => {
        if (this.#blocked) {
          event.preventDefault()
          event.stopImmediatePropagation()
        }
      },
      true
    )
  }

  get #blocked() {
    return this.disabled || this.#disabledByForm || this.loading
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(value) {
    this.toggleAttribute('disabled', Boolean(value))
  }
  get loading() {
    return this.hasAttribute('loading')
  }
  set loading(value) {
    this.toggleAttribute('loading', Boolean(value))
  }
  get form() {
    return this.#internals?.form ?? this.closest('form')
  }
  formDisabledCallback(value) {
    this.#disabledByForm = value
    this.#sync()
  }
  connectedCallback() {
    this.#sync()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#sync()
  }
  focus(options) {
    this.#control?.focus(options)
  }
  click() {
    this.#control?.click()
  }

  #sync() {
    const tag = this.hasAttribute('href') ? 'a' : 'button'
    if (tag !== this.#control?.localName) {
      const node = document.createElement(tag)
      if (tag === 'button') {
        node.type = 'button'
        node.addEventListener('click', (event) => this.#activate(event))
      }
      node.part.add('base')
      node.innerHTML = '<span part="content"><slot></slot></span>'
      this.#control?.remove()
      this.shadowRoot.append(node)
      this.#control = node
    }
    const node = this.#control
    if (tag === 'button') node.disabled = this.disabled || this.#disabledByForm
    if (this.hasAttribute('skip-tab')) node.tabIndex = -1
    else node.removeAttribute('tabindex')
    for (const name of [
      'aria-label',
      'aria-expanded',
      'aria-haspopup',
      'aria-pressed',
      'aria-current',
      'href',
      'target',
      'download'
    ]) {
      const value = this.getAttribute(name)
      if (value === null || (name === 'href' && this.#blocked)) node.removeAttribute(name)
      else node.setAttribute(name, value)
    }
    if (tag === 'a' && node.target === '_blank') node.rel = 'noopener'
    if (this.#blocked) node.setAttribute('aria-disabled', 'true')
    else node.removeAttribute('aria-disabled')
    if (this.loading) node.setAttribute('aria-busy', 'true')
    else node.removeAttribute('aria-busy')
  }

  #activate(event) {
    const type = this.getAttribute('type')
    const form = this.form
    if (!form || !['submit', 'reset'].includes(type)) return
    // A custom element is not a native submitter. A transient button gives the
    // form its normal validation and submitter name/value without a second click.
    setTimeout(() => {
      if (event.defaultPrevented || this.#blocked || !this.isConnected || this.form !== form) return
      if (type === 'reset') return form.reset()
      const proxy = document.createElement('button')
      proxy.hidden = true
      proxy.name = this.getAttribute('name') || ''
      proxy.value = this.getAttribute('value') || ''
      form.append(proxy)
      try {
        form.requestSubmit(proxy)
      } finally {
        proxy.remove()
      }
    })
  }
}
define('grow-button', GrowButton)
