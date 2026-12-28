import { define, emit, mount } from './core.js'

// One scroll lock and one active announcement per document, even with nested dialogs.
const stateKey = Symbol.for('grow-ui/overlays/v1')
function context(doc) {
  return (doc[stateKey] ??= { dialogs: [] })
}

function enter(dialog) {
  const doc = dialog.ownerDocument
  const state = context(doc)
  const { dialogs } = state
  const root = doc.documentElement
  let opener = doc.activeElement
  while (opener?.shadowRoot?.activeElement) opener = opener.shadowRoot.activeElement
  if (!dialogs.length) {
    const { style } = root
    const saved = ['overflow-x', 'overflow-y', 'scrollbar-gutter'].map((name) => [
      name,
      style.getPropertyValue(name),
      style.getPropertyPriority(name)
    ])
    if (
      root.clientWidth < doc.defaultView.innerWidth &&
      !getComputedStyle(root).scrollbarGutter?.includes('stable')
    )
      style.scrollbarGutter = 'stable'
    style.setProperty('overflow', 'hidden', 'important')
    state.restore = () => {
      for (const args of saved) style.setProperty(...args)
    }
  }
  const layer = { dialog, opener }
  dialogs.push(layer)
  return () => {
    const index = dialogs.indexOf(layer)
    dialogs.splice(index, 1)
    if (state.current?.parentNode === dialog) state.current.hide()
    if (state.toast?.parentNode === dialog) state.toast.remove()
    if (!dialogs.length) {
      state.restore()
      state.restore = null
    }
    // Native close normally restores focus. Removing a dialog outright can lose it.
    if (dialogs[index]) dialogs[index].opener = layer.opener
    else if (layer.opener?.isConnected && (!doc.activeElement || doc.activeElement === doc.body))
      layer.opener.focus({ preventScroll: true })
  }
}

// Follow slots and open shadow roots, including controls provided by the caller.
function lastControl(node) {
  if (node.hidden || node.inert || node.matches(':disabled')) return
  const children = node.assignedElements?.({ flatten: true }) ?? node.shadowRoot?.children ?? node.children
  for (let i = children.length - 1; i >= 0; i--) {
    const control = lastControl(children[i])
    if (control) return control
  }
  if (node.tabIndex >= 0 && node.getClientRects().length && getComputedStyle(node).visibility === 'visible')
    return node
}

const dismiss = (label) => `<button type="button" part="close" aria-label="${label}">
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/>
  </svg>
</button>`

const surface = `
  :host{display:contents}
  [part=panel]{
    position:fixed;inset:0;margin:auto;padding:0;
    color:var(--grow-fg);background:var(--grow-surface);font:inherit;text-align:start;
    border:1px solid var(--grow-line);border-radius:var(--grow-radius-panel);
    box-shadow:inset 0 1px 0 #ffffff24,0 2px 5px #07121a12,0 20px 60px -16px #030d1a4d;
    max-inline-size:calc(100% - 32px);max-block-size:calc(100% - 32px);
    max-block-size:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;
    transition:opacity var(--grow-time-exit),transform var(--grow-time-exit) var(--grow-ease),
      display var(--grow-time-exit),overlay var(--grow-time-exit);
    transition-behavior:allow-discrete;
  }
  [part=panel]:not([open]){
    opacity:0;transform:translateY(8px) scale(.985);pointer-events:none;display:none
  }
  [part=panel][open]{display:flex;transition-duration:var(--grow-time-move)}
  @starting-style{
    [part=panel][open]{opacity:0;transform:translateY(8px) scale(.985)}
  }
  button{
    margin-inline-start:auto;display:grid;place-items:center;flex:none;cursor:pointer;
    width:44px;height:44px;padding:0;border:0;background:none;
    border-radius:50%;color:var(--grow-muted);
    transition:background-color var(--grow-time-color),transform var(--grow-time-press) var(--grow-ease)
  }
  button:focus-visible{outline-offset:-4px}
  @media(hover:hover){button:hover{background:var(--grow-soft);color:var(--grow-fg)}}
  button:active{background:var(--grow-soft);transform:scale(.94)}
  @media(prefers-reduced-motion:reduce){button:active{transform:none}}
  @media(forced-colors:active){[part=panel]{border-color:CanvasText}}
`

export class GrowDialog extends HTMLElement {
  static observedAttributes = ['heading', 'open', 'aria-label']
  #dialog
  #title
  #leave

