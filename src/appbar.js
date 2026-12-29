import { define, emit, mount } from './core.js'

const styles = `
  :host{display:block;min-inline-size:0;max-inline-size:100%;color:var(--grow-fg);
    font-size:14px;line-height:1.45;overflow-wrap:anywhere}
  button{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;
    padding:0;gap:9px;user-select:none;touch-action:manipulation;cursor:pointer;border:1px solid transparent;
    color:inherit;background:none;font-weight:550;line-height:1.35;border-radius:var(--grow-radius-control);
    transition:background-color var(--grow-time-color),transform var(--grow-time-press) var(--grow-ease)}
  button>*{pointer-events:none}
  button:disabled{cursor:not-allowed;opacity:.5}
  svg{flex:none;display:block;pointer-events:none}
  button:focus-visible{outline-offset:-3px}
  button.primary{background:var(--grow-accent);color:var(--grow-on-accent);
    box-shadow:inset 0 1px #ffffff35,0 1px 2px #0001;border-color:#0c261f20}
  button.primary:focus-visible{outline-color:var(--grow-on-accent)}
  @media(hover:hover){
    button:enabled:hover{background:var(--grow-soft)}
    button.primary:enabled:hover{background:color-mix(in srgb,var(--grow-accent) 86%,white)}
  }
  @media(prefers-reduced-motion:no-preference){button:enabled:active{transform:translateY(1px) scale(.96)}}
  @media(forced-colors:active){
    button,button.primary{border-color:ButtonText}
    button:disabled{color:GrayText;opacity:1}
    button.primary:focus-visible{outline-color:Highlight}
  }
`
const strokes = {
  back: 'M15.5 4.5 8 12l7.5 7.5',
  plus: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14M19 5 5 19',
  more: 'M4 12h.1m7.9 0h.1m7.9 0h.1',
  delete: 'M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8 7-8Zm2.5 5 6 6m0-6-6 6',
  done: 'm4 12 5 5L20 6',
  edit: 'm5 14 11-11a1.4 1.4 0 0 1 2 0l3 3a1.4 1.4 0 0 1 0 2L10 19l-6 1 1-6ZM14 5l5 5M4 20h17',
  camera:
    'M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm12 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  photo:
    'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM3 17l5-5 3 3 5-6 5 5M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  link: 'M10 6.5 12 4.5a5.3 5.3 0 1 1 7.5 7.5l-2 2M14 17.5 12 19.5A5.3 5.3 0 1 1 4.5 12l2-2M8.5 15.5l7-7',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16H3V5a2 2 0 0 1 2-2h11v1',
  message:
    'M12 3c5 0 9.5 3.5 9.5 8.5S17 20 12 20a10 10 0 0 1-4-.8L3 21l1.3-4.4A8.4 8.4 0 0 1 2.5 11.5C2.5 6.5 7 3 12 3ZM8 10h8m-8 4h5',
  save: 'M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4V5Z',
  download: 'M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 3v12m-5-5 5 5 5-5',
  scan: 'M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4M5 12h14M8 8h5m-5 8h8'
}
function glyph(key) {
  const name = Object.hasOwn(strokes, key) ? key : 'more'
  return `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${name === 'more' ? 3 : 1.8}">
    <path d="${strokes[name]}"/></svg>`
}
function reflect(Type, strings, flags = []) {
  for (const key of [...strings, ...flags]) {
    const flag = flags.includes(key)
    Object.defineProperty(Type.prototype, key, {
      configurable: true,
      get() {
        return flag ? this.hasAttribute(key) : (this.getAttribute(key) ?? '')
      },
      set(value) {
        if (flag) this.toggleAttribute(key, !!value)
        else if (value == null) this.removeAttribute(key)
        else if (this.getAttribute(key) !== String(value)) this.setAttribute(key, value)
      }
    })
  }
}
function upgrade(el, keys) {
  for (const key of keys) {
    if (!Object.hasOwn(el, key)) continue
    const value = el[key]
    delete el[key]
    el[key] = value
  }
}
const request = (el, type, detail) =>
  el.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, cancelable: true, detail }))
const setText = (node, value) => {
  if (node.textContent !== value) node.textContent = value
}

