import { svg } from '../icons/internal.js'
import { close } from '../icons/paths/core.js'
import { playMotion, define, emit, mount, bindLanguage, message as msg } from './core.js'
import { bounds, basePlacement, clamp, floatingCSS, watchLayer } from './anchor.js'

const tips = Symbol.for('grow-ui.tooltip.related')
function hoverState(el) {
  const scope = el.parentElement || el.getRootNode()
  return (scope[tips] ??= { warmUntil: 0 })
}

const css =
  floatingCSS +
  `
  :host{display:inline-flex;min-width:0;max-width:100%;vertical-align:middle;
    color:var(--grow-fg);font-size:14px;line-height:1.55;text-align:start}
  [part=trigger]{display:inline-flex;align-items:center;justify-content:center;max-width:100%;
    gap:7px;font-weight:550;min-height:42px;line-height:1.4;
    background:var(--grow-soft);border:1px solid var(--grow-line);color:var(--grow-fg);
    border-radius:var(--grow-radius-control);padding:8px 14px;cursor:pointer;touch-action:manipulation;
    transition:background-color .16s,transform .12s var(--grow-ease)}
  [part=trigger] slot{pointer-events:none}
  :host([open]) [part=trigger]{background:color-mix(in srgb,var(--grow-active) 12%, var(--grow-surface));color:var(--grow-focus)}
  [part=trigger]:active,button:enabled:active{transform:translateY(1px)}
  [part=trigger]:disabled{opacity:.5;cursor:not-allowed}
  [part=panel]{padding:16px;inline-size:var(--grow-popover-width,270px);max-inline-size:calc(100vw - 32px);
    overflow-wrap:anywhere;border-radius:var(--grow-radius-panel);font-size:14px}
  [role=tooltip]{font-size:13px;padding:7px 12px;border-radius:10px;inline-size:max-content;
    max-inline-size:min(260px,100vw - 32px);color:var(--grow-canvas);background:var(--grow-fg);border:none}
  :host([data-tip]) [part=trigger]{padding:7px 12px;background:none;border:0}
  [part=heading]{display:block;font-weight:650;margin-bottom:5px;font-size:15px}
  [part=panel] p{margin:0;color:var(--grow-muted)}
  [part=actions]{margin-top:16px;display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
  [part=actions] button{cursor:pointer;min-height:40px;min-width:64px;padding:6px 12px;appearance:none;
    border:0;border-radius:11px;background:var(--grow-soft);color:var(--grow-fg);font-weight:550}
  button[part=confirm]{background:var(--grow-accent);color:var(--grow-on-accent)}
  :host([danger]) button[part=confirm]{background:var(--grow-danger);color:var(--grow-surface)}
  [part=panel]::slotted(*){max-inline-size:100%}
  [part=bridge]{position:fixed;height:9px;background:transparent}
  @media(hover:hover){[part=trigger]:enabled:hover,[part=actions] button:hover{filter:brightness(1.05)}}
  @media(pointer:coarse){button{min-height:44px!important}}
  @media(forced-colors:active){button{outline:1px solid ButtonText}}
`
class Flyout extends HTMLElement {
  static observedAttributes = [
    'label',
    'text',
    'disabled',
    'open',
    'heading',
    'prompt',
    'confirm-text',
    'cancel-text',
    'placement'
  ]
  constructor(mode) {
    super()
    this.tip = mode === 'tip'
    this.confirming = mode === 'confirm'
    this._mode = mode
    const content = this.tip
      ? '<span part="tip"></span>'
      : `<strong part="heading"></strong>${this.confirming ? '<p part="message"></p><div part="actions"><button type="button" part="cancel"></button><button type="button" part="confirm"></button></div>' : '<slot></slot>'}`
    const root = mount(
      this,
      `<button type="button" part="trigger">
      <slot ${this.tip ? '' : 'name="trigger"'}><span></span></slot></button>
      <div popover="manual" id="layer" hidden>
        <div part="panel" id="panel" role="${this.tip ? 'tooltip' : 'dialog'}">${content}</div>
        <div part="bridge" aria-hidden="true"></div>
      </div>`,
      css
    )
    this._button = root.querySelector('button')
    this._panel = root.getElementById('panel')
    this._layer = root.getElementById('layer')
    this._bridge = root.querySelector('[part=bridge]')
    this._button.setAttribute('aria-controls', 'panel')
    if (this.tip) this._button.setAttribute('aria-describedby', 'panel')
    else {
      this._button.setAttribute('aria-haspopup', 'dialog')
      this._button.setAttribute('aria-expanded', 'false')
    }
    this._button.addEventListener('pointerdown', () => {
      this._byPointer = true
      this._cancelTimers()
    })
    this._button.addEventListener('blur', () => {
      this._byPointer = false
    })
    this._button.addEventListener('focus', () => {
      if (this.tip && !this._byPointer) this.show()
    })
    this._button.addEventListener('click', (e) => {
      this._cancelTimers()
      if (this.tip && !this._byPointer && e.detail === 0) this.show()
      else if (this.open) this.hide()
      else this.show()
      this._byPointer = false
    })
    this.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || (!this.tip && !this.hasAttribute('hover'))) return
      this._cancelTimers()
      if (this.open) return
      const delay =
        this.tip && hoverState(this).warmUntil > performance.now()
          ? 0
          : this.hasAttribute('delay')
            ? Math.max(0, Number(this.getAttribute('delay')))
            : this.tip
              ? 400
              : 560
      this._enter = setTimeout(() => this.show(false), delay)
    })
    this.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || (!this.tip && !this.hasAttribute('hover'))) return
      this._cancelTimers()
      if (!this.open) return
      if (this.tip) hoverState(this).warmUntil = performance.now() + 400
      if (!this._panel.matches(':focus-within') && !this._button.matches(':focus-visible'))
        this._exit = setTimeout(() => this.hide(false), 180)
    })
    this.addEventListener('focusout', () => {
      queueMicrotask(() => {
        // Focus propagation stops at a top-layer popover in some browsers.
        const inside = this.contains(this.getRootNode().activeElement)
        if (
          this.isConnected &&
          this.open &&
          !inside &&
          !this.matches(':focus-within') &&
          !this._panel.matches(':hover')
        )
          this.hide(false)
      })
    })
    if (this.confirming) {
      this._accept = root.querySelector('[part=confirm]')
      this._reject = root.querySelector('[part=cancel]')
      this._accept.addEventListener('click', () => {
        if (
          this.dispatchEvent(new CustomEvent('confirm', { bubbles: true, composed: true, cancelable: true }))
        )
          this.hide()
      })
      this._reject.addEventListener('click', () => this._dismiss(true))
    }
  }
  connectedCallback() {
    bindLanguage(this, () => {
      this._sync()
      if (this.open) this._place()
    })
    this.toggleAttribute('data-tip', this.tip)
    this._sync()
    if (this.hasAttribute('open')) this.show()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.hide(false)
  }
  _cancelTimers() {
    clearTimeout(this._enter)
    clearTimeout(this._exit)
  }
  attributeChangedCallback(name, old, v) {
    if (this._guard || old === v || !this.isConnected) return
    if (name === 'open') return v === null ? this.hide(false) : this.show()
    this._sync()
    if (this.disabled) this.hide(false)
    else if (this.open) this._place()
  }
  get open() {
    return !!this._cleanup
  }
  set open(v) {
    v ? this.show() : this.hide()
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  focus(opts) {
    this._button.focus(opts)
  }
  click() {
    this._button.click()
  }
  _sync() {
    const attr = (name) => this.getAttribute(name) || ''
    const label =
      attr('label') ||
      (this.tip ? msg(this, '提示') : this.confirming ? msg(this, '确认') : msg(this, '更多'))
    this._button.querySelector('span').textContent = label
    if (attr('label')) this._button.setAttribute('aria-label', label)
    else this._button.removeAttribute('aria-label')
    this._button.disabled = this.disabled
    if (this.tip) this._panel.firstChild.textContent = attr('text')
    else {
      const title = this._panel.querySelector('strong')
      title.textContent = attr('heading')
      title.hidden = !title.textContent
      this._panel.setAttribute('aria-label', title.textContent || label)
      if (this.confirming) {
        this._panel.querySelector('p').textContent = attr('prompt') || msg(this, '要继续吗？')
        this._accept.textContent = attr('confirm-text') || msg(this, '确认')
        this._reject.textContent = attr('cancel-text') || msg(this, '取消')
      }
    }
  }
  _dismiss(restore) {
    if (this.confirming && this.open) emit(this, 'cancel')
    this.hide(restore)
  }
  show(focus = true) {
    this._cancelTimers()
    if (!this.isConnected || this.open || this.disabled || (this.tip && !this.getAttribute('text'))) return
    this._guard = true
    this.setAttribute('open', '')
    this._guard = false
    if (!this.tip) this._button.setAttribute('aria-expanded', 'true')
    if (this.tip) {
      const state = hoverState(this)
      state.current?.hide(false)
      state.current = this
    }
    this._cleanup = watchLayer(
      this,
      this._button,
      this._layer,
      () => this._place(),
      (restore) => this._dismiss(restore),
      { passThrough: this.tip }
    )
    this._observer = new ResizeObserver(() => {
      if (this.open) this._place()
    })
    this._observer.observe(this._panel)
    if (focus && !this.tip) {
      const first =
        this._reject ||
        this.querySelector('[autofocus],grow-input,grow-button:not([slot=trigger]),button,a[href],input')
      if (first) first.focus({ preventScroll: true })
    }
    emit(this, 'grow-open')
  }
  hide(restore = true) {
    this._cancelTimers()
    if (!this.open) return
    if (this.tip) {
      const state = hoverState(this)
      if (state.current === this) state.current = null
    }
    this._observer.disconnect()
    this._cleanup()
    this._cleanup = null
    this._guard = true
    this.removeAttribute('open')
    this._guard = false
    if (!this.tip) this._button.setAttribute('aria-expanded', 'false')
    if (restore && !this.tip && this.isConnected) this.focus({ preventScroll: true })
    emit(this, 'grow-close')
  }
  _place() {
    const r = this._button.getBoundingClientRect()
    const room = bounds(this)
    const p = this._panel
    const width = p.offsetWidth
    const h = p.scrollHeight + 2
    const place = basePlacement(
      r,
      room,
      width,
      h,
      false,
      this.getAttribute('placement') === 'top' || (this.tip && this.getAttribute('placement') !== 'bottom')
    )
    const x = clamp(r.left + (r.width - width) / 2, room.left, room.right - width)
    this._layer.style.left = x + 'px'
    this._layer.style.top = place.y + 'px'
    p.style.maxHeight = place.heightMax + 'px'
    p.dataset.side = place.up ? 'top' : 'bottom'
    p.style.transformOrigin =
      clamp(r.left + r.width / 2 - x, 12, width - 12) + 'px ' + (place.up ? 'bottom' : 'top')
    const start = Math.max(r.left, x)
    const end = Math.min(r.right, x + width)
    Object.assign(this._bridge.style, {
      left: start + 'px',
      width: Math.max(0, end - start) + 'px',
      top: (place.up ? r.top - 8 : r.bottom) + 'px'
    })
  }
}
export class GrowTooltip extends Flyout {
  constructor() {
    super('tip')
  }
}
export class GrowPopover extends Flyout {
  constructor() {
    super('popover')
  }
}
export class GrowPopconfirm extends Flyout {
  constructor() {
    super('confirm')
  }
}

