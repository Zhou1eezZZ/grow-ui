import { checkmark } from '../icons/internal.js'
import { define, emit, mount, bindLanguage, message as msg } from './core.js'

const base = `
  :host{display:block;max-width:100%;width:100%;min-width:0;line-height:1.55;font-size:var(--grow-type-label);color:var(--grow-fg)}
  [part=frame]{position:relative;border:1px solid var(--grow-line);border-radius:var(--grow-radius-control);
    background:var(--grow-surface);overflow:hidden;min-width:0}
  [part=viewport]{min-width:0;overflow:auto;overflow-wrap:anywhere;scroll-behavior:auto;overflow-anchor:none}
  [part=viewport]:focus-visible{outline-offset:-2px;border-radius:calc(var(--grow-radius-control) - 1px)}
  button{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;
    background:none;border:0;padding:4px 10px;cursor:pointer;color:var(--grow-muted);
    font-weight:550;border-radius:var(--grow-radius-small);touch-action:manipulation;transition:background var(--grow-time-color)}
  button:focus-visible{outline-offset:-2px}
  button:disabled{cursor:not-allowed;opacity:.5}
  @media(hover:hover){button:enabled:hover{color:var(--grow-fg);background:var(--grow-soft)}}
  button[aria-current]{color:var(--grow-focus);background:color-mix(in srgb,var(--grow-accent) 14%,var(--grow-surface))}
  @media(forced-colors:active){
    [part=frame]{border-color:CanvasText}button[aria-current]{text-decoration:underline}
    button:disabled{color:GrayText;opacity:1}
  }
`
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const number = (el, name, fallback, min, max) => {
  const raw = el.getAttribute(name)
  return raw?.trim() && Number.isFinite(+raw) ? clamp(Math.floor(+raw), min, max) : fallback
}
const label = (el, fallback) => el.getAttribute('label') || el.getAttribute('aria-label') || msg(el, fallback)
const nameAttrs = ['height', 'label', 'aria-label']
const mark = (el, on) =>
  on ? el.setAttribute('aria-current', 'location') : el.removeAttribute('aria-current')
function upgrade(el, keys) {
  for (const key of keys)
    if (Object.hasOwn(el, key)) {
      const value = el[key]
      delete el[key]
      el[key] = value
    }
}

