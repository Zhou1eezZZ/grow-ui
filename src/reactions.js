import {
  playMotion,
  define,
  emit,
  mount,
  reduced,
  bindLanguage,
  message as msg,
  inheritedLocale
} from './core.js'
import './symbols.js'

const defaults = [
  { icon: 'heart', label: '喜欢' },
  { icon: 'smile', label: '开心' },
  { icon: 'fire', label: '精彩' },
  { icon: 'thumb-up', label: '赞同' }
]
const style = `
  :host{display:block;max-width:100%;min-width:0;color:var(--grow-fg);line-height:1.4;font-size:14px}
  [part=group]{display:flex;align-items:center;gap:var(--grow-reaction-gap,8px);flex-wrap:wrap}
  button{display:flex;align-items:center;justify-content:center;gap:7px;max-width:100%;min-width:49px;min-height:44px;
    padding:7px 12px;border-radius:30px;position:relative;border:1px solid var(--grow-line);background:var(--grow-surface);cursor:pointer;
    touch-action:manipulation;transition:background-color .16s,border-color .16s,transform .14s var(--grow-ease);color:inherit}
  button[aria-pressed=true]{background:color-mix(in srgb,var(--grow-active) 10%,var(--grow-surface));border-color:var(--grow-active);color:var(--grow-focus)}
  button[aria-pressed=true]::after{content:'';position:absolute;bottom:3px;border-radius:2px;width:9px;height:2px;background:currentColor}
  [part=label]{overflow-wrap:anywhere;min-width:0}
  [part=count]{font-size:13px;font-weight:610;font-variant-numeric:tabular-nums;line-height:1.25;min-width:1ch}
  button:disabled{cursor:not-allowed;opacity:.53}
  button:enabled:active{transform:scale(.95)}
  @media(hover:hover){button:enabled:hover{border-color:var(--grow-focus)}}
  @media(forced-colors:active){button[aria-pressed=true]{border:2px solid Highlight}}
`
const number = { notation: 'compact', maximumFractionDigits: 1 }
const short = new Intl.NumberFormat('zh-CN', number)
const compact = (el, value) => {
  const locale = inheritedLocale(el)
  if (locale !== 'zh-CN') {
    try {
      return new Intl.NumberFormat(locale, number).format(value)
    } catch {}
  }
  return short.format(value)
}
const total = (count, on) =>
  Math.max(on ? 1 : 0, Math.min(Number.MAX_SAFE_INTEGER - 1, Math.floor(+count) || 0))
function normalize(list, multiple) {
  const unique = new Map()
  let chosen = false
  for (const item of list) {
    if (!item?.label) continue
    const value = String(item.value ?? item.icon ?? '')
    if (!value || unique.has(value)) continue
    const selected = !!item.selected && (multiple || !chosen)
    const count = total(item.count, !!item.selected) - (item.selected && !selected ? 1 : 0)
    unique.set(value, {
      value,
      icon: String(item.icon || ''),
      label: String(item.label),
      disabled: !!item.disabled,
      selected,
      count
    })
    if (selected) chosen = true
  }
  return [...unique.values()]
}
const changed = (item, next) =>
  item.selected === next
    ? item
    : { ...item, selected: next, count: total(item.count + (next ? 1 : -1), next) }
const snapshot = (list) => list.map((item) => ({ ...item }))

