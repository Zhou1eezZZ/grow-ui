import { svg, setIcon } from '../icons/internal.js'
import { copy, close, check, down } from '../icons/paths/core.js'
import { undo } from '../icons/paths/ui.js'
import { define, emit, mount, bindLanguage, message as msg } from './core.js'

const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
function numeric(el, name, fallback, min, max) {
  const raw = el.getAttribute(name)
  return raw?.trim() && Number.isFinite(+raw) ? clamp(Math.floor(+raw), min, max) : fallback
}

function upgrade(el, keys) {
  for (const key of keys)
    if (Object.hasOwn(el, key)) {
      const value = el[key]
      delete el[key]
      el[key] = value
    }
}
function find(el, id) {
  if (!id) return null
  return el.getRootNode().getElementById?.(id.replace(/^#/, '')) ?? null
}
const base = `
  :host{display:block;min-width:0;max-width:100%;color:var(--grow-fg);font-size:var(--grow-type-label);line-height:1.5}
  button{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none;
    min-height:44px;min-width:44px;gap:7px;border-radius:var(--grow-radius-small);border:none;
    padding:6px 10px;font-weight:550;color:var(--grow-focus);background:none;touch-action:manipulation;
    transition:background-color var(--grow-time-color),color var(--grow-time-color)}
  button:focus-visible{outline-offset:-2px}
  button:disabled{opacity:.54;cursor:not-allowed}
  button:active{background:var(--grow-line)}
  @media(hover:hover){button:enabled:hover{background:var(--grow-soft)}}
  svg{display:block;flex:none;pointer-events:none}
  .sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
  @media(forced-colors:active){button{border:1px solid ButtonText}}
`
let segmenter
function segments(text) {
  if (Intl.Segmenter) {
    segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(text), (s) => s.segment)
  }
  // Keep marks, skin tones and joined emoji together on older platforms.
  const out = []
  for (const ch of text) {
    if (out.length && (/[\p{Mark}\p{Emoji_Modifier}\u200d]/u.test(ch) || out.at(-1).endsWith('\u200d')))
      out[out.length - 1] += ch
    else out.push(ch)
  }
  return out
}

export class GrowEllipsis extends HTMLElement {
  static observedAttributes = ['text', 'mode', 'tail', 'expanded']
  #line
  #value
  #preview
  #button
  #source
  #probe
  #raf
  #resize = new ResizeObserver(() => this.#schedule())
  #text = new MutationObserver(() => this.#schedule())
  #schedule = () => {
    cancelAnimationFrame(this.#raf)
    this.#raf = requestAnimationFrame(() => {
      if (this.isConnected) this.refresh()
    })
  }
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="line">
      <span part="content"><span part="value" id="original"></span><span part="preview" aria-hidden="true" hidden></span></span>
      <button type="button" part="toggle" hidden aria-controls="original">${svg(down, 17)}</button>
      <div class="measure" aria-hidden="true"><span></span><span></span></div>
    </div>`,
      base +
        `
      :host{width:100%;color:inherit;font:inherit}
      [part=line]{position:relative;display:flex;align-items:center}
      [part=content]{flex:1;min-width:0;overflow-wrap:anywhere;position:relative;white-space:pre-wrap}
      [data-short] [part=content]{overflow:hidden;white-space:pre;user-select:all}
      [data-short] [part=value]{position:absolute;inset:0;overflow:hidden;color:transparent;white-space:pre;user-select:all}
      [part=preview]{position:relative;pointer-events:none;user-select:none;white-space:pre}
      [data-short] [part=value]::selection{color:transparent;background:color-mix(in srgb,var(--grow-accent) 35%,transparent)}
      .measure{position:absolute;inset:0;overflow:hidden;visibility:hidden;pointer-events:none;user-select:none}
      .measure span{display:block;width:max-content;white-space:pre}
      button{padding:0;color:var(--grow-muted);align-self:flex-start}
      svg{transition:transform var(--grow-time-move) var(--grow-ease)}
      :host([expanded]) svg{transform:rotate(180deg)}
      @media(forced-colors:active){[data-short] [part=value]{forced-color-adjust:none;color:transparent}}
    `
    )
    this.#line = root.querySelector('[part=line]')
    this.#value = root.getElementById('original')
    this.#preview = root.querySelector('[part=preview]')
    this.#button = root.querySelector('button')
    ;[this.#source, this.#probe] = root.querySelectorAll('.measure span')
    this.#button.onclick = () => this.#toggle()
    this.#button.onkeydown = (e) => {
      if (e.key === 'Escape' && this.expanded) {
        e.preventDefault()
        e.stopPropagation()
        this.#toggle()
      }
    }
  }
  get text() {
    return this.getAttribute('text') ?? this.textContent
  }
  set text(v) {
    if (v == null) this.removeAttribute('text')
    else this.setAttribute('text', v)
  }
  get mode() {
    const mode = this.getAttribute('mode')
    return ['start', 'middle'].includes(mode) ? mode : 'end'
  }
  set mode(v) {
    this.setAttribute('mode', v)
  }
  get tail() {
    return numeric(this, 'tail', 0, 0, Number.MAX_SAFE_INTEGER)
  }
  set tail(v) {
    this.setAttribute('tail', v)
  }
  get overflow() {
    return !this.#button.hidden
  }
  get expanded() {
    return this.hasAttribute('expanded')
  }
  set expanded(v) {
    this.toggleAttribute('expanded', !!v)
  }
  get displayText() {
    return this.#preview.hidden ? this.text : this.#preview.textContent
  }

  connectedCallback() {
    bindLanguage(this, () => this.refresh())
    upgrade(this, ['text', 'mode', 'tail', 'expanded'])
    this.#resize.observe(this.#line)
    this.#resize.observe(this.#source)
    this.#text.observe(this, { childList: true, characterData: true, subtree: true })
    this.ownerDocument.fonts?.addEventListener('loadingdone', this.#schedule)
    this.refresh()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#resize.disconnect()
    this.#text.disconnect()
    this.ownerDocument.fonts?.removeEventListener('loadingdone', this.#schedule)
    cancelAnimationFrame(this.#raf)
  }
  attributeChangedCallback() {
    if (this.isConnected) this.refresh()
  }
  #toggle() {
    this.expanded = !this.expanded
    emit(this, 'toggle', { expanded: this.expanded })
  }
  #fit(text, width) {
    const chars = segments(text)
    const mode = this.mode,
      tail = this.tail
    const cut = (n) => {
      const last =
        mode === 'start'
          ? n
          : mode === 'end'
            ? 0
            : tail
              ? Math.min(tail, Math.max(0, n - 1))
              : Math.floor(n / 2)
      return chars.slice(0, n - last).join('') + '…' + (last ? chars.slice(-last).join('') : '')
    }
    let left = 0,
      right = chars.length - 1
    while (left < right) {
      const n = Math.ceil((left + right) / 2)
      this.#probe.textContent = cut(n)
      if (this.#probe.getBoundingClientRect().width <= width) left = n
      else right = n - 1
    }
    return cut(left)
  }
  refresh() {
    const full = this.text,
      single = full.replace(/[\r\n]+/g, ' ')
    if (this.#value.textContent !== full) this.#value.textContent = full
    if (this.#source.textContent !== single) this.#source.textContent = single
    const width = this.#line.getBoundingClientRect().width
    const overflow = width > 0 && this.#source.getBoundingClientRect().width > width + 0.1
    const collapsed = overflow && !this.expanded
    this.#button.hidden = !overflow
    this.#button.setAttribute(
      'aria-label',
      this.expanded ? msg(this, '收起完整文本') : msg(this, '展开完整文本')
    )
    this.#button.setAttribute('aria-expanded', String(this.expanded))
    this.#line.toggleAttribute('data-short', collapsed)
    this.#preview.hidden = !collapsed
    if (collapsed) {
      this.#value.title = full
      this.#preview.textContent = this.#fit(single, this.#value.parentElement.getBoundingClientRect().width)
    } else this.#value.removeAttribute('title')
  }
}
define('grow-ellipsis', GrowEllipsis)

export class GrowCopy extends HTMLElement {
  static observedAttributes = ['label', 'value', 'for', 'disabled']
  #button
  #status
  #manual
  #timer
  #version = 0
  #state = 'idle'
  #notice = ''
  constructor() {
    super()
    const root = mount(
      this,
      `<button type="button" part="button">${svg(copy, 17)}
        <span part="caption"></span></button>
      <span role="status" aria-atomic="true" part="status"></span>
      <div part="manual" hidden>
        <textarea aria-label="待手动复制的内容" rows="2" readonly></textarea>
        <button type="button" part="close" aria-label="收起手动复制">${svg(close, 17)}</button>
      </div>`,
      base +
        `
      :host{display:inline-block;vertical-align:middle;overflow-wrap:anywhere}
      [part=button]{justify-content:center;border:1px solid var(--grow-line);background:var(--grow-surface);
        border-radius:var(--grow-radius-control);color:var(--grow-fg);padding-inline:14px;max-width:100%}
      [part=caption]{display:inline-grid;min-width:3em;align-items:center}
      [part=caption]:before{content:attr(data-label);visibility:hidden;height:0}
      [data-copied] svg{color:var(--grow-focus);stroke-dasharray:30;animation:check var(--grow-time-spring) var(--grow-enter)}
      @keyframes check{from{stroke-dashoffset:30}}
      [part=status]:not(.sr):not(:empty){display:block;color:var(--grow-muted);font-size:13px;margin-top:6px}
      [part=manual]{display:flex;align-items:flex-start;gap:4px;margin-top:6px;max-width:100%}
      textarea{font:inherit;line-height:1.5;font-size:16px;min-width:0;flex:1;resize:vertical;padding:6px 8px;
        border:1px solid var(--grow-border);background:var(--grow-surface);color:var(--grow-fg);border-radius:var(--grow-radius-small)}
      @media(forced-colors:active){[part=button]{border-color:ButtonText}}
    `
    )
    this.#button = root.querySelector('[part=button]')
    this.#status = root.querySelector('[part=status]')
    this.#manual = root.querySelector('[part=manual]')
    this.#button.onclick = () => this.copy()
    root.querySelector('[part=close]').onclick = () => this.#dismiss()
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.#manual.hidden) {
        e.preventDefault()
        e.stopPropagation()
        this.#dismiss()
      }
    })
  }
  get htmlFor() {
    return this.getAttribute('for') ?? ''
  }
  set htmlFor(v) {
    this.setAttribute('for', v)
  }
  get value() {
    if (this.hasAttribute('value')) return this.getAttribute('value')
    if (!this.htmlFor) return this.textContent
    const el = find(this, this.htmlFor)
    if (!el || el === this || el.localName === 'grow-copy') return ''
    if (el.localName === 'grow-ellipsis') return el.text
    if (el.localName === 'grow-code') return el.code
    if (el.matches('input,textarea,select,grow-input,grow-textarea')) return el.value
    return el.textContent
  }
  set value(v) {
    if (v == null) this.removeAttribute('value')
    else this.setAttribute('value', v)
  }
  get label() {
    return this.getAttribute('label') || msg(this, '复制')
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get state() {
    return this.#state
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  connectedCallback() {
    bindLanguage(this, () => this.#set(this.#state, this.#notice))
    upgrade(this, ['value', 'htmlFor', 'label', 'disabled'])
    this.#reset()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#reset()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#reset()
  }
  focus(options) {
    this.#button.focus(options)
  }
  click() {
    this.#button.click()
  }
  #dismiss() {
    this.#reset()
    this.focus()
  }
  #reset() {
    this.#version++
    clearTimeout(this.#timer)
    this.#button.disabled = this.disabled
    this.#set('idle')
  }
  #set(state, message = '') {
    this.#state = state
    const success = state === 'copied',
      pending = state === 'copying'
    const caption = this.#button.querySelector('span')
    caption.dataset.label = this.label
    caption.textContent = success ? msg(this, '已复制') : pending ? msg(this, '复制中') : this.label
    this.#button.toggleAttribute('data-copied', success)
    this.#button.setAttribute('aria-busy', String(pending))
    setIcon(this.#button.querySelector('svg'), success ? check : copy)
    this.#manual.hidden = state !== 'fallback'
    if (this.#manual.hidden) this.#manual.querySelector('textarea').value = ''
    this.#status.classList.toggle('sr', success)
    this.#notice = message
    this.#status.textContent = msg(this, message)
  }
  async copy() {
    if (this.disabled || !this.isConnected || this.#state === 'copying') return false
    const value = this.value
    const version = ++this.#version
    clearTimeout(this.#timer)
    if (!value) {
      this.#set('empty', '没有可复制的内容')
      emit(this, 'copy-error', { reason: 'empty' })
      return false
    }
    this.#set('copying')
    try {
      await this.ownerDocument.defaultView.navigator.clipboard.writeText(value)
    } catch {
      if (version !== this.#version) return false
      this.#set('fallback', '未写入剪贴板。请选中下方原文，使用系统复制命令。')
      const box = this.#manual.querySelector('textarea')
      box.value = value
      if (this.matches(':focus-within') || this.ownerDocument.activeElement === this.ownerDocument.body) {
        box.focus({ preventScroll: true })
        box.select()
      }
      emit(this, 'copy-error', { reason: 'clipboard' })
      return false
    }
    if (version !== this.#version) return true
    this.#set('copied', '复制成功')
    emit(this, 'grow-copy', { length: value.length })
    if (version === this.#version) this.#timer = setTimeout(() => this.#set('idle'), 1850)
    return true
  }
}
define('grow-copy', GrowCopy)

const bindAttrs = ['target', 'article', 'offset', 'label', 'aria-label']
class Reader extends HTMLElement {
  #target
  #frame
  #dirty = false
  #events
  #watched = new Set()
  #resize = new ResizeObserver(() => this._schedule(true))
  #edits = new MutationObserver(() => this._schedule(true))
  #owner = new MutationObserver(() => {
    if (!this._source?.isConnected || !this._scope?.isConnected) this._schedule(true)
  })
  get target() {
    return this.#target ?? this.getAttribute('target') ?? ''
  }
  set target(v) {
    if (v instanceof Element) {
      this.removeAttribute('target')
      this.#target = v
      if (this.isConnected) this.refresh()
    } else {
      this.#target = null
      if (v) this.setAttribute('target', v)
      else {
        this.removeAttribute('target')
        if (this.isConnected) this.refresh()
      }
    }
  }
  get article() {
    return this.getAttribute('article') || ''
  }
  set article(v) {
    if (v) this.setAttribute('article', v)
    else this.removeAttribute('article')
  }
  get offset() {
    return numeric(
      this,
      'offset',
      this.target ? 0 : parseFloat(getComputedStyle(this).getPropertyValue('--grow-safe-top')) || 0,
      0,
      2000
    )
  }
  set offset(v) {
    this.setAttribute('offset', v)
  }
  get viewport() {
    return this._view ?? null
  }
  connectedCallback() {
    bindLanguage(this, () => this.refresh())
    upgrade(this, ['target', 'article', 'offset'])
    this.#owner.observe(this.getRootNode(), {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['id']
    })
    this.refresh()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#events?.abort()
    this.#owner.disconnect()
    this.#resize.disconnect()
    this.#edits.disconnect()
    this.#watched.clear()
    cancelAnimationFrame(this.#frame)
    this.#frame = 0
    this._view = this._scope = this._source = null
  }
  attributeChangedCallback(name) {
    if (name === 'target') this.#target = null
    if (this.isConnected) this.refresh()
  }
  _schedule(measure = false) {
    this.#dirty ||= measure
    if (this.#frame) return
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0
      if (!this.isConnected) return
      if (this.#dirty) this.refresh()
      else this._update()
    })
  }
  #bind(source, view, scope) {
    this.#events?.abort()
    this.#edits.disconnect()
    this._source = source
    this._scope = scope
    this._view = view
    this._reset?.()
    if (!view || !scope) return
    this.#events = new AbortController()
    const options = { passive: true, signal: this.#events.signal }
    const win = this.ownerDocument.defaultView
    const measure = () => this._schedule(true)
    const viewport = view === this.ownerDocument.scrollingElement ? win : view
    viewport.addEventListener('scroll', () => this._schedule(), options)
    win.addEventListener('resize', measure, options)
    this.ownerDocument.fonts?.addEventListener('loadingdone', measure, options)
    scope.addEventListener('load', measure, { ...options, capture: true })
    this.#edits.observe(scope, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['id', 'hidden', 'data-anchor', 'class', 'style']
    })
  }
  refresh() {
    this.#dirty = false
    if (!this.isConnected) return
    const doc = this.ownerDocument
    const source = this.#target ?? (this.target ? find(this, this.target) : doc.scrollingElement)
    const view = source?.isConnected
      ? source.viewport instanceof HTMLElement
        ? source.viewport
        : source
      : null
    const scope = this.article ? find(this, this.article) : source
    if (this._scope !== scope || this._view !== view || this._source !== source)
      this.#bind(source, view, scope)
    // A fixed-height scroller does not resize when its content grows. Observe
    // the content boxes too, without re-registering unchanged elements.
    const boxes = new Set(view && scope ? [view, scope, ...scope.children] : [])
    for (const el of this.#watched) if (!boxes.has(el)) this.#resize.unobserve(el)
    for (const el of boxes) if (!this.#watched.has(el)) this.#resize.observe(el)
    this.#watched = boxes
    this._height =
      (view === doc.scrollingElement ? doc.documentElement.clientHeight : view?.clientHeight) || 0
    this._max = Math.max(0, (view?.scrollHeight || 0) - this._height)
    this._offset = this.offset
    this._valid = !!(this._height && scope?.getClientRects().length)
    this._measure()
    this._update()
  }
  _position(el) {
    const view = this._view
    const origin =
      view === this.ownerDocument.scrollingElement ? 0 : view.getBoundingClientRect().top + view.clientTop
    return el.getBoundingClientRect().top - origin + view.scrollTop
  }
}

export class GrowReadingProgress extends Reader {
  static observedAttributes = [...bindAttrs, 'show-value']
  #bar
  #fill
  #readout
  #ratio = 0
  #start
  #end
  constructor() {
    super()
    const root = mount(
      this,
      `<div role="progressbar" part="base" aria-valuemin="0" aria-valuemax="100">
      <div part="track"><div part="fill"></div></div><span part="value"></span></div>`,
      base +
        `
      :host{width:100%}
      [part=base]{display:flex;align-items:center;gap:10px}
      [part=track]{flex:1;height:var(--grow-reading-height,5px);border-radius:99px;overflow:hidden;background:var(--grow-line)}
      [part=fill]{background:var(--grow-active);height:100%;transform-origin:left;transform:scaleX(0)}
      :host(:dir(rtl)) [part=fill]{transform-origin:right}
      span{font-size:var(--grow-type-small);font-variant-numeric:tabular-nums;color:var(--grow-muted);
        width:4.6ch;text-align:end}
      @media(forced-colors:active){[part=track]{border:1px solid CanvasText}[part=fill]{background:Highlight}}
    `
    )
    this.#bar = root.querySelector('[part=base]')
    this.#fill = root.querySelector('[part=fill]')
    this.#readout = root.querySelector('span')
  }
  get ratio() {
    return this.#ratio
  }
  get value() {
    return this.#ratio >= 1 ? 100 : Math.min(99, Math.floor(this.#ratio * 100))
  }
  get showValue() {
    return this.hasAttribute('show-value')
  }
  set showValue(v) {
    this.toggleAttribute('show-value', !!v)
  }
  _measure() {
    this.#bar.setAttribute(
      'aria-label',
      this.getAttribute('label') || this.getAttribute('aria-label') || msg(this, '阅读进度')
    )
    this.#readout.hidden = !this.showValue
    this.#start = 0
    this.#end = this._max
    if (this._valid && this.article) {
      const y = this._position(this._scope)
      this.#start = clamp(y - this._offset, 0, this._max)
      this.#end = clamp(y + this._scope.getBoundingClientRect().height - this._height, 0, this._max)
    }
  }
  _update() {
    const top = this._view?.scrollTop || 0
    const distance = this.#end - this.#start
    // Reaching the end can differ by a fraction of a CSS pixel.
    this.#ratio = !this._valid
      ? 0
      : top >= this.#end - 0.5
        ? 1
        : distance > 0
          ? clamp((top - this.#start) / distance, 0, 1)
          : 0
    this.#fill.style.transform = 'scaleX(' + this.#ratio + ')'
    if (this._valid) this.#bar.setAttribute('aria-valuenow', this.value)
    else this.#bar.removeAttribute('aria-valuenow')
    const value = this._valid ? this.value + '%' : '—'
    if (this.#readout.textContent !== value) this.#readout.textContent = value
  }
}
define('grow-reading-progress', GrowReadingProgress)

export class GrowAnchor extends Reader {
  static observedAttributes = [...bindAttrs, 'vertical']
  #nav
  #links
  #back
  #records = []
  #current = ''
  #history = []
  #pin
  #release
  constructor() {
    super()
    const root = mount(
      this,
      `<nav part="nav">
      <div part="items"></div>
      <button type="button" part="back" aria-label="返回阅读位置" title="返回阅读位置">${svg(undo, 17)}</button>
    </nav>`,
      base +
        `
      :host{width:100%}
      nav{display:flex;align-items:center;gap:4px}
      [part=items]{display:flex;flex:1;min-width:0;overflow:auto;scrollbar-width:thin;gap:3px}
      a{display:flex;align-items:center;min-height:44px;min-width:44px;padding:7px 11px;justify-content:center;
        color:var(--grow-muted);text-decoration:none;white-space:nowrap;flex:none;border-radius:var(--grow-radius-small);
        font-weight:550;transition:background-color var(--grow-time-color),color var(--grow-time-color);touch-action:manipulation}
      a:focus-visible{outline-offset:-2px}
      a[aria-current]{color:var(--grow-focus);background:color-mix(in srgb,var(--grow-accent) 14%,var(--grow-surface));
        text-decoration:underline;text-underline-offset:4px}
      @media(hover:hover){a:hover{color:var(--grow-fg);background:var(--grow-soft)}}
      :host([vertical]) nav{align-items:stretch;flex-direction:column}
      :host([vertical]) [part=items]{flex-direction:column;max-height:var(--grow-anchor-height,340px);flex:auto}
      :host([vertical]) a{justify-content:start;white-space:normal;overflow-wrap:anywhere}
      :host([vertical]) [data-sub]{padding-inline-start:26px}
    `
    )
    this.#nav = root.querySelector('nav')
    this.#back = root.querySelector('button')
    this.#links = root.querySelector('[part=items]')
    this.#back.onclick = () => this.back()
    this.#links.onclick = (e) => {
      const item = this.#records.find((entry) => entry.link === e.target)
      if (!item || e.defaultPrevented || e.altKey || e.metaKey || e.shiftKey || e.ctrlKey) return
      e.preventDefault()
      if (this.goTo(item.id)) emit(this, 'jump', { id: item.id, label: item.label })
    }
    this.#links.onkeydown = (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return
      const links = this.#records
      const index = links.findIndex((row) => row.link === e.target)
      if (index < 0) return
      if (e.key === ' ') {
        e.preventDefault()
        e.target.click()
        return
      }
      const direction = getComputedStyle(this).direction === 'rtl' ? -1 : 1
      const target = {
        ArrowDown: index + 1,
        ArrowUp: index - 1,
        ArrowRight: index + direction,
        ArrowLeft: index - direction,
        Home: 0,
        End: links.length - 1
      }[e.key]
      if (typeof target !== 'number') return
      e.preventDefault()
      links[(target + links.length) % links.length].link.focus()
    }
  }
  get vertical() {
    return this.hasAttribute('vertical')
  }
  set vertical(v) {
    this.toggleAttribute('vertical', !!v)
  }
  get currentId() {
    return this.#current
  }
  get headings() {
    return this.#records.map(({ id, label }) => ({ id, label }))
  }
  get canGoBack() {
    return this.#history.length > 0
  }
  disconnectedCallback() {
    super.disconnectedCallback()
    this._reset()
  }
  _reset() {
    this.#release?.()
    this.#pin = null
    this.#history = []
    this.#back.disabled = true
    this.#current = ''
  }
  _measure() {
    const scope = this._scope
    this.#nav.setAttribute(
      'aria-label',
      this.getAttribute('label') || this.getAttribute('aria-label') || msg(this, '章节导航')
    )
    const old = new Map(this.#records.map((entry) => [entry.id, entry.link]))
    const next = []
    const seen = new Set()
    const headings = this._valid ? scope.querySelectorAll('h2[id],h3[id],[data-anchor][id]') : []
    for (const heading of headings) {
      const id = heading.id
      if (!id || seen.has(id) || !heading.getClientRects().length || heading.closest('[hidden],[inert]'))
        continue
      const name = heading.dataset.anchor?.trim() || heading.textContent.trim()
      if (!name) continue
      seen.add(id)
      const link = old.get(id) ?? document.createElement('a')
      link.part.add('item')
      link.href = '#' + encodeURIComponent(id)
      if (link.textContent !== name) link.textContent = name
      link.toggleAttribute('data-sub', heading.localName === 'h3')
      if (this.#links.children[next.length] !== link)
        this.#links.insertBefore(link, this.#links.children[next.length] ?? null)
      next.push({ id, label: name, heading, link, top: this._position(heading) })
    }
    for (const [id, link] of old) if (!seen.has(id)) link.remove()
    this.#records = next
    this.#nav.hidden = !next.length
  }
  _update() {
    if (!this.#records.length) {
      this.#current = ''
      return
    }
    const scroll = this._view.scrollTop
    if (this.#pin && Math.abs(this.#pin.y - scroll) > 1) this.#pin = null
    const reference = scroll + this._offset + Math.max(0, this._height - this._offset) * 0.2
    let current = this.#records[0]
    for (const entry of this.#records) if (entry.top <= reference) current = entry
    if (this._max > 0 && scroll >= this._max - 1) current = this.#records.at(-1)
    if (this.#pin) current = this.#records.find((entry) => entry.id === this.#pin.id) ?? current
    if (this.#current === current.id && current.link.hasAttribute('aria-current')) return
    this.#current = current.id
    for (const entry of this.#records) {
      if (entry === current) entry.link.setAttribute('aria-current', 'location')
      else entry.link.removeAttribute('aria-current')
    }
    const box = this.#links.getBoundingClientRect(),
      rect = current.link.getBoundingClientRect()
    if (rect.top < box.top || rect.bottom > box.bottom)
      this.#links.scrollTop += (rect.top + rect.bottom - box.top - box.bottom) / 2
    if (rect.left < box.left || rect.right > box.right)
      this.#links.scrollLeft += (rect.left + rect.right - box.left - box.right) / 2
  }
  #scroll(top, id) {
    const y = clamp(top, 0, this._max)
    this._view.scrollTo({ top: y, behavior: 'instant' })
    this.#pin = { id, y: this._view.scrollTop }
    this._update()
  }
  #focus(heading) {
    this.#release?.()
    if (!heading.hasAttribute('tabindex')) {
      heading.tabIndex = -1
      const release = () => {
        if (heading.getAttribute('tabindex') === '-1') heading.removeAttribute('tabindex')
        heading.removeEventListener('blur', release)
        this.#release = null
      }
      this.#release = release
      heading.addEventListener('blur', release)
    }
    heading.focus({ preventScroll: true })
  }
  goTo(id) {
    this.refresh()
    const next = this.#records.find((entry) => entry.id === String(id))
    if (!next) return false
    const origin = this.#records.find((entry) => entry.id === this.#current)
    const scroll = this._view.scrollTop
    const target = clamp(next.top - this._offset, 0, this._max)
    if (this.#current !== next.id || Math.abs(scroll - target) > 1) {
      this.#history.push({ id: this.#current, top: scroll, delta: scroll - (origin?.top || 0) })
      if (this.#history.length > 24) this.#history.shift()
      this.#back.disabled = false
    }
    this.#scroll(target, next.id)
    this.#focus(next.heading)
    return true
  }
  back() {
    this.refresh()
    if (!this.canGoBack || !this._valid) return false
    const record = this.#history.pop()
    const origin = this.#records.find((entry) => entry.id === record.id)
    this.#back.disabled = !this.canGoBack
    this.#scroll(origin ? origin.top + record.delta : record.top, origin?.id)
    if (origin) this.#focus(origin.heading)
    else this.#links.querySelector('[aria-current]')?.focus({ preventScroll: true })
    return true
  }
}
define('grow-anchor', GrowAnchor)