export class GrowScrollArea extends HTMLElement {
  static observedAttributes = [...nameAttrs, 'native']
  #box
  #viewport
  #content
  #rail
  #thumb
  #nav
  #sections = []
  #index = -1
  #pin
  #drag
  #range = 0
  #travel = 0
  #idle
  #frame
  #resize = new ResizeObserver(() => this.#schedule())
  #mutations = new MutationObserver(() => this.#schedule())
  #fallback = matchMedia('(forced-colors:active), (pointer:coarse)')
  #schedule = () => {
    cancelAnimationFrame(this.#frame)
    this.#frame = requestAnimationFrame(() => {
      if (this.isConnected) this.refresh()
    })
  }
  constructor() {
    super()
    const root = mount(
      this,
      `
      <div part="frame">
        <div part="viewport" tabindex="0" role="region" id="viewport"><div part="content"><slot></slot></div></div>
        <div part="rail" role="scrollbar" tabindex="0" aria-controls="viewport" aria-orientation="vertical"
          aria-valuemin="0" aria-valuenow="0" hidden><div part="thumb"></div></div>
        <i aria-hidden="true" id="probe"></i>
      </div>
      <nav part="markers" hidden></nav>`,
      base +
        `
      #probe{position:absolute;inset:0 auto auto 0;pointer-events:none;visibility:hidden;width:40px;height:20px;overflow-y:scroll}
      [part=content]{display:flow-root;padding:12px 14px}
      [data-custom] [part=viewport]{scrollbar-width:none}
      [data-custom] [part=viewport]::-webkit-scrollbar{display:none}
      [data-custom] [part=content]{padding-inline-end:28px}
      [part=rail]{position:absolute;inset-block:4px;inset-inline-end:0;width:24px;cursor:pointer;
        touch-action:none;user-select:none;border-radius:8px;outline-offset:-2px}
      [part=thumb]{position:absolute;top:0;inset-inline-end:0;width:100%;cursor:grab;
        opacity:0;transition:opacity var(--grow-time-exit)}
      [data-fixed] [part=thumb],[data-moving] [part=thumb],[part=rail]:hover [part=thumb],
      [part=rail]:focus-visible [part=thumb]{opacity:1}
      [part=thumb]:before{content:'';position:absolute;inset-block:0;inset-inline-end:4px;width:4px;
        background:var(--grow-border);border-radius:99px;transition:width var(--grow-time-press),background var(--grow-time-color)}
      [part=rail]:is(:hover,:focus-visible,[data-drag]) [part=thumb]:before{width:8px;background:var(--grow-muted)}
      [data-drag] [part=thumb]{cursor:grabbing}
      [part=tick]{position:absolute;inset-inline-start:2px;width:5px;height:2px;background:var(--grow-border);
        border-radius:2px;pointer-events:none}
      [part=tick][data-current]{background:var(--grow-active);width:8px}
      nav{display:flex;align-items:center;gap:4px;margin-top:4px;overflow:auto;scrollbar-width:thin}
      button{white-space:nowrap;flex:none;font-size:13px}
    `
    )
    this.#box = root.querySelector('[part=frame]')
    this.#viewport = root.querySelector('#viewport')
    this.#content = root.querySelector('[part=content]')
    this.#rail = root.querySelector('[part=rail]')
    this.#thumb = root.querySelector('[part=thumb]')
    this.#nav = root.querySelector('nav')
    this.#viewport.addEventListener('scroll', () => this.#scroll(true), { passive: true })
    this.#rail.onkeydown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const view = this.#viewport
      const y = view.scrollTop
      const next = {
        ArrowUp: y - 40,
        ArrowDown: y + 40,
        PageUp: y - view.clientHeight,
        PageDown: y + view.clientHeight,
        Home: 0,
        End: this.#range,
        ' ': y + view.clientHeight * (e.shiftKey ? -1 : 1)
      }[e.key]
      if (typeof next !== 'number') return
      e.preventDefault()
      view.scrollTop = next
      this.#scroll(true)
    }
    this.#rail.onpointerdown = (e) => this.#start(e)
    this.#rail.onpointermove = (e) => {
      if (this.#drag?.id !== e.pointerId) return
      const { origin, top, scale } = this.#drag
      this.#viewport.scrollTop = top + (e.clientY - origin) * scale
      this.#scroll(true)
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      this.#rail.addEventListener(type, (e) => {
        if (this.#drag?.id === e.pointerId) this.#end()
      })
    this.#nav.onclick = (e) => {
      if (e.target.localName === 'button') this.#jump(Number(e.target.dataset.index))
    }
  }
  get viewport() {
    return this.#viewport
  }
  get height() {
    return number(this, 'height', 240, 80, 1800)
  }
  set height(v) {
    this.setAttribute('height', v)
  }
  get native() {
    return this.hasAttribute('native')
  }
  set native(v) {
    this.toggleAttribute('native', !!v)
  }
  get activeIndex() {
    return this.#index
  }
  get markers() {
    return this.#sections.map((s) => s.label)
  }
  focus(options) {
    this.#viewport.focus(options)
  }
  connectedCallback() {
    bindLanguage(this, () => this.refresh())
    upgrade(this, ['native', 'height'])
    this.#resize.observe(this.#content)
    this.#resize.observe(this.#viewport)
    this.#mutations.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['hidden', 'data-marker']
    })
    this.#fallback.addEventListener('change', this.#schedule)
    this.refresh()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#end()
    this.#resize.disconnect()
    this.#mutations.disconnect()
    this.#fallback.removeEventListener('change', this.#schedule)
    clearTimeout(this.#idle)
    cancelAnimationFrame(this.#frame)
    this.#box.removeAttribute('data-moving')
  }
  attributeChangedCallback() {
    if (this.isConnected) this.refresh()
  }
  refresh() {
    const view = this.#viewport,
      rail = this.#rail
    const title = label(this, '滚动内容')
    view.setAttribute('aria-label', title)
    this.#nav.setAttribute('aria-label', title + msg(this, '段落'))
    rail.setAttribute('aria-label', title + msg(this, '滚动条'))
    view.style.maxHeight = this.height + 'px'
    const custom = !this.native && !this.#fallback.matches && view.clientHeight >= 88
    this.#box.toggleAttribute('data-custom', custom)
    const probe = this.shadowRoot.querySelector('#probe')
    this.#box.toggleAttribute('data-fixed', probe.offsetWidth > probe.clientWidth)
    const range = Math.max(0, view.scrollHeight - view.clientHeight)
    view.tabIndex = range ? 0 : -1
    rail.hidden = !custom || !range
    if (range !== this.#range || rail.hidden) this.#end()
    this.#range = range
    rail.setAttribute('aria-valuemax', range)
    const length = rail.clientHeight
    const size = clamp((length * view.clientHeight) / (view.scrollHeight || 1), 32, length * 0.4)
    this.#thumb.style.height = size + 'px'
    this.#travel = length - size
    const top =
      this.#content.getBoundingClientRect().top + parseFloat(getComputedStyle(this.#content).paddingTop)
    const nodes = Array.from(this.querySelectorAll('[data-marker]')).filter(
      (el) => el.closest('grow-scroll-area') === this && el.getClientRects().length
    )
    const sections = nodes.map((el, index) => {
      const ref = this.#sections[index]
      const button = ref?.button ?? document.createElement('button')
      const tick = ref?.tick ?? document.createElement('i')
      const name = el.dataset.marker.trim() || el.textContent.trim() || msg(this, '段落 ') + (index + 1)
      const position = Math.max(0, el.getBoundingClientRect().top - top)
      if (!ref) {
        tick.part.add('tick')
        tick.setAttribute('aria-hidden', 'true')
        rail.append(tick)
        button.type = 'button'
        button.dataset.index = index
        button.part.add('marker')
        button.setAttribute('aria-controls', 'viewport')
        this.#nav.append(button)
      }
      button.textContent = name
      tick.style.top = clamp(position / (view.scrollHeight || 1), 0, 1) * Math.max(0, length - 2) + 'px'
      return { label: name, position, button, tick }
    })
    for (const section of this.#sections.slice(nodes.length)) {
      section.button.remove()
      section.tick.remove()
    }
    this.#sections = sections
    this.#nav.hidden = !sections.length || !range
    this.#index = -1
    this.#pin = null
    this.#scroll(false)
  }
  jumpTo(index) {
    const target = this.#sections[index]
    if (!target || !Number.isInteger(index)) return false
    this.#viewport.scrollTop = target.position
    this.#pin = { index, top: this.#viewport.scrollTop }
    this.#scroll(true)
    return true
  }
  #jump(index) {
    if (this.jumpTo(index)) emit(this, 'jump', { index, label: this.#sections[index].label })
  }
  #scroll(active) {
    const y = clamp(this.#viewport.scrollTop, 0, this.#range)
    const ratio = this.#range ? y / this.#range : 0
    this.#thumb.style.transform = 'translateY(' + this.#travel * ratio + 'px)'
    this.#rail.setAttribute('aria-valuenow', String(Math.round(y)))
    this.#rail.setAttribute('aria-valuetext', Math.round(ratio * 100) + '%')
    if (active) {
      clearTimeout(this.#idle)
      this.#box.setAttribute('data-moving', '')
      this.#idle = setTimeout(() => this.#box.removeAttribute('data-moving'), 800)
    }
    if (!this.#sections.length) return
    if (this.#pin && Math.abs(y - this.#pin.top) > 1) this.#pin = null
    let index = this.#pin?.index
    if (index == null) {
      index = 0
      while (index + 1 < this.#sections.length && this.#sections[index + 1].position <= y + 2) index++
      if (this.#range && y >= this.#range - 1) index = this.#sections.length - 1
    }
    if (index === this.#index) return
    this.#index = index
    this.#sections.forEach(({ tick, button }, i) => {
      mark(button, i === index)
      tick.toggleAttribute('data-current', i === index)
    })
    const current = this.#sections[index].button
    const box = this.#nav.getBoundingClientRect(),
      rect = current.getBoundingClientRect()
    if (rect.left < box.left || rect.right > box.right)
      this.#nav.scrollLeft += (rect.left + rect.right - box.left - box.right) / 2
  }
  #start(event) {
    if (event.button !== 0 || !event.isPrimary || this.#travel <= 0) return
    const rail = this.#rail
    const bounds = rail.getBoundingClientRect()
    const factor = rail.clientHeight / bounds.height
    const y = (event.clientY - bounds.top) * factor
    event.preventDefault()
    rail.focus({ preventScroll: true })
    if (event.target !== this.#thumb) {
      const index = this.#sections.findIndex(
        (section) => Math.abs(parseFloat(section.tick.style.top) - y) <= 6
      )
      if (index !== -1) {
        this.#jump(index)
        return
      }
      this.#viewport.scrollTop = ((y - this.#thumb.offsetHeight / 2) / this.#travel) * this.#range
      this.#scroll(true)
    }
    try {
      rail.setPointerCapture(event.pointerId)
    } catch {
      return
    }
    this.#drag = {
      id: event.pointerId,
      origin: event.clientY,
      top: this.#viewport.scrollTop,
      scale: (factor * this.#range) / this.#travel
    }
    rail.setAttribute('data-drag', '')
  }
  #end() {
    if (!this.#drag) return
    const id = this.#drag.id
    this.#drag = null
    this.#rail.removeAttribute('data-drag')
    if (this.#rail.hasPointerCapture(id)) this.#rail.releasePointerCapture(id)
  }
}
define('grow-scroll-area', GrowScrollArea)

const choicesCSS =
  base +
  `
  [role=listbox]{position:relative;scrollbar-width:thin;scrollbar-color:var(--grow-border) transparent;
    scroll-padding-block:2px;isolation:isolate}
  [part=empty]{padding:24px 12px;text-align:center;color:var(--grow-muted)}
  [role=option]{display:flex;align-items:center;min-height:44px;gap:10px;padding-inline:12px;cursor:pointer;
    touch-action:manipulation;position:relative;transition:background-color var(--grow-time-press)}
  [role=option]>span{display:block;min-width:0;flex:1;overflow:hidden}
  [role=option]+[role=option]{border-top:1px solid var(--grow-line)}
  [part=description]{display:block;color:var(--grow-muted);font-size:var(--grow-type-small)}
  @media(hover:hover){[role=option]:not([aria-disabled]):hover{background-color:var(--grow-soft)}}
  [role=option][aria-selected=true]{font-weight:550;background:color-mix(in srgb,var(--grow-accent) 15%,var(--grow-surface))}
  [role=option]>[part=check]{flex:none;color:var(--grow-focus)}
  :host([disabled]) [role=option],[role=option][aria-disabled=true]{cursor:not-allowed;opacity:.52}
  [role=listbox]:focus-visible [data-active]{outline:2px solid var(--grow-focus);outline-offset:-3px;border-radius:6px}
  @media(forced-colors:active){[role=option][aria-selected=true]{color:Highlight;text-decoration:underline}
    [role=option][aria-disabled=true]{color:GrayText;opacity:1}}
`
function parse(text) {
  try {
    const value = JSON.parse(text)
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}
function text(v) {
  return typeof v === 'string' || typeof v === 'number' ? String(v) : ''
}
function normalize(item, group = '') {
  const source = item != null && typeof item === 'object' ? item : { value: item }
  const value = text(source.value ?? source.label)
  const caption = text(source.label) || value
  return {
    value,
    label: caption,
    description: text(source.description),
    disabled: !!source.disabled || !value,
    item,
    group
  }
}
const fields = [...nameAttrs, 'value', 'disabled', 'empty-text']
class Options extends HTMLElement {
  _rows = []
  _active = -1
  _selected = -1
  #byValue = new Map()
  #lastKey = 0
  #prefix = ''
  constructor(extra, css) {
    super()
    const root = mount(
      this,
      `<div part="frame">
      <div part="viewport" role="listbox" tabindex="0" id="viewport"></div>
      <div part="empty" role="status" hidden></div>${extra}</div>`,
      choicesCSS + css
    )
    this._box = root.querySelector('[part=frame]')
    this._view = root.querySelector('#viewport')
    this._empty = root.querySelector('[part=empty]')
    this._view.addEventListener('keydown', (e) => this.#key(e))
    this._view.addEventListener('click', (e) => {
      const node = e.target.closest('[role=option]')
      if (!node || e.defaultPrevented || this.disabled) return
      const i = Number(node.dataset.index)
      if (!this._rows[i] || this._rows[i].disabled) return
      this._view.focus({ preventScroll: true })
      this.#choose(i)
    })
  }
  get viewport() {
    return this._view
  }
  get height() {
    return number(this, 'height', 264, 96, 1800)
  }
  set height(v) {
    this.setAttribute('height', v)
  }
  get value() {
    return this._rows[this._selected]?.value ?? ''
  }
  set value(v) {
    if (v == null || v === '') this.removeAttribute('value')
    else this.setAttribute('value', v)
  }
  get selectedIndex() {
    return this._selected
  }
  get activeIndex() {
    return this._active
  }
  get selectedItem() {
    return this._rows[this._selected]?.item ?? null
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  focus(options) {
    if (!this.disabled) this._view.focus(options)
  }
  focusIndex(index) {
    if (this.disabled || !Number.isInteger(index) || !this._rows[index] || this._rows[index].disabled)
      return false
    this._move(index)
    this._view.focus({ preventScroll: true })
    return true
  }
  _update(rows) {
    const previous = this._rows[this._active]?.value
    this._rows = rows
    this.#byValue.clear()
    rows.forEach((record, i) => {
      if (record.disabled) return
      if (this.#byValue.has(record.value)) record.disabled = true
      else this.#byValue.set(record.value, i)
    })
    this._selected = this.#byValue.get(this.getAttribute('value')) ?? -1
    this._active = this.#byValue.get(previous) ?? (this._selected >= 0 ? this._selected : this._next(0, 1))
    this._settings()
  }
  _settings() {
    this._view.style.maxHeight = this.height + 'px'
    this._view.setAttribute('aria-label', label(this, '选择项目'))
    this._view.tabIndex = this.disabled ? -1 : 0
    this._view.setAttribute('aria-disabled', String(this.disabled))
    this._view.hidden = !this._rows.length
    this._empty.hidden = !!this._rows.length
    this._empty.textContent = this._rows.length
      ? ''
      : this.getAttribute('empty-text') || msg(this, '暂无选项')
  }
  _node(i) {
    return this.shadowRoot.getElementById('row-' + i)
  }
  _option(i) {
    const row = this._rows[i],
      el = document.createElement('div')
    el.part.add('item')
    el.id = 'row-' + i
    el.dataset.index = i
    el.setAttribute('role', 'option')
    el.setAttribute('aria-posinset', i + 1)
    el.setAttribute('aria-setsize', this._rows.length)
    if (row.disabled) el.setAttribute('aria-disabled', 'true')
    const body = document.createElement('span')
    const caption = document.createElement('span')
    caption.part.add('label')
    caption.textContent = row.label
    body.append(caption)
    if (row.description) {
      const description = document.createElement('span')
      description.part.add('description')
      description.textContent = row.description
      body.append(description)
    }
    el.append(body)
    this._mark(el, i === this._selected)
    return el
  }
  _mark(el, selected) {
    if (!el) return
    el.setAttribute('aria-selected', String(selected))
    checkmark(el, selected)
  }
  _syncActive() {
    const old = this._view.querySelector('[data-active]')
    const node = this._node(this._active)
    if (old !== node) old?.removeAttribute('data-active')
    if (node) {
      node.setAttribute('data-active', '')
      this._view.setAttribute('aria-activedescendant', node.id)
    } else this._view.removeAttribute('aria-activedescendant')
  }
  _move(index) {
    if (index < 0) return
    this._active = index
    this._reveal(index)
    this._syncActive()
  }
  _syncValue() {
    const i = this.#byValue.get(this.getAttribute('value')) ?? -1
    this._mark(this._node(this._selected), false)
    this._selected = i
    if (i >= 0) {
      this._move(i)
      this._mark(this._node(i), true)
    }
  }
  _next(i, step) {
    for (; i >= 0 && i < this._rows.length; i += step) if (!this._rows[i].disabled) return i
    return -1
  }
  #choose(i) {
    const row = this._rows[i]
    if (!row || row.disabled) return
    if (this._selected === i) {
      this._move(i)
      return
    }
    this.value = row.value
    emit(this, 'change', { value: row.value, label: row.label, index: i, item: row.item, group: row.group })
  }
  #key(e) {
    if (
      this.disabled ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.isComposing ||
      e.defaultPrevented ||
      !this._rows.length
    )
      return
    const i = this._active
    let next = -1
    if (e.key === 'ArrowDown') next = this._next(i + 1, 1)
    else if (e.key === 'ArrowUp') next = this._next(i - 1, -1)
    else if (e.key === 'Home') next = this._next(0, 1)
    else if (e.key === 'End') next = this._next(this._rows.length - 1, -1)
    else if (e.key === 'PageUp' || e.key === 'PageDown') {
      const step = e.key === 'PageDown' ? 1 : -1
      const size = this.rowHeight || this._node(i)?.offsetHeight || 44
      const target = clamp(
        i + step * Math.max(1, Math.floor(this._view.clientHeight / size)),
        0,
        this._rows.length - 1
      )
      next = this._next(target, step)
      if (next < 0) next = this._next(target, -step)
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (!e.repeat) this.#choose(i)
    } else if (e.key.length === 1) {
      const now = performance.now(),
        key = e.key.toLocaleLowerCase()
      this.#prefix = (now - this.#lastKey < 650 ? this.#prefix : '') + key
      this.#lastKey = now
      const find = (prefix) => {
        for (let n = 1; n <= this._rows.length; n++) {
          const index = (i + n) % this._rows.length,
            record = this._rows[index]
          if (!record.disabled && record.label.toLocaleLowerCase().startsWith(prefix)) return index
        }
        return -1
      }
      next = find(this.#prefix)
      if (next < 0) {
        this.#prefix = key
        next = find(key)
      }
      if (next < 0)
        next = this._rows.findIndex((row) => !row.disabled && row.group.toLocaleLowerCase() === key)
    } else return
    e.preventDefault()
    this._move(next)
  }
}

export class GrowIndexList extends Options {
  static observedAttributes = [...fields, 'groups']
  #groups = []
  #sections = []
  #rail
  #current = -1
  #pin
  #resize = new ResizeObserver(() => this.#track())
  constructor() {
    super(
      `<nav part="index"></nav>`,
      `
      [part=frame]{display:grid;grid-template-columns:minmax(0,1fr) auto}
      [part=group]{position:relative}
      [part=heading]{position:sticky;top:0;z-index:1;padding:4px 12px;min-height:30px;
        font-size:13px;font-weight:600;color:var(--grow-muted);background:var(--grow-soft)}
      [part=item]{padding-block:7px}
      nav{min-height:0;overflow:auto;scrollbar-width:thin;display:flex;flex-direction:column;
        border-inline-start:1px solid var(--grow-line);max-width:66px}
      nav button{flex:none;font-size:13px}
      nav button[aria-current]{font-weight:700;text-decoration:underline;text-underline-offset:3px}
    `
    )
    this.#rail = this.shadowRoot.querySelector('nav')
    this._view.addEventListener('scroll', () => this.#track(), { passive: true })
    this.#rail.addEventListener('keydown', (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey) return
      const enabled = Array.from(this.#rail.querySelectorAll('button:enabled'))
      const i = enabled.indexOf(e.target)
      if (i < 0) return
      const index = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: enabled.length - 1 }[e.key]
      if (typeof index !== 'number') return
      e.preventDefault()
      const next = enabled[clamp(index, 0, enabled.length - 1)]
      next.focus()
      next.click()
    })
  }
  get groups() {
    return this.#groups
  }
  set groups(v) {
    this.#groups = Array.isArray(v) ? v : []
    if (this.isConnected) this.#populate()
  }
  get currentGroup() {
    return this.#sections[this.#current]?.label ?? ''
  }
  connectedCallback() {
    bindLanguage(this, () => {
      this._settings()
      this.#rail.setAttribute('aria-label', label(this, '列表') + msg(this, '分组索引'))
    })
    upgrade(this, ['groups', 'height', 'value', 'disabled'])
    this.#populate()
    this.#resize.observe(this._view)
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#resize.disconnect()
  }
  attributeChangedCallback(key, old, v) {
    if (key === 'groups') {
      this.groups = parse(v)
      return
    }
    if (!this.isConnected) return
    if (key === 'value') this._syncValue()
    else this.#populate()
  }
  #populate() {
    const view = this._view
    const previous = this._rows[this._active]?.value
    const offset = this._node(this._active)?.getBoundingClientRect().top
    const rows = []
    this.#sections = []
    this.#current = -1
    this.#pin = null
    const content = document.createDocumentFragment()
    const buttons = document.createDocumentFragment()
    for (const group of this.groups) {
      if (!Array.isArray(group?.items) || !group.items.length) continue
      const name = text(group.label) || '#'
      const start = rows.length
      const section = document.createElement('div')
      section.part.add('group')
      section.setAttribute('role', 'group')
      section.setAttribute('aria-label', name)
      const heading = document.createElement('div')
      heading.part.add('heading')
      heading.setAttribute('aria-hidden', 'true')
      heading.textContent = name
      section.append(heading)
      const index = this.#sections.length
      const button = document.createElement('button')
      button.type = 'button'
      button.part.add('letter')
      button.setAttribute('aria-controls', 'viewport')
      button.textContent = name
      button.onclick = () => {
        if (this.jumpTo(index)) emit(this, 'jump', { index, label: name })
      }
      buttons.append(button)
      for (const item of group.items) rows.push(normalize(item, name))
      this.#sections.push({ label: name, start, end: rows.length, section, heading, button })
      content.append(section)
    }
    this._update(rows)
    for (const group of this.#sections) {
      const { start, end, section, button } = group
      group.first = -1
      for (let i = start; i < end; i++) {
        const option = this._option(i)
        option.setAttribute('aria-posinset', i - start + 1)
        option.setAttribute('aria-setsize', end - start)
        section.append(option)
        if (!rows[i].disabled && group.first === -1) group.first = i
      }
      button.disabled = this.disabled || group.first === -1
    }
    this.#rail.setAttribute('aria-label', label(this, '列表') + msg(this, '分组索引'))
    this.#rail.hidden = !this.#sections.length
    this.#rail.style.maxHeight = this.height + 'px'
    this.#rail.replaceChildren(buttons)
    view.replaceChildren(content)
    if (this._active >= 0) {
      if (previous === rows[this._active].value && offset !== undefined) {
        view.scrollTop += this._node(this._active).getBoundingClientRect().top - offset
      } else this._reveal(this._active)
    }
    this._syncActive()
    this.#track()
  }
  #track() {
    const view = this._view
    if (this.#pin && Math.abs(view.scrollTop - this.#pin.top) > 1) this.#pin = null
    let index = this.#pin?.index
    if (index == null) {
      index = this.#sections.findLastIndex((group) => group.section.offsetTop <= view.scrollTop + 1)
      const max = view.scrollHeight - view.clientHeight
      if (max > 0 && view.scrollTop >= max - 1) index = this.#sections.length - 1
    }
    if (index === this.#current || index < 0) return
    this.#current = index
    const current = this.#sections[index]
    const stop = current.button.disabled ? this.#rail.querySelector('button:enabled') : current.button
    this.#sections.forEach(({ button }, i) => {
      mark(button, i === index)
      button.tabIndex = button === stop ? 0 : -1
    })
    const rect = current.button.getBoundingClientRect(),
      box = this.#rail.getBoundingClientRect()
    if (rect.top < box.top) this.#rail.scrollTop += rect.top - box.top
    else if (rect.bottom > box.bottom) this.#rail.scrollTop += rect.bottom - box.bottom
  }
  jumpTo(group) {
    const index = typeof group === 'string' ? this.#sections.findIndex((s) => s.label === group) : group
    const record = this.#sections[index]
    if (!record || !Number.isInteger(index) || record.first < 0 || this.disabled) return false
    this._view.scrollTop = record.section.offsetTop
    this._active = record.first
    this.#pin = { index, top: this._view.scrollTop }
    this._syncActive()
    this.#track()
    return true
  }
  _reveal(index) {
    const option = this._node(index)
    if (!option) return
    const view = this._view
    const section = option.parentElement
    const y = section.offsetTop + option.offsetTop
    const height = section.firstElementChild.offsetHeight
    if (y < view.scrollTop + height) view.scrollTop = y - height
    else if (y + option.offsetHeight > view.scrollTop + view.clientHeight)
      view.scrollTop = y + option.offsetHeight - view.clientHeight
    this.#track()
  }
}
define('grow-index-list', GrowIndexList)

export class GrowVirtualList extends Options {
  static observedAttributes = [...fields, 'items', 'row-height', 'overscan', 'jump']
  #items = []
  #spacer
  #rendered = new Map()
  #start = 0
  #end = 0
  #lastHeight = 52
  #format
  #tools
  #field
  #go
  #status
  #frame
  #resize = new ResizeObserver(() => this.#schedule())
  constructor() {
    super(
      `<div part="tools" hidden><span part="range" dir="ltr"></span>
      <label>第 <input type="number" min="1" inputmode="numeric" aria-label="跳至第几项"> 项</label>
      <button type="button" part="go">前往</button></div>`,
      `
      :host{container-type:inline-size}
      [part=spacer]{position:relative}
      [part=item]{position:absolute;inset-inline:0;box-sizing:border-box;height:var(--row);line-height:1.34;overflow:hidden}
      [part=item] span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
      [part=number]{flex:none;color:var(--grow-muted);font-size:12px;font-variant-numeric:tabular-nums;
        min-width:var(--digits);font-style:normal;text-align:end}
      [part=tools]{display:flex;align-items:center;gap:4px 10px;flex-wrap:wrap;justify-content:flex-end;
        border-top:1px solid var(--grow-line);padding:6px 10px;font-size:13px;color:var(--grow-muted);
        font-variant-numeric:tabular-nums}
      [part=range]{margin-inline-end:auto}
      label{display:flex;gap:6px;align-items:center}
      input{appearance:textfield;height:44px;min-width:58px;width:var(--jump-width);max-width:116px;
        text-align:center;padding:0 4px;color:var(--grow-fg);border-radius:var(--grow-radius-small);
        background:var(--grow-surface);border:1px solid var(--grow-border);font-size:16px}
      @container(max-width:314px){[part=range]{width:100%;text-align:center}
        [part=tools]{justify-content:center;row-gap:2px}}
      input::-webkit-outer-spin-button,input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
      button{color:var(--grow-focus);background:var(--grow-soft)}
    `
    )
    const root = this.shadowRoot
    this.#spacer = document.createElement('div')
    this.#spacer.part.add('spacer')
    this.#spacer.setAttribute('role', 'presentation')
    this._view.append(this.#spacer)
    this.#tools = root.querySelector('[part=tools]')
    this.#field = root.querySelector('input')
    this.#status = root.querySelector('[part=range]')
    this.#go = root.querySelector('button')
    this.#go.onclick = () => this.#jump()
    this.#field.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        this.#jump()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        this.#field.value = this.visibleRange.start + 1
      }
    }
    this._view.addEventListener('scroll', () => this.#schedule(), { passive: true })
  }
  get items() {
    return this.#items
  }
  set items(value) {
    this.#items = Array.isArray(value) ? value : []
    if (this.isConnected) this.#populate()
  }
  get rowHeight() {
    return number(this, 'row-height', 52, 44, 240)
  }
  set rowHeight(value) {
    this.setAttribute('row-height', value)
  }
  get overscan() {
    return number(this, 'overscan', 4, 0, 50)
  }
  set overscan(value) {
    this.setAttribute('overscan', value)
  }
  get jump() {
    return this.hasAttribute('jump')
  }
  set jump(value) {
    this.toggleAttribute('jump', !!value)
  }
  get renderItem() {
    return this.#format
  }
  set renderItem(fn) {
    this.#format = typeof fn === 'function' ? fn : undefined
    if (this.isConnected) this.#reset()
  }
  get visibleRange() {
    const h = this.rowHeight,
      top = Math.max(0, this._view.scrollTop)
    const n = this._rows.length
    return {
      start: Math.min(n, Math.floor(top / h)),
      end: Math.min(n, Math.ceil((top + (this._view.clientHeight || this.height)) / h))
    }
  }
  get renderedRange() {
    return { start: this.#start, end: this.#end }
  }
  connectedCallback() {
    bindLanguage(this, () => this._settings())
    upgrade(this, ['items', 'height', 'rowHeight', 'overscan', 'renderItem', 'jump', 'value', 'disabled'])
    this.#populate()
    this.#resize.observe(this._view)
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#resize.disconnect()
    cancelAnimationFrame(this.#frame)
  }
  attributeChangedCallback(key, old, value) {
    if (key === 'items') {
      this.items = parse(value)
      return
    }
    if (!this.isConnected) return
    if (key === 'value') this._syncValue()
    else if (key === 'row-height') this.#size()
    else {
      this._settings()
      this.#controls()
      this.#paint()
    }
  }
  #schedule() {
    cancelAnimationFrame(this.#frame)
    this.#frame = requestAnimationFrame(() => {
      if (this.isConnected) this.#paint()
    })
  }
  #controls() {
    const total = this._rows.length
    this.#tools.hidden = !this.jump || !total
    this.#go.disabled = this.#field.disabled = this.disabled
    this.#field.max = total
    this.#tools.style.setProperty('--jump-width', String(total).length + 2 + 'ch')
  }
  #populate() {
    const top = this._view.scrollTop
    const anchor = this._rows[Math.floor(top / this.#lastHeight)]?.value
    this._update(Array.from(this.#items, (item) => normalize(item)))
    this.#controls()
    const index = anchor == null ? this._selected : this._rows.findIndex((row) => row.value === anchor)
    this.#size(index < 0 ? Math.floor(top / this.#lastHeight) : index, top % this.#lastHeight)
  }
  #size(index = Math.floor(this._view.scrollTop / this.#lastHeight), remainder = 0) {
    const h = (this.#lastHeight = this.rowHeight)
    const total = this._rows.length
    this.#spacer.style.height = total * h + 'px'
    this.#spacer.style.setProperty('--row', h + 'px')
    this.#spacer.style.setProperty('--digits', String(total).length + 'ch')
    this._view.scrollTop = index * h + Math.min(remainder, h - 1)
    this.#reset()
  }
  #reset() {
    this.#spacer.replaceChildren()
    this.#rendered.clear()
    this.#paint()
  }
  #mount(i) {
    const el = this._option(i)
    const row = this._rows[i]
    el.style.top = i * this.rowHeight + 'px'
    el.title = [row.label, row.description].filter(Boolean).join(' · ')
    const number = document.createElement('i')
    number.part.add('number')
    number.setAttribute('aria-hidden', 'true')
    number.textContent = i + 1
    if (this.#format) {
      const rendered = this.#format(row.item, i)
      const content = el.firstElementChild
      if (rendered instanceof Node) content.replaceChildren(rendered)
      else content.textContent = text(rendered)
    }
    el.prepend(number)
    this.#rendered.set(i, el)
    return el
  }
  #paint() {
    const n = this._rows.length,
      buffer = this.overscan
    const { start, end } = this.visibleRange
    this.#start = Math.max(0, start - buffer)
    this.#end = Math.min(n, end + buffer)
    // Reuse rows shared by the previous and next windows. Absolute positions
    // belong to the stable full-height spacer rather than a scrolling track.
    for (const [i, el] of this.#rendered) {
      if (i >= this.#start && i < this.#end) continue
      el.remove()
      this.#rendered.delete(i)
    }
    for (let i = this.#start; i < this.#end; i++) {
      if (this.#rendered.has(i)) continue
      this.#spacer.insertBefore(this.#mount(i), this.#spacer.children[i - this.#start] ?? null)
    }
    if (this._active < start || this._active >= end) {
      const first = this._next(start, 1)
      this._active = first >= 0 && first < end ? first : -1
    }
    this._syncActive()
    const line = n ? start + 1 + '–' + end + ' / ' + n : ''
    if (this.#status.textContent !== line) this.#status.textContent = line
    if (this.shadowRoot.activeElement !== this.#field)
      this.#field.value = n ? String((this._active < 0 ? start : this._active) + 1) : ''
  }
  _reveal(index) {
    this.scrollToIndex(index, 'nearest')
  }
  scrollToIndex(index, align = 'start') {
    if (!Number.isInteger(index) || index < 0 || index >= this._rows.length) return false
    const h = this.rowHeight,
      view = this._view
    const top = index * h,
      height = view.clientHeight || this.height
    let y = top
    if (align === 'center') y = top - (height - h) / 2
    if (align === 'end') y = top - height + h
    if (align === 'nearest') y = clamp(view.scrollTop, top - height + h, top)
    view.scrollTop = clamp(y, 0, Math.max(0, this._rows.length * h - height))
    this.#paint()
    return true
  }
  #jump() {
    if (!this._rows.length || this.disabled) return
    const entered = this.#field.valueAsNumber
    if (!Number.isSafeInteger(entered)) {
      this.#field.value = this.visibleRange.start + 1
      this.#field.focus()
      return
    }
    const i = clamp(entered, 1, this._rows.length) - 1
    this.scrollToIndex(i)
    if (!this._rows[i].disabled) this._active = i
    this._syncActive()
    this._view.focus({ preventScroll: true })
    this.#field.value = i + 1
    emit(this, 'jump', { index: i, label: this._rows[i].label })
  }
}
define('grow-virtual-list', GrowVirtualList)