export class GrowReactions extends HTMLElement {
  static observedAttributes = ['items', 'multiple', 'disabled', 'label', 'show-labels', 'aria-label']
  #items = normalize(defaults, false)
  #builtIn = true
  #group
  #buttons = new Map()
  #animations = new Set()
  #halt = () => {
    for (const animation of this.#animations) animation.cancel()
    this.#animations.clear()
  }
  #animate(element, frames, timing) {
    const animation = playMotion(element, frames, timing)
    this.#animations.add(animation)
    animation.onfinish = animation.oncancel = () => this.#animations.delete(animation)
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#halt()
  }
  constructor() {
    super()
    const root = mount(this, '<div part="group" role="group"></div>', style)
    this.#group = root.querySelector('div')
    this.#group.addEventListener('click', (e) => {
      const button = e.target.closest('button')
      if (!button || button.disabled || this.disabled) return
      const item = this.#items.find((x) => x.value === button.value)
      if (!item || item.disabled) return
      this.#choose(item)
    })
  }
  connectedCallback() {
    bindLanguage(this, () => this.#render())
    for (const key of ['multiple', 'disabled', 'items', 'values', 'value']) {
      if (Object.hasOwn(this, key)) {
        const val = this[key]
        delete this[key]
        this[key] = val
      }
    }
    this.#render()
  }
  attributeChangedCallback(name, before, after) {
    if (before === after) return
    if (name === 'items') {
      if (after === null) this.items = defaults
      else {
        try {
          this.items = JSON.parse(after)
        } catch {
          this.items = []
        }
      }
      return
    }
    if (name === 'multiple' && !this.multiple) this.#items = normalize(this.#items, false)
    if (this.isConnected) this.#render()
  }
  get items() {
    return snapshot(this.#items)
  }
  set items(list) {
    this.#builtIn = list === defaults
    this.#items = normalize(Array.isArray(list) ? list : [], this.multiple)
    if (this.isConnected) this.#render()
  }
  get values() {
    return this.#items.filter((x) => x.selected).map((x) => x.value)
  }
  set values(arr) {
    const incoming = new Set(Array.isArray(arr) ? arr.map(String) : [])
    let chosen = false
    this.#items = this.#items.map((item) => {
      const on = incoming.has(item.value) && (this.multiple || !chosen)
      if (on) chosen = true
      return changed(item, on)
    })
    if (this.isConnected) this.#render()
  }
  get value() {
    return this.values[0] ?? ''
  }
  set value(v) {
    this.values = v == null ? [] : [v]
  }
  get multiple() {
    return this.hasAttribute('multiple')
  }
  set multiple(v) {
    this.toggleAttribute('multiple', !!v)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  #choose(item) {
    const previous = this.#items
    const next = previous.map((x) => changed(x, x === item ? !item.selected : this.multiple && x.selected))
    const detail = () => ({
      value: item.value,
      selected: !item.selected,
      values: next.filter((x) => x.selected).map((x) => x.value),
      items: snapshot(next)
    })
    const approve = this.dispatchEvent(
      new CustomEvent('beforechange', { detail: detail(), bubbles: true, composed: true, cancelable: true })
    )
    if (!approve || previous !== this.#items || this.disabled) return
    this.#items = next
    this.#render()
    const button = this.#buttons.get(item.value)
    if (button && !reduced()) {
      const shape = button.querySelector('grow-icon')
      const number = button.querySelector('[part=count]')
      if (!item.selected)
        this.#animate(
          shape,
          [
            { transform: 'scale(.88)' },
            { transform: 'scale(1.23) translateY(-2px)', offset: 0.44 },
            { transform: 'none' }
          ],
          { duration: 375, easing: 'cubic-bezier(.22,.72,.36,1)' }
        )
      this.#animate(
        number,
        [
          { opacity: 0.52, transform: 'translateY(' + (item.selected ? '-28%' : '28%') + ')' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 212, easing: 'ease-out' }
      )
    }
    emit(this, 'input', detail())
    emit(this, 'change', detail())
  }
  #render() {
    this.#halt()
    const group = this.#group
    group.setAttribute(
      'aria-label',
      this.getAttribute('label') || this.getAttribute('aria-label') || msg(this, '表情回应')
    )
    const names = new Set(customElements.get('grow-icon').names)
    const keep = new Map()
    for (const [i, item] of this.#items.entries()) {
      let button = this.#buttons.get(item.value)
      if (!button) {
        button = document.createElement('button')
        button.type = 'button'
        button.value = item.value
        button.setAttribute('part', 'button')
        button.innerHTML =
          '<grow-icon size="19" part="icon"></grow-icon><span part="label"></span><span part="count"></span>'
      }
      const [icon, label, count] = button.children
      if (icon.name !== item.icon) icon.name = item.icon
      icon.hidden = !names.has(item.icon)
      label.hidden = !icon.hidden && !this.hasAttribute('show-labels')
      const title = this.#builtIn ? msg(this, item.label) : item.label
      label.textContent = title
      count.textContent = item.count < 10000 ? String(item.count) : compact(this, item.count)
      button.setAttribute('aria-label', title + msg(this, '，{} 人', item.count))
      button.setAttribute('aria-pressed', String(item.selected))
      button.title = title
      button.disabled = this.disabled || item.disabled
      if (group.children[i] !== button) group.insertBefore(button, group.children[i] || null)
      keep.set(item.value, button)
    }
    for (const [value, button] of this.#buttons) if (!keep.has(value)) button.remove()
    this.#buttons = keep
    group.hidden = keep.size === 0
  }
}
define('grow-reactions', GrowReactions)