  constructor() {
    super()
    const root = mount(
      this,
      `
      <dialog part="panel" aria-labelledby="heading">
        <header role="presentation"><h2 id="heading" part="heading"></h2>${dismiss('关闭')}</header>
        <section part="body"><slot></slot></section>
        <slot name="footer" part="footer"></slot>
      </dialog>
    `,
      surface +
        `
      dialog[part=panel]{
        inline-size:27rem;flex-direction:column;padding:24px;
        border-radius:var(--grow-radius-large);overflow-wrap:anywhere
      }
      dialog::backdrop{
        background:rgb(3 10 18 / 46%);opacity:0;
        transition:opacity var(--grow-time-exit),display var(--grow-time-exit),overlay var(--grow-time-exit);
        transition-behavior:allow-discrete
      }
      dialog[open]::backdrop{opacity:1;transition-duration:var(--grow-time-move)}
      dialog:not([open])::backdrop{pointer-events:none}
      @starting-style{dialog[open]::backdrop{opacity:0}}
      @media(prefers-reduced-motion:reduce){dialog::backdrop{transition:none}}
      header{display:flex;align-items:center;gap:12px;flex:none;margin-block-end:12px}
      h2{font-size:1.25rem;letter-spacing:-.02em;line-height:1.35;margin:0;font-weight:650;text-wrap:balance}
      button{margin-block:-8px;margin-inline-end:-8px}
      section{min-block-size:3em;overflow:auto;overscroll-behavior:contain;line-height:1.6;outline-offset:-2px;
        color:var(--grow-muted);padding:6px;margin:-6px}
      slot[name=footer]{display:flex;flex-wrap:wrap;justify-content:flex-end;column-gap:10px;flex:none}
      ::slotted([slot=footer]){margin-block-start:20px;max-inline-size:100%}
      dialog>grow-toast::part(panel){
        position:relative;inset:auto;margin:16px 0 0;flex:none;box-shadow:none;
        inline-size:100%;max-inline-size:100%;background:var(--grow-soft);border-radius:var(--grow-radius-control)
      }
      @media(max-height:360px){dialog[part=panel][open]{display:block}section{overflow:visible}}
    `
    )
    const d = (this.#dialog = root.querySelector('dialog'))
    this.#title = root.querySelector('h2')
    const cancel = () => {
      const event = new Event('cancel', { cancelable: true, bubbles: true, composed: true })
      if (this.dispatchEvent(event)) this.close()
    }
    const first = root.querySelector('button')
    first.addEventListener('click', cancel)
    d.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey)
        return
      const body = d.querySelector('section')
      body.tabIndex = body.scrollHeight > body.clientHeight ? 0 : -1
      const last = lastControl(d) ?? first
      if (event.composedPath()[0] !== (event.shiftKey ? first : last)) return
      event.preventDefault()
      const destination = event.shiftKey ? last : first
      destination.focus()
    })
    d.addEventListener('cancel', (event) => {
      event.preventDefault()
      cancel()
    })
    // A drag from inside to outside should never count as a backdrop click.
    const outside = (event) => {
      if (event.target !== d) return false
      const r = d.getBoundingClientRect()
      return (
        event.clientX < r.left ||
        event.clientX >= r.right ||
        event.clientY < r.top ||
        event.clientY >= r.bottom
      )
    }
    let backdrop = false
    d.addEventListener('pointerdown', (event) => {
      backdrop = event.button === 0 && outside(event)
    })
    d.addEventListener('pointercancel', () => {
      backdrop = false
    })
    d.addEventListener('click', (event) => {
      if (backdrop && outside(event)) cancel()
      backdrop = false
    })
    // Slotted forms are not DOM descendants of the internal native dialog.
    this.addEventListener('submit', (event) => {
      const method = event.submitter?.getAttribute('formmethod') ?? event.target.method
      if (method?.toLowerCase() !== 'dialog' || event.target.closest('grow-dialog') !== this) return
      queueMicrotask(() => {
        if (!event.defaultPrevented) this.close(event.submitter?.value)
      })
    })
    d.addEventListener('close', () => {
      if (this.isConnected && !d.open) this.open = false
    })
  }

  get heading() {
    return this.getAttribute('heading') ?? ''
  }
  set heading(value) {
    this.setAttribute('heading', value ?? '')
  }
  get open() {
    return this.hasAttribute('open')
  }
  set open(value) {
    this.toggleAttribute('open', !!value)
  }
  get returnValue() {
    return this.#dialog.returnValue
  }

  showModal() {
    this.open = true
  }
  close(returnValue = '') {
    if (!this.open) return
    this.#dialog.returnValue = String(returnValue)
    this.open = false
  }

  connectedCallback() {
    this.#sync()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#sync()
  }
  disconnectedCallback() {
    this.#finish(false)
  }

  #sync() {
    this.#title.textContent = this.heading || this.getAttribute('aria-label') || '对话框'
    this.#title.hidden = !this.heading
    if (!this.open) return this.#finish(true)
    const d = this.#dialog
    if (d.open) return
    d.returnValue = ''
    this.#leave = enter(d)
    try {
      d.showModal()
      if (!d.open) return
      // WebKit and Firefox can skip autofocus on a light-DOM field in a slot.
      const initial = this.querySelector('[autofocus]')
      if (initial?.closest('grow-dialog') === this) initial.focus()
      else {
        d.scrollTop = 0
        d.querySelector('section').scrollTop = 0
      }
    } finally {
      if (!d.open) this.open = false
    }
  }

  #finish(announce) {
    if (!this.#leave) return
    const leave = this.#leave
    this.#leave = null
    const { returnValue } = this
    this.#dialog.close()
    leave()
    if (announce) emit(this, 'close', { returnValue })
  }
}