export class GrowNavBar extends HTMLElement {
  static observedAttributes = ['heading', 'label', 'back', 'back-label', 'disabled', 'safe']
  _size = new ResizeObserver(() => this._measure())
  constructor() {
    super()
    const root = mount(
      this,
      `<nav part="bar">
      <div part="start"><button type="button" part="back">${glyph('back')}</button><slot name="start"></slot></div>
      <div part="title"><slot></slot><span></span></div>
      <div part="end"><slot name="end"></slot></div>
    </nav>`,
      styles +
        `
      :host{width:100%;background:var(--grow-surface);border-bottom:1px solid var(--grow-line)}
      :host([sticky]){position:sticky;top:var(--grow-nav-top,0px);z-index:2}
      :host([safe]){padding-block-start:env(safe-area-inset-top,0px)}
      :host([safe]) nav{padding-inline:max(6px,env(safe-area-inset-left,0px),env(safe-area-inset-right,0px))}
      nav{position:relative;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;
        padding:4px 6px;min-height:52px}
      [part=start],[part=end]{display:flex;align-items:center;flex-wrap:wrap;max-width:50%;min-width:0}
      [part=end]{justify-content:flex-end}
      ::slotted(*){min-inline-size:0;max-inline-size:100%}
      [part=title]{position:absolute;inset-inline:var(--edge,50px);top:50%;transform:translateY(-50%);
        overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center;
        font-size:16px;font-weight:630;letter-spacing:-.01em;min-width:0}
      nav[data-stacked] [part=title]{order:1;position:static;flex:0 0 100%;transform:none;margin:3px 0 6px}
      :host(:dir(rtl)) [part=back] svg{transform:scaleX(-1)}
    `
    )
    this._bar = root.querySelector('nav')
    this._title = root.querySelector('[part=title]')
    this._back = root.querySelector('button')
    this._back.addEventListener('click', () => this.requestBack())
    root.addEventListener('slotchange', () => this._sync())
  }
  connectedCallback() {
    upgrade(this, ['heading', 'label', 'back', 'disabled', 'sticky', 'safe'])
    for (const node of [this._bar, this._bar.firstElementChild, this._bar.lastElementChild])
      this._size.observe(node)
    this._sync()
  }
  disconnectedCallback() {
    this._size.disconnect()
  }
  attributeChangedCallback() {
    if (this.isConnected) this._sync()
  }
  _sync() {
    this._back.hidden = !this.back
    this._back.disabled = this.disabled
    this._back.setAttribute('aria-label', this.getAttribute('back-label') || '返回')
    const slot = this._title.firstElementChild
    // Indentation around named slots also assigns text nodes to the default
    // slot. Do not let whitespace suppress a title provided by heading.
    const assigned = slot
      .assignedNodes()
      .map((n) => n.textContent)
      .join('')
      .trim()
    const title = assigned || this.heading
    slot.hidden = !assigned
    setText(slot.nextElementSibling, assigned ? '' : this.heading)
    this._title.hidden = !title
    this._title.title = title
    this._bar.setAttribute('aria-label', this.label || title || '页面导航')
    this._measure()
  }
  _measure() {
    if (!this.isConnected || !this._bar.offsetWidth) return
    const bar = this._bar
    // Mirror the wider action group so a short title is truly centered, even
    // when the left and right controls have different widths.
    const pad = parseFloat(getComputedStyle(bar).paddingInlineStart)
    const edge = Math.ceil(
      Math.max(bar.firstElementChild.offsetWidth, bar.lastElementChild.offsetWidth) + pad + 5
    )
    bar.style.setProperty('--edge', edge + 'px')
    bar.toggleAttribute('data-stacked', bar.clientWidth - 2 * edge < 56)
  }
  requestBack() {
    if (!this.back || this.disabled) return false
    return request(this, 'back')
  }
  focus(options) {
    if (this.back) this._back.focus(options)
  }
}
reflect(GrowNavBar, ['heading', 'label'], ['back', 'disabled', 'safe', 'sticky'])
define('grow-nav-bar', GrowNavBar)