define('grow-tooltip', GrowTooltip)
define('grow-popover', GrowPopover)
define('grow-popconfirm', GrowPopconfirm)

export class GrowInbox extends HTMLElement {
  static observedAttributes = ['expanded', 'heading', 'empty']
  #items = []
  #id = 0
  #root
  #list
  #count
  #toggle
  #status
  constructor() {
    super()
    this.#root = mount(
      this,
      `
      <header><strong></strong><span part="count"></span><button id="read" type="button">全部已读</button></header>
      <div part="items" id="cards" role="list"></div>
      <div part="empty" hidden></div>
      <button id="toggle" type="button" aria-controls="cards"></button>
      <div role="status" id="status"></div>`,
      `
      :host{display:block;width:100%;max-width:400px;min-width:0;color:var(--grow-fg);font-size:14px;line-height:1.5}
      header{display:flex;align-items:center;gap:9px}
      #read{margin-inline-start:auto;font-size:13px}
      #read:disabled{color:var(--grow-muted);cursor:default}
      button{border:none;cursor:pointer;color:var(--grow-focus);background:transparent;font:inherit;
        font-weight:550;min-height:42px;touch-action:manipulation;padding:4px;overflow-wrap:anywhere;border-radius:10px}
      button:enabled:hover{background:var(--grow-soft)}
      [part=count]{background:var(--grow-accent);color:var(--grow-on-accent);padding:1px 7px;font-size:12px;
        font-weight:650;font-variant-numeric:tabular-nums;border-radius:20px}
      [part=items]{display:grid;gap:8px;isolation:isolate;position:relative;padding-bottom:var(--extra,0px)}
      section{position:relative;z-index:1;min-height:78px;display:flex;align-items:center;flex-wrap:wrap;
        border:1px solid var(--grow-line);border-radius:18px;padding:12px 8px 12px 16px;
        background:var(--grow-surface);box-shadow:0 4px 10px -5px #0001}
      section[data-read]{color:var(--grow-muted)}
      section:not([data-read]) b::before{content:"";display:inline-block;width:7px;height:7px;margin-inline-end:7px;background:var(--grow-active);border-radius:50%}
      [part=items][data-stacked]::before,[part=items][data-stacked]::after{content:'';position:absolute;
        background:var(--grow-soft);border:1px solid var(--grow-line);border-radius:18px;
        inset:18px 9px calc(var(--extra) - 9px);z-index:0}
      [part=items][data-stacked]::after{inset:21px 18px 0;z-index:-1}
      [part=items][data-stacked='2']::after{display:none}
      section>div{min-width:0;flex:1;overflow-wrap:anywhere}
      p{margin:3px 0 0;font-size:13px;color:var(--grow-muted)}
      [part=close]{color:var(--grow-muted);min-width:42px;display:grid;place-items:center}
      [part=action]{font-size:13px;margin-top:4px}
      [part=empty]{font-size:13px;text-align:center;color:var(--grow-muted);padding:18px}
      #toggle{display:block;text-align:center;width:100%;margin-top:6px;font-size:13px}
      #status{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
    `
    )
    this.#list = this.#root.querySelector('[part=items]')
    this.#count = this.#root.querySelector('[part=count]')
    this.#toggle = this.#root.querySelector('#toggle')
    this.#status = this.#root.querySelector('#status')
    this.#toggle.onclick = () => {
      this.expanded = !this.expanded
    }
    this.#root.getElementById('read').onclick = () => this.markRead()
    this.#list.addEventListener('click', (e) => {
      const target = e.target.closest('button')
      if (!target) return
      const id = target.closest('section').dataset.id
      if (target.part.contains('close')) return this.dismiss(id)
      const item = this.#items.find((x) => x.id === id)
      this.markRead(id)
      emit(this, 'action', { id, item: { ...item } })
    })
  }
  get expanded() {
    return this.hasAttribute('expanded')
  }
  set expanded(v) {
    this.toggleAttribute('expanded', !!v)
  }
  get items() {
    return this.#items.map((x) => ({ ...x }))
  }
  set items(v) {
    this.#items = []
    if (Array.isArray(v)) for (const item of [...v].reverse()) this.#insert(item)
    this.#paint()
  }
  get unread() {
    return this.#items.filter((x) => !x.read).length
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
  connectedCallback() {
    bindLanguage(this, () => this.#paint())
    this.#paint()
  }
  attributeChangedCallback(k, old, v) {
    if (old !== v && this.isConnected) this.#paint()
  }
  #insert(item) {
    const id = String(item.id ?? 'msg-' + ++this.#id)
    const old = this.#items.find((x) => x.id === id)
    if (old) Object.assign(old, item, { id })
    else this.#items.unshift({ read: false, ...item, id })
    return id
  }
  add(item) {
    const id = this.#insert(item)
    this.#paint()
    this.#status.textContent = String(item.title ?? msg(this, '新消息'))
    emit(this, 'change', { id, unread: this.unread })
    return id
  }
  dismiss(id) {
    const i = this.#items.findIndex((x) => x.id === String(id))
    if (i === -1) return
    const [item] = this.#items.splice(i, 1)
    this.#paint()
    emit(this, 'dismiss', { id: item.id, item })
    emit(this, 'change', { id: item.id, unread: this.unread })
  }
  markRead(id) {
    for (const item of this.#items) if (id == null || item.id === String(id)) item.read = true
    this.#paint()
    emit(this, 'change', { id, unread: this.unread })
  }
  clear() {
    this.#items = []
    this.#paint()
    emit(this, 'change', { unread: 0 })
  }
  #paint() {
    if (!this.isConnected) return
    const previous = new Map([...this.#list.children].map((node) => [node.dataset.id, node]))
    const before = new Map([...previous].map(([k, node]) => [k, node.getBoundingClientRect()]))
    const focused = this.#root.activeElement
    const wasFocused = focused?.closest('section')
    const index = wasFocused ? [...this.#list.children].indexOf(wasFocused) : -1
    let count = this.#items.length
    this.#root.querySelector('strong').textContent = this.getAttribute('heading') || msg(this, '通知')
    this.#count.textContent = this.unread > 99 ? '99+' : String(this.unread)
    this.#count.hidden = !this.unread
    this.#root.getElementById('read').disabled = !this.unread
    const empty = this.#root.querySelector('[part=empty]')
    empty.hidden = !!count
    empty.textContent = this.getAttribute('empty') || msg(this, '暂无新通知')
    this.#toggle.textContent = this.expanded ? msg(this, '收起通知') : msg(this, '展开全部 {} 条通知', count)
    this.#toggle.hidden = count <= 1
    this.#toggle.setAttribute('aria-expanded', String(this.expanded))
    this.#list.style.setProperty(
      '--extra',
      this.expanded ? '0px' : Math.max(0, Math.min(count - 1, 2)) * 9 + 'px'
    )
    if (!this.expanded && count > 1) this.#list.dataset.stacked = String(count)
    else delete this.#list.dataset.stacked
    const visible = this.expanded ? this.#items : this.#items.slice(0, 1)
    for (let i = 0; i < visible.length; i++) {
      const item = visible[i]
      let node = previous.get(item.id)
      if (!node) {
        node = document.createElement('section')
        node.setAttribute('role', 'listitem')
        node.setAttribute('part', 'item')
        node.dataset.id = item.id
        node.innerHTML = `<div><b></b><p></p><button type="button" part="action"></button></div><button type="button" part="close">${svg(close, 18)}</button>`
      }
      node.toggleAttribute('data-read', Boolean(item.read))
      node.querySelector('b').textContent = item.title ?? ''
      node.querySelector('p').textContent = item.message ?? ''
      const action = node.querySelector('[part=action]')
      action.hidden = !item.action
      action.textContent = item.action ?? ''
      node
        .querySelector('[part=close]')
        .setAttribute('aria-label', msg(this, '移除 ') + (item.title ?? msg(this, '通知')))
      if (node !== this.#list.children[i]) this.#list.insertBefore(node, this.#list.children[i] || null)
    }
    for (const node of [...this.#list.children].slice(visible.length)) node.remove()
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      for (const el of this.#list.children) {
        const old = before.get(el.dataset.id)
        const dy = old ? old.top - el.getBoundingClientRect().top : -18
        if (Math.abs(dy) > 1)
          playMotion(
            el,
            [
              { transform: 'translateY(' + dy + 'px)', opacity: old ? 1 : 0 },
              { transform: 'none', opacity: 1 }
            ],
            { duration: old ? 300 : 240, easing: 'cubic-bezier(.22,.8,.3,1)' }
          )
      }
    }
    if (index >= 0 && this.#root.activeElement !== focused) {
      const replacement = this.#list.children[Math.min(index, visible.length - 1)]
      const next = focused.isConnected ? focused : replacement?.querySelector('[part=close]')
      if (next) next.focus({ preventScroll: true })
      else {
        empty.tabIndex = -1
        empty.focus({ preventScroll: true })
      }
    }
  }
}
define('grow-inbox', GrowInbox)