export class GrowToast extends HTMLElement {
  #panel
  #message
  #icon
  #timer
  #start
  #previous
  #remaining
  #hover = false

  constructor() {
    super()
    const root = mount(
      this,
      `
      <div part="panel">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="currentColor"/>
          <path fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span part="message" role="status" aria-atomic="true"></span>${dismiss('关闭提示')}
      </div>
    `,
      surface +
        `
      div[part=panel]{
        inset-block-start:auto;inset-block-end:calc(24px + env(safe-area-inset-bottom,0px));
        max-block-size:calc(100dvh - 48px - env(safe-area-inset-bottom,0px));
        inline-size:max-content;max-inline-size:min(27rem,100% - 32px);
        padding:5px 7px 5px 16px;gap:10px;align-items:center;font-size:.9375rem;line-height:1.5
      }
      span{overflow-wrap:anywhere;text-wrap:pretty;padding-block:6px;max-block-size:min(12rem,35vh);overflow:auto}
      div>svg{flex:none;color:var(--grow-accent);stroke:var(--grow-on-accent)}
      div>svg circle{stroke:none}
      [data-tone=error]>svg{color:var(--grow-danger);stroke:var(--grow-surface)}
      @media(forced-colors:active){div>svg circle{fill:Canvas;stroke:CanvasText}div>svg path{stroke:CanvasText}}
    `
    )
    const p = (this.#panel = root.querySelector('div'))
    this.#message = root.querySelector('span')
    this.#icon = root.querySelector('path')
    root.querySelector('button').addEventListener('click', () => this.hide())
    p.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') {
        this.#hover = true
        this.#clock()
      }
    })
    p.addEventListener('pointerleave', () => {
      this.#hover = false
      this.#clock()
    })
    p.addEventListener('focusin', (event) => {
      if (!p.contains(event.relatedTarget)) this.#previous = event.relatedTarget
      this.#clock()
    })
    p.addEventListener('focusout', this.#clock)
  }

  get open() {
    return this.#panel.hasAttribute('open')
  }

  show(message, { tone = 'info', duration = tone === 'error' ? 0 : 3200 } = {}) {
    this.#stop()
    this.#remaining = Number.isFinite(duration) && duration > 0 ? duration : Infinity
    this.#panel.dataset.tone = tone
    this.#icon.setAttribute(
      'd',
      tone === 'success' ? 'M7.5 12l3 3 6-6' : tone === 'error' ? 'M12 7.5v5m0 3v.3' : 'M12 11v5m0-8.5v.3'
    )
    this.#panel.inert = false
    this.#panel.setAttribute('open', '')
    if (this.isConnected) this.#activate()
    this.#message.textContent = String(message)
  }

  hide() {
    if (!this.open) return
    const previous = this.shadowRoot.activeElement && this.#previous
    this.#panel.removeAttribute('open')
    this.#previous = null
    this.#panel.inert = true
    this.#stop()
    this.#hover = false
    this.ownerDocument.removeEventListener('visibilitychange', this.#clock)
    const state = context(this.ownerDocument)
    if (state.current === this) state.current = null
    if (this.isConnected && this.#panel.popover) this.#panel.hidePopover()
    if (previous?.isConnected) previous.focus({ preventScroll: true })
  }

  connectedCallback() {
    if (this.open) this.#activate()
  }
  disconnectedCallback() {
    this.hide()
  }

  #activate() {
    const state = context(this.ownerDocument)
    if (state.current !== this) state.current?.hide()
    state.current = this
    if (this.#panel.showPopover) {
      if (this.parentElement?.localName === 'dialog') this.#panel.popover = null
      else if (!this.#panel.matches(':popover-open')) {
        this.#panel.popover = 'manual'
        this.#panel.showPopover()
      }
    }
    this.ownerDocument.addEventListener('visibilitychange', this.#clock)
    this.#clock()
  }

  #stop() {
    if (this.#timer == null) return
    clearTimeout(this.#timer)
    this.#timer = null
    this.#remaining -= performance.now() - this.#start
  }

  #clock = () => {
    this.#stop()
    if (
      !this.open ||
      this.#hover ||
      this.ownerDocument.hidden ||
      this.#panel.matches(':focus-within') ||
      this.#remaining === Infinity
    )
      return
    this.#start = performance.now()
    this.#timer = setTimeout(() => this.hide(), this.#remaining)
  }
}

export function notify(message, options) {
  const state = context(document)
  const modal = state.dialogs.at(-1)?.dialog
  const parent = modal ?? document.body
  const toast = (state.toast ??= document.createElement('grow-toast'))
  // Keep a modal's action buttons usable even when its content fills the viewport.
  if (toast.parentNode !== parent)
    parent.insertBefore(toast, modal?.querySelector('slot[name=footer]') ?? null)
  toast.show(message, options)
  return toast
}

define('grow-dialog', GrowDialog)
define('grow-toast', GrowToast)