function parseActions(raw) {
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      return []
    }
  }
  if (!Array.isArray(raw)) return []
  return raw
    .map((row) => ({
      value: String(row?.value ?? row?.label ?? ''),
      label: String(row?.label ?? row?.value ?? ''),
      icon: typeof row?.icon === 'string' && Object.hasOwn(strokes, row.icon) ? row.icon : 'more',
      disabled: !!row?.disabled
    }))
    .filter((row) => row.value && row.label)
}
const actionAttrs = ['actions', 'label', 'open', 'disabled']
class Actions extends HTMLElement {
  _actions = []
  constructor(body, css) {
    super()
    this._root = mount(this, body, styles + css)
    this._list = this._root.querySelector('[part=actions]')
    this._list.addEventListener('click', (e) => {
      const button = e.target.closest('button')
      if (!button || button.disabled || this.disabled || !this.open) return
      const index = +button.dataset.index
      const action = this._actions[index]
      if (action && !action.disabled && request(this, 'action', { ...action, index }))
        this.close(action.value)
    })
    this._list.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      const items = this._enabled
      if (!items.length) return
      const i = items.indexOf(e.target)
      const dir = this.matches(':dir(rtl)') ? -1 : 1
      const index = {
        ArrowUp: i - 1,
        ArrowDown: i + 1,
        ArrowRight: i + dir,
        ArrowLeft: i - dir,
        Home: 0,
        End: items.length - 1
      }[e.key]
      if (typeof index !== 'number') return
      e.preventDefault()
      items[(index + items.length) % items.length].focus()
    })
  }
  get _enabled() {
    return Array.from(this._list.querySelectorAll('button:enabled'))
  }
  connectedCallback() {
    this._ready = true
    upgrade(this, ['actions', 'disabled', 'heading', 'label', 'open'])
    this._sync()
  }
  attributeChangedCallback(key, before, value) {
    if (before === value) return
    if (key === 'actions') this.actions = value
    else if (this.isConnected && this._ready) this._sync()
  }
  get actions() {
    return this._actions.map((action) => ({ ...action }))
  }
  set actions(value) {
    const focused = this._list.contains(this._root.activeElement)
    this._actions = parseActions(value)
    this._list.replaceChildren(
      ...this._actions.map((action, index) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.part.add('item')
        button.dataset.index = String(index)
        button.disabled = action.disabled
        button.innerHTML = glyph(action.icon) + '<span></span>'
        button.lastElementChild.textContent = action.label
        return button
      })
    )
    if (this.isConnected && this._ready) {
      this._sync()
      if (focused && this.open) (this._enabled[0] ?? this._trigger ?? this._cancel)?.focus()
    }
  }
  show() {
    if (!this.disabled) this.open = true
  }
  close() {
    this.open = false
  }
}
reflect(Actions, ['label'], ['open', 'disabled'])

export class GrowFab extends Actions {
  static observedAttributes = actionAttrs
  _expanded = false
  constructor() {
    super(
      `<button type="button" part="trigger" class="primary" aria-controls="tray">${glyph('plus')}</button>
      <div class="tray" id="tray" inert aria-hidden="true"><div part="actions" role="group"></div></div>`,
      `
      /* Sticky rather than fixed: the last row retains space at scroll end. */
      :host{display:flex;flex-direction:column;align-items:flex-end;position:sticky;bottom:0;z-index:1;
        pointer-events:none;padding:4px 6px max(8px,env(safe-area-inset-bottom,0px));min-height:68px}
      :host([inline]){position:relative}
      button{pointer-events:auto}
      [part=trigger]{order:1;width:56px;height:56px;border-radius:50%;box-shadow:inset 0 1px #fff6,0 3px 10px #041e1a26}
      [part=trigger] svg{width:25px;height:25px;transition:transform var(--grow-time-spring) var(--grow-spring)}
      [aria-expanded=true] svg{transform:rotate(45deg)}
      .tray{display:grid;grid-template-rows:0fr;max-width:100%;min-width:0;opacity:0;
        transition:grid-template-rows var(--grow-time-move) var(--grow-ease),opacity var(--grow-time-exit)}
      .tray:not([inert]){grid-template-rows:1fr;opacity:1}
      .tray[inert] *{pointer-events:none}
      [part=actions]{display:flex;flex-direction:column;align-items:flex-end;min-height:0;max-height:min(50dvh,330px);
        overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;pointer-events:auto}
      [part=item]{max-width:100%;flex:none;padding:8px 14px;margin-block-end:8px;border-radius:99px;
        background:var(--grow-surface);border-color:var(--grow-border);text-align:start}
      [part=item] span{min-width:0}
      [part=item] svg{color:var(--grow-focus)}
    `
    )
    this._trigger = this._root.querySelector('[part=trigger]')
    this._tray = this._root.getElementById('tray')
    this._trigger.addEventListener('click', (e) => {
      if (this.disabled) return
      if (!this._actions.length) {
        emit(this, 'activate')
        return
      }
      if (this.open) this.close()
      else {
        this.show()
        if (!e.detail) this._enabled[0]?.focus({ preventScroll: true })
      }
    })
  }
  _sync() {
    const expandable = this._actions.length > 0
    if (this.open && (!expandable || this.disabled)) {
      this.open = false
      return
    }
    this._trigger.disabled = this.disabled
    this._trigger.setAttribute('aria-label', this.label || '新建')
    this._list.setAttribute('aria-label', this.label || '新建')
    if (expandable) this._trigger.setAttribute('aria-expanded', String(this.open))
    else this._trigger.removeAttribute('aria-expanded')
    if (this._expanded === this.open) return
    this._expanded = this.open
    if (this.open) {
      this._listeners = new AbortController()
      const { signal } = this._listeners
      const outside = (e) => {
        if (!e.composedPath().includes(this)) this.open = false
      }
      for (const type of ['pointerdown', 'focusin'])
        this.ownerDocument.addEventListener(type, outside, { capture: true, signal })
      this.ownerDocument.addEventListener(
        'keydown',
        (e) => {
          if (e.defaultPrevented || e.key !== 'Escape' || e.isComposing) return
          e.preventDefault()
          e.stopPropagation()
          this.close()
        },
        { capture: true, signal }
      )
      this._list.scrollTop = 0
    } else this._listeners?.abort()
    this._tray.inert = !this.open
    this._tray.setAttribute('aria-hidden', String(!this.open))
    emit(this, 'toggle', { open: this.open })
  }
  disconnectedCallback() {
    this._listeners?.abort()
    this._ready = false
    this._expanded = false
    this._tray.inert = true
    this._tray.setAttribute('aria-hidden', 'true')
    this.open = false
  }
  close() {
    if (!this.open) return
    const restore =
      this.matches(':focus-within') || this.ownerDocument.activeElement === this.ownerDocument.body
    this.open = false
    if (!this.disabled && restore) this.focus({ preventScroll: true })
  }
  toggle() {
    if (this.open) this.close()
    else this.show()
  }
  click() {
    this._trigger.click()
  }
  focus(options) {
    this._trigger.focus(options)
  }
}
reflect(GrowFab, [], ['inline'])
define('grow-fab', GrowFab)

// Native modality makes the background inert. Keep its scroll position stable
// while more than one sheet is open and restore pre-existing inline styles.
const locks = new WeakMap()
function lock(doc) {
  const root = doc.documentElement
  let state = locks.get(doc)
  if (!state) {
    const { style } = root
    const saved = ['overflow-x', 'overflow-y', 'scrollbar-gutter'].map((key) => [
      key,
      style.getPropertyValue(key),
      style.getPropertyPriority(key)
    ])
    if (
      root.clientWidth < doc.defaultView.innerWidth &&
      !getComputedStyle(root).scrollbarGutter?.includes('stable')
    )
      style.scrollbarGutter = 'stable'
    style.setProperty('overflow', 'hidden', 'important')
    state = { count: 0, saved }
    locks.set(doc, state)
  }
  state.count++
  return () => {
    if (--state.count) return
    for (const args of state.saved) root.style.setProperty(...args)
    locks.delete(doc)
  }
}

export class GrowShareSheet extends Actions {
  static observedAttributes = [...actionAttrs, 'heading', 'cancel-label']
  constructor() {
    super(
      `<dialog part="panel" aria-labelledby="heading">
      <h2 id="heading" part="heading"></h2>
      <div part="preview"><slot></slot></div>
      <div part="actions" role="group"></div>
      <p part="empty" hidden>暂无可用操作</p>
      <button type="button" part="cancel"></button>
    </dialog>`,
      `
      :host{display:contents}
      dialog{position:fixed;inset:auto 0 0;margin:0 auto;box-sizing:border-box;
        width:min(100%,31rem);max-width:100%;max-height:calc(100dvh - 24px);
        padding:20px max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));
        border:1px solid var(--grow-line);border-radius:24px 24px 0 0;overflow:auto;overscroll-behavior:contain;
        background:var(--grow-surface);color:var(--grow-fg);font:inherit;text-align:start;box-shadow:0 -8px 40px #06151a12;
        transition:opacity var(--grow-time-exit),transform var(--grow-time-exit) var(--grow-ease),
          display var(--grow-time-exit),overlay var(--grow-time-exit);transition-behavior:allow-discrete}
      dialog[open]{display:flex;flex-direction:column;transition-duration:var(--grow-time-move)}
      dialog:not([open]){opacity:0;transform:translateY(18px);pointer-events:none;display:none}
      dialog::backdrop{background:rgb(4 10 18 / 45%);opacity:0;
        transition:opacity var(--grow-time-exit),display var(--grow-time-exit),overlay var(--grow-time-exit);
        transition-behavior:allow-discrete}
      dialog:not([open])::backdrop{pointer-events:none}
      dialog[open]::backdrop{opacity:1}
      @starting-style{
        dialog[open]{opacity:0;transform:translateY(18px)}
        dialog[open]::backdrop{opacity:0}
      }
      h2{font-size:17px;line-height:1.4;font-weight:640;margin:0;text-align:center}
      [part=preview],[part=empty]{color:var(--grow-muted);font-size:13px;text-align:center;margin-top:6px}
      [part=actions]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(84px,100%),1fr));
        gap:10px 4px;margin-block:16px;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px}
      [part=item]{display:flex;flex-direction:column;gap:7px;padding:6px 3px;min-width:0;
        min-height:80px;text-align:center;font-size:13px}
      [part=item] span{max-width:100%;overflow-wrap:anywhere}
      [part=item] svg{width:48px;height:48px;padding:12px;border-radius:15px;color:var(--grow-focus);
        background:color-mix(in srgb,var(--grow-active) 10%,var(--grow-surface));transition:transform var(--grow-time-spring) var(--grow-spring)}
      [part=cancel]{flex:none;width:100%;padding:10px;background:var(--grow-soft)}
      @media(hover:hover) and (prefers-reduced-motion:no-preference){
        [part=item]:enabled:hover svg{transform:translateY(-2px)}
      }
      @media(prefers-reduced-motion:reduce){dialog::backdrop{transition:none}}
      @media(max-height:360px){dialog[open]{display:block}[part=actions]{overflow:visible}}
      @media(forced-colors:active){dialog{border-color:CanvasText}}
    `
    )
    const d = (this._dialog = this._root.querySelector('dialog'))
    this._cancel = this._root.querySelector('[part=cancel]')
    this._cancel.addEventListener('click', () => this._dismiss())
    this._root.querySelector('slot').addEventListener('slotchange', () => this._preview())
    d.addEventListener('cancel', (e) => {
      e.preventDefault()
      this._dismiss()
    })
    d.addEventListener('close', () => {
      if (!d.open && this.isConnected && this.open) this.open = false
    })
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return
      const first = this._enabled[0] || this._cancel
      if (e.target === (e.shiftKey ? first : this._cancel)) {
        e.preventDefault()
        ;(e.shiftKey ? this._cancel : first).focus()
      }
    })
    const outside = (e) => {
      if (e.target !== d) return false
      const box = d.getBoundingClientRect()
      return e.clientX < box.left || e.clientX >= box.right || e.clientY < box.top || e.clientY >= box.bottom
    }
    let backdrop = false
    d.addEventListener('pointerdown', (e) => {
      backdrop = e.button === 0 && outside(e)
    })
    d.addEventListener('pointercancel', () => {
      backdrop = false
    })
    d.addEventListener('click', (e) => {
      if (backdrop && outside(e)) this._dismiss()
      backdrop = false
    })
  }
  get returnValue() {
    return this._dialog.returnValue
  }
  _preview() {
    const slot = this._root.querySelector('slot')
    slot.parentElement.hidden = !slot
      .assignedNodes()
      .some((node) => node.nodeType === 1 || node.textContent.trim())
  }
  _sync() {
    const d = this._dialog
    setText(this._root.querySelector('h2'), this.heading || '分享方式')
    setText(this._cancel, this.getAttribute('cancel-label') || '取消')
    this._list.setAttribute('aria-label', this.label || '可选操作')
    this._list.hidden = !this._actions.length
    this._root.querySelector('[part=empty]').hidden = !!this._actions.length
    this._preview()
    if (this.disabled && this.open) {
      this.open = false
      return
    }
    if (!this.open) return this._finish(true)
    if (d.open) return
    let opener = this.ownerDocument.activeElement
    while (opener?.shadowRoot?.activeElement) opener = opener.shadowRoot.activeElement
    this._opener = opener
    d.returnValue = ''
    this._unlock = lock(this.ownerDocument)
    try {
      d.showModal()
      if (d.open) {
        d.scrollTop = this._list.scrollTop = 0
        this.focus()
        emit(this, 'grow-open')
      }
    } finally {
      if (!d.open) this.open = false
    }
  }
  _dismiss() {
    if (request(this, 'cancel')) this.close()
  }
  _finish(announce) {
    if (!this._unlock) return
    const release = this._unlock
    this._unlock = null
    const opener = this._opener
    this._opener = null
    const value = this.returnValue
    this._dialog.close()
    release()
    if (opener?.isConnected && this.ownerDocument.activeElement === this.ownerDocument.body)
      opener.focus({ preventScroll: true })
    if (announce) emit(this, 'close', { returnValue: value })
  }
  showModal() {
    this.show()
  }
  close(value = '') {
    if (!this.open) return
    this._dialog.returnValue = String(value)
    this.open = false
  }
  focus(options) {
    if (this.open) (this._enabled[0] || this._cancel).focus(options)
  }
  disconnectedCallback() {
    this._ready = false
    this._finish(false)
    this.open = false
  }
}
reflect(GrowShareSheet, ['heading'])
define('grow-share-sheet', GrowShareSheet)

// Keep the user's decimal text until commit. No floating-point arithmetic is
// needed to append/remove digits, and an invalid amount is never silently rounded.
function decimal(raw) {
  const value = String(raw ?? '')
    .normalize('NFKC')
    .trim()
    .replace(',', '.')
  if (value === '') return ''
  if (!/^\d*(?:\.\d*)?$/.test(value)) return null
  const [integer, fraction] = value.split('.')
  const result = (integer.replace(/^0+(?=\d)/, '') || '0') + (fraction == null ? '' : '.' + fraction)
  return result.replace('.', '').length <= 15 ? result : null
}
const bounds = (value, fallback) =>
  value != null && String(value).trim() !== '' && Number.isFinite(+value) ? Math.max(0, +value) : fallback
const inputDigits = Array.from(
  '1234567890',
  (key) => `<button type="button" data-key="${key}" part="digit">${key}</button>`
).join('')

export class GrowKeypad extends HTMLElement {
  static formAssociated = true
  static observedAttributes = [
    'value',
    'label',
    'aria-label',
    'name',
    'prefix',
    'suffix',
    'precision',
    'min',
    'max',
    'disabled',
    'required',
    'done-label',
    'hint',
    'error'
  ]
  _internals = this.attachInternals()
  _draft = ''
  _previous = ''
  _formDisabled = false
  _touched = false
  _composing = false
  constructor() {
    super()
    const root = (this._root = mount(
      this,
      `<label part="label" for="value" hidden></label>
      <div part="display">
        <span part="prefix"></span>
        <input id="value" part="control" type="text" inputmode="none" spellcheck="false"
          autocomplete="off" dir="ltr" aria-describedby="hint" placeholder="0">
        <span part="suffix"></span>
      </div>
      <div part="keys" role="group" aria-label="数字键盘" dir="ltr">
        ${inputDigits}
        <button type="button" part="decimal" data-key="." aria-label="小数点">.</button>
        <button type="button" part="backspace" data-key="backspace" aria-label="退格">${glyph('delete')}</button>
        <button type="button" part="clear" data-key="clear">清空</button>
        <button type="button" class="primary" part="done" data-key="done"></button>
      </div>
      <div id="hint" part="hint" role="status"></div>`,
      styles +
        `
      :host{width:100%;max-width:var(--grow-keypad-width,360px)}
      [part=label]{display:block;font-weight:560;margin-bottom:6px}
      [part=display]{display:flex;gap:6px;align-items:baseline;min-height:52px;
        border-radius:var(--grow-radius-control);border:1px solid var(--grow-border);
        background:var(--grow-surface);padding-inline:10px}
      [part=display]:has(:focus-visible){outline:2px solid var(--grow-focus);outline-offset:2px}
      [part=display]:has([aria-invalid=true]){border-color:var(--grow-danger)}
      input{width:100%;height:50px;flex:1;min-width:0;text-align:end;background:none;padding:0;
        border:0;outline:none;font-size:25px;font-weight:600;letter-spacing:-.02em;
        font-variant-numeric:tabular-nums;caret-color:var(--grow-focus)}
      input[data-long]{font-size:17px}
      input::placeholder{color:var(--grow-muted)}
      [part=prefix],[part=suffix]{max-width:25%;min-width:0;color:var(--grow-muted);font-size:15px;line-height:1.4}
      [part=keys]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(48px,1.15fr);
        grid-auto-rows:minmax(46px,auto);gap:5px;margin-top:8px}
      button{min-width:0;min-height:46px;border-color:var(--grow-line);font-size:18px;
        font-weight:550;font-variant-numeric:tabular-nums;background:var(--grow-surface);
        box-shadow:inset 0 1px #fff1,0 1px 2px #00000008}
      button[data-key="0"]{grid-column:1 / span 2}
      [data-integer] button[data-key="0"]{grid-column:1 / span 3}
      [part=backspace]{grid-column:4;grid-row:1}
      [part=clear]{grid-column:4;grid-row:2;color:var(--grow-muted);font-size:14px}
      [part=done]{grid-column:4;grid-row:3 / span 2;font-size:15px;padding:4px;overflow-wrap:anywhere}
      [part=hint]{font-size:13px;margin-top:5px;min-height:1.45em;line-height:1.45;color:var(--grow-muted)}
      [part=hint][data-error]{color:var(--grow-danger)}
      :host(:disabled){opacity:.58}
      @media(forced-colors:active){button{border-color:ButtonText}}
    `
    ))
    const c = (this._input = root.querySelector('input'))
    this._keys = root.querySelector('[part=keys]')
    this._status = root.getElementById('hint')
    this._done = root.querySelector('[part=done]')
    this._keys.addEventListener('mousedown', (e) => {
      if (this._root.activeElement === c) e.preventDefault()
    })
    this._keys.addEventListener('click', (e) => {
      const button = e.target.closest('[data-key]')
      if (!button || button.disabled) return
      if (e.detail && button !== this._done) c.focus({ preventScroll: true })
      this.press(button.dataset.key)
    })
    root.addEventListener('keydown', (e) => this._key(e))
    c.addEventListener('compositionstart', () => {
      this._composing = true
    })
    c.addEventListener('compositionend', () => {
      this._composing = false
      this._typed()
    })
    c.addEventListener('input', (e) => {
      e.stopPropagation()
      if (!this._composing && !e.isComposing) this._typed()
    })
    c.addEventListener('change', (e) => e.stopPropagation())
    this.addEventListener('invalid', () => {
      this._touched = true
      this._sync()
    })
    this.addEventListener('click', (e) => {
      if (!e.defaultPrevented && e.composedPath()[0] === this) this.focus()
    })
  }
  connectedCallback() {
    upgrade(this, [
      'precision',
      'min',
      'max',
      'value',
      'label',
      'name',
      'prefix',
      'suffix',
      'disabled',
      'required',
      'hint',
      'error',
      'doneLabel'
    ])
    this._sync()
  }
  attributeChangedCallback(key, before, value) {
    if (before === value) return
    if (key === 'value') this.value = value
    else this._sync()
  }
  get precision() {
    return Math.min(6, Math.floor(bounds(this.getAttribute('precision'), 2)))
  }
  set precision(value) {
    if (value == null) this.removeAttribute('precision')
    else this.setAttribute('precision', value)
  }
  get min() {
    return bounds(this.getAttribute('min'), 0)
  }
  set min(value) {
    if (value == null) this.removeAttribute('min')
    else this.setAttribute('min', value)
  }
  get max() {
    return bounds(this.getAttribute('max'), null)
  }
  set max(value) {
    if (value == null) this.removeAttribute('max')
    else this.setAttribute('max', value)
  }
  get doneLabel() {
    return this.getAttribute('done-label') || '完成'
  }
  set doneLabel(value) {
    this.setAttribute('done-label', value ?? '')
  }
  get value() {
    return this._draft
  }
  set value(value) {
    this._previous = this._draft = decimal(value) ?? ''
    this._touched = false
    this._sync()
  }
  get valueAsNumber() {
    return this.value === '' ? NaN : Number(this.value)
  }
  set valueAsNumber(value) {
    this.value = value
  }
  get _blocked() {
    return this.disabled || this._formDisabled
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
  get willValidate() {
    return this._internals.willValidate
  }
  get validationMessage() {
    return this._internals.validationMessage
  }
  checkValidity() {
    return this._internals.checkValidity()
  }
  reportValidity() {
    return this._internals.reportValidity()
  }
  setCustomValidity(message) {
    this.error = message
  }
  focus(options) {
    this._input.focus(options)
  }
  blur() {
    this._root.activeElement?.blur()
  }
  clear() {
    this.value = ''
  }
  formDisabledCallback(value) {
    this._formDisabled = value
    this._sync()
  }
  formResetCallback() {
    this.value = this.getAttribute('value')
  }
  formStateRestoreCallback(state) {
    this.value = state
  }

  _problem() {
    if (this.error) return ['customError', this.error]
    if (this.max != null && this.max < this.min) return ['customError', '上限必须大于或等于下限']
    if (!this._draft) return this.required ? ['valueMissing', '请输入数值'] : null
    if (this._draft.includes('.') && (!this.precision || this._draft.split('.')[1].length > this.precision))
      return ['stepMismatch', this.precision ? '最多保留 ' + this.precision + ' 位小数' : '请填写整数']
    if (this.valueAsNumber < this.min) return ['rangeUnderflow', '数值不能小于 ' + this.min]
    if (this.max != null && this.valueAsNumber > this.max)
      return ['rangeOverflow', '数值不能大于 ' + this.max]
    return null
  }
  _sync(notice = '') {
    const c = this._input
    const label = this._root.querySelector('label')
    setText(label, this.label)
    label.hidden = !this.label
    for (const key of ['prefix', 'suffix']) {
      const part = this._root.querySelector('[part=' + key + ']')
      setText(part, this[key])
      part.hidden = !this[key]
    }
    c.setAttribute(
      'aria-label',
      this.getAttribute('aria-label') ||
        this.label ||
        Array.from(this.labels ?? [], (el) => el.textContent.trim())
          .join(' ')
          .trim() ||
        '数值'
    )
    c.disabled = this._blocked
    c.required = this.required
    if (c.value !== this._draft) c.value = this._draft
    c.toggleAttribute('data-long', this._draft.length > 10)
    const issue = this._problem()
    const showError = issue && (this._touched || this.error || this._draft)
    this._internals.setFormValue(this._draft.replace(/\.$/, ''))
    if (issue && !this._blocked) this._internals.setValidity({ [issue[0]]: true }, issue[1], c)
    else this._internals.setValidity({})
    if (showError) c.setAttribute('aria-invalid', 'true')
    else c.removeAttribute('aria-invalid')
    setText(this._status, notice || (showError ? issue[1] : this.hint))
    this._status.toggleAttribute('data-error', !!(showError || notice))
    this._keys.toggleAttribute('data-integer', !this.precision)
    this._root.querySelector('[part=decimal]').hidden = !this.precision
    setText(this._done, this.doneLabel)
    for (const button of this._keys.children) {
      const key = button.dataset.key
      button.disabled =
        this._blocked ||
        (key === 'done' && (!this._draft || !!issue)) ||
        ((key === 'clear' || key === 'backspace') && !this._draft)
    }
  }
  _typed() {
    this._accept(this._input.value, this._input.selectionStart)
  }
  _accept(raw, caret) {
    const next = decimal(raw)
    const places = next?.split('.')[1]
    const correcting = raw.length < this._draft.length && this._problem()?.[0] === 'stepMismatch'
    if (
      next == null ||
      ((places?.length > this.precision || (!this.precision && places != null)) && !correcting)
    ) {
      this._sync(
        next == null
          ? '请输入不超过 15 位的非负数'
          : this.precision
            ? '最多保留 ' + this.precision + ' 位小数'
            : '请填写整数'
      )
      return false
    }
    const prior = this._draft
    this._draft = next
    this._touched = true
    this._sync()
    const pos = Math.max(0, caret + next.length - raw.length)
    this._input.setSelectionRange(pos, pos)
    if (prior === next) return false
    emit(this, 'input', { value: this.value, valueAsNumber: this.valueAsNumber })
    return true
  }
  press(key) {
    if (this._blocked || this._composing) return false
    if (key === 'done') return this.done()
    if (key === 'clear') return this._accept('', 0)
    const c = this._input
    let start = c.selectionStart ?? this._draft.length
    const end = c.selectionEnd ?? start
    if (key === 'backspace') {
      if (start === end) start = Math.max(0, start - 1)
      key = ''
    } else if (!/^[0-9.]$/.test(key)) return false
    return this._accept(this._draft.slice(0, start) + key + this._draft.slice(end), start + key.length)
  }
  _key(e) {
    if (
      e.defaultPrevented ||
      e.isComposing ||
      e.keyCode === 229 ||
      this._composing ||
      this._blocked ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return
    if (e.target === this._input && !e.shiftKey && (e.key === 'Home' || e.key === 'End')) {
      e.preventDefault()
      const caret = e.key === 'Home' ? 0 : this._draft.length
      this._input.setSelectionRange(caret, caret)
      return
    }
    if (e.key === 'Escape' && this._draft !== this._previous) {
      e.preventDefault()
      e.stopPropagation()
      this._accept(this._previous, this._previous.length)
      return
    }
    if (e.key === 'Enter' && e.target === this._input) {
      e.preventDefault()
      if (!e.repeat) this.done()
      return
    }
    if (e.key === 'Backspace' || /^[0-9.,]$/.test(e.key)) {
      e.preventDefault()
      this.press(e.key === 'Backspace' ? 'backspace' : e.key === ',' ? '.' : e.key)
    }
  }
  done() {
    if (this._blocked || this._composing || this._finishing) return false
    this._touched = true
    this._sync()
    if (this._problem() || !this.value) return false
    const draft = this.value
    const value = draft.replace(/\.$/, '')
    const detail = { value, valueAsNumber: Number(value) }
    this._finishing = true
    try {
      if (!request(this, 'done', detail)) return false
      if (this.value !== draft) return true
      const changed = this._previous !== value
      this._previous = this._draft = value
      this._sync()
      if (changed) emit(this, 'change', detail)
      return true
    } finally {
      this._finishing = false
    }
  }
}
reflect(GrowKeypad, ['name', 'label', 'hint', 'error', 'prefix', 'suffix'], ['disabled', 'required'])
define('grow-keypad', GrowKeypad)
