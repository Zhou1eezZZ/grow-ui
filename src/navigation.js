import { svg, checkmark, dotStroke } from '../icons/internal.js'
import { check, chevron, down, dots } from '../icons/paths/core.js'
import { chevronLeft, exclamation } from '../icons/paths/ui.js'
import { define, emit, mount, bindLanguage, message as msg } from './core.js'

const block = `
  :host{display:block;min-width:0;max-width:100%;font-size:var(--grow-type-label);line-height:1.5;color:var(--grow-fg)}
  button{border:0;background:none;padding:0;min-height:44px;cursor:pointer;touch-action:manipulation;
    border-radius:var(--grow-radius-small);transition:color var(--grow-time-color),background-color var(--grow-time-color)}
  button:disabled{cursor:not-allowed;opacity:.5}
  button:focus-visible{outline-offset:-2px}
  @media(hover:hover){button:enabled:hover{background:var(--grow-soft);color:var(--grow-fg)}}
  @media(forced-colors:active){button:disabled{color:GrayText;opacity:1}}
`
function flags(Type, ...names) {
  for (const name of names)
    Object.defineProperty(Type.prototype, name, {
      get() {
        return this.hasAttribute(name)
      },
      set(value) {
        this.toggleAttribute(name, !!value)
      }
    })
}

function label(el, fallback) {
  return el.getAttribute('label') || el.getAttribute('aria-label') || msg(el, fallback)
}

function move(event, source, items, vertical) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || !items.length) return
  const index = items.indexOf(source)
  if (index < 0) return
  const rtl = !vertical && getComputedStyle(source).direction === 'rtl'
  const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
  const target = { [previous]: index - 1, [next]: index + 1, Home: 0, End: items.length - 1 }[event.key]
  if (typeof target !== 'number') return
  event.preventDefault()
  return items[(target + items.length) % items.length]
}

// Observe only direct membership, never edits inside a consumer's panel.
class Group extends HTMLElement {
  #children = new MutationObserver(() => this.sync())
  connectedCallback() {
    bindLanguage(this, () => this.sync())
    this.#children.observe(this, { childList: true })
    this.sync()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#children.disconnect()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.sync()
  }
}

export class GrowTab extends HTMLElement {
  static observedAttributes = ['label', 'aria-label', 'value', 'disabled']
  get value() {
    return this.getAttribute('value') ?? label(this, '')
  }
  set value(v) {
    this.setAttribute('value', v)
  }
  get label() {
    return label(this, this.value)
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get selected() {
    return this.parentElement?.selectedTab === this
  }
  attributeChangedCallback() {
    if (this.isConnected && this.parentElement?.localName === 'grow-tabs') this.parentElement.sync?.()
  }
  focus(options) {
    this._trigger?.focus(options)
  }
  click() {
    this._trigger?.click()
  }
}
flags(GrowTab, 'disabled')
define('grow-tab', GrowTab)

export class GrowTabs extends Group {
  static observedAttributes = ['label', 'aria-label', 'value', 'disabled', 'vertical', 'manual']
  #items = new Map()
  #list
  #line
  #active
  #serial = 0
  #resize = new ResizeObserver(() => this.#place(false))

  constructor() {
    super()
    const root = mount(
      this,
      `<div part="tabs" role="tablist"><i part="indicator"></i></div>
      <div part="panels"></div>`,
      block +
        `
      [role=tablist]{display:flex;position:relative;overflow:auto;scrollbar-width:thin;
        gap:var(--grow-space-0);border-bottom:1px solid var(--grow-line)}
      button{padding:8px 12px;flex:none;min-width:44px;color:var(--grow-muted);font-weight:550;
        white-space:nowrap}
      button[aria-selected=true]{color:var(--grow-focus)}
      i{position:absolute;bottom:0;left:0;width:1px;height:3px;pointer-events:none;background:var(--grow-active);transform-origin:0 0}
      i[data-move]{transition:transform var(--grow-time-move) var(--grow-ease)}
      [part=panels]{min-width:0;flex:1}
      [role=tabpanel]{padding-block:var(--grow-space-2);overflow-wrap:anywhere;outline-offset:-2px}
      :host([vertical]){display:flex;gap:var(--grow-space-3);align-items:flex-start}
      :host([vertical]) [role=tablist]{flex-direction:column;max-width:45%;border:0;border-inline-end:1px solid var(--grow-line)}
      :host([vertical]) button{text-align:start;white-space:normal;overflow-wrap:anywhere}
      :host([vertical]) i{inset:auto;inset-inline-end:0;top:0;width:3px;height:1px}
      @media(forced-colors:active){button[aria-selected=true]{text-decoration:underline}i{background:Highlight}}
    `
    )
    this.#list = root.querySelector('[role=tablist]')
    this.#line = root.querySelector('i')
    this.#list.addEventListener('focusin', (e) => {
      if (this.manual) this.#stop(e.target)
    })
    this.#list.addEventListener('focusout', (e) => {
      if (this.manual && !this.#list.contains(e.relatedTarget)) this.#stop(this.#active?._trigger)
    })
  }
  get tabs() {
    return Array.from(this.children).filter((el) => el.localName === 'grow-tab')
  }
  get selectedTab() {
    return this.#active ?? null
  }
  get value() {
    return this.#active?.value ?? ''
  }
  set value(v) {
    this.setAttribute('value', v)
  }
  focus(options) {
    this.#active?.focus(options)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this.#resize.disconnect()
  }

  // Keep each trigger and its associated panel in the same ARIA ID scope.
  // Only move the slot assignment: consumers keep their own mounted content.
  #create(tab) {
    const id = ++this.#serial
    const trigger = document.createElement('button')
    trigger.type = 'button'
    trigger.id = 'tab-' + id
    trigger.setAttribute('role', 'tab')
    trigger.part.add('tab')
    const panel = document.createElement('div')
    panel.id = 'panel-' + id
    panel.tabIndex = 0
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', trigger.id)
    panel.part.add('panel')
    trigger.setAttribute('aria-controls', panel.id)
    const slot = document.createElement('slot')
    slot.name = 'grow-panel-' + id
    panel.append(slot)
    this.shadowRoot.querySelector('[part=panels]').append(panel)
    trigger.addEventListener('click', () => this.#select(tab))
    trigger.addEventListener('keydown', (e) => {
      const target = move(
        e,
        tab,
        this.tabs.filter((t) => !t.disabled),
        this.vertical
      )
      if (!target || this.disabled) return
      if (!this.manual) this.#select(target)
      target.focus()
    })
    const item = { trigger, panel, slot, previous: tab.slot }
    this.#items.set(tab, item)
    return item
  }
  sync() {
    const tabs = this.tabs
    const enabled = tabs.filter((t) => !t.disabled)
    const previous = this.#active
    const focused = this.shadowRoot.activeElement
    const inPanel = previous?.contains(this.getRootNode().activeElement)
    this.#active = enabled.find((t) => t.value === this.getAttribute('value')) ?? enabled[0]
    this.#list.setAttribute('aria-label', label(this, '标签页'))
    this.#list.setAttribute('aria-orientation', this.vertical ? 'vertical' : 'horizontal')
    this.#resize.disconnect()
    this.#resize.observe(this.#list)
    for (const [tab, record] of this.#items) {
      if (tab.parentElement === this) continue
      record.trigger.remove()
      record.panel.remove()
      if (tab._trigger === record.trigger) {
        if (tab.slot === record.slot.name) tab.slot = record.previous
        tab._trigger = null
      }
      this.#items.delete(tab)
    }
    tabs.forEach((tab, index) => {
      const { trigger, panel, slot } = this.#items.get(tab) ?? this.#create(tab)
      const active = tab === this.#active
      if (this.#list.children[index] !== trigger) this.#list.insertBefore(trigger, this.#list.children[index])
      tab._trigger = trigger
      if (tab.slot !== slot.name) tab.slot = slot.name
      trigger.textContent = tab.label || msg(this, '标签 ') + (index + 1)
      trigger.disabled = tab.disabled || this.disabled
      trigger.tabIndex = active && !trigger.disabled ? 0 : -1
      trigger.setAttribute('aria-selected', String(active))
      panel.hidden = !active
      this.#resize.observe(trigger)
    })
    this.#place(!!previous && this.#active !== previous)
    if (
      (focused && (!focused.isConnected || focused.disabled || focused.hidden)) ||
      (inPanel && previous !== this.#active)
    ) {
      this.#active?.focus({ preventScroll: true })
    }
  }
  #stop(target) {
    for (const { trigger } of this.#items.values())
      trigger.tabIndex = trigger === target && !trigger.disabled ? 0 : -1
  }
  #select(tab) {
    if (this.disabled || tab.disabled || tab === this.#active) return
    const previousValue = this.value
    this.value = tab.value
    if (this.value !== previousValue) emit(this, 'change', { value: this.value, previousValue })
  }
  #place(moving) {
    const button = this.#items.get(this.#active)?.trigger
    this.#line.hidden = !button
    if (!button) return
    const size = this.vertical ? button.offsetHeight : button.offsetWidth
    if (!size) return
    const transform = this.vertical
      ? 'translateY(' + button.offsetTop + 'px) scaleY(' + size + ')'
      : 'translateX(' + button.offsetLeft + 'px) scaleX(' + size + ')'
    if (this.#line.style.transform !== transform) {
      this.#line.toggleAttribute('data-move', moving)
      this.#line.style.transform = transform
    }
    if (!this.vertical) {
      const a = button.getBoundingClientRect(),
        b = this.#list.getBoundingClientRect()
      if (a.left < b.left || a.right > b.right)
        this.#list.scrollLeft += (a.left + a.right - b.left - b.right) / 2
    }
  }
}
flags(GrowTabs, 'disabled', 'vertical', 'manual')
define('grow-tabs', GrowTabs)

export class GrowDisclosure extends HTMLElement {
  static observedAttributes = ['open', 'disabled', 'label', 'aria-label', 'level']
  #button
  #body
  constructor() {
    super()
    const root = mount(
      this,
      `<div role="heading"><button type="button" part="trigger" id="trigger" aria-controls="panel">
      <slot name="label"></slot>${svg(down, 18, 'arrow')}</button></div>
      <div part="panel" id="panel" aria-labelledby="trigger" role="region"><div><div part="content"><slot></slot></div></div></div>`,
      block +
        `
      button{display:flex;width:100%;padding:10px 8px;justify-content:space-between;text-align:start;
        align-items:center;gap:12px;overflow-wrap:anywhere;font-weight:550}
      button slot{pointer-events:none}
      svg{flex:none;transition:transform var(--grow-time-move) var(--grow-ease)}
      :host([open]) svg{transform:rotate(180deg)}
      [role=region]{display:grid;grid-template-rows:0fr;transition:grid-template-rows var(--grow-time-move) var(--grow-ease)}
      :host([open]) [role=region]{grid-template-rows:1fr}
      [role=region]>div{min-height:0;overflow:hidden}
      [part=content]{padding:4px 8px 14px;line-height:1.65;overflow-wrap:anywhere;color:var(--grow-muted)}
    `
    )
    this.#button = root.querySelector('button')
    this.#body = root.querySelector('[role=region]')
    this.#button.addEventListener('click', () => {
      this.open = !this.open
      emit(this, 'toggle', { open: this.open })
    })
    this.#button.addEventListener('keydown', (e) => {
      const group = this.parentElement
      if (group?.localName === 'grow-accordion')
        move(
          e,
          this,
          group.items.filter((item) => !item.disabled),
          true
        )?.focus()
    })
  }
  get label() {
    return label(this, '详情')
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  focus(options) {
    this.#button.focus(options)
  }
  click() {
    this.#button.click()
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    this.#sync()
  }
  attributeChangedCallback(name, old, value) {
    if (
      name === 'open' &&
      value !== null &&
      old === null &&
      this.isConnected &&
      this.parentElement?.localName === 'grow-accordion'
    )
      this.parentElement.sync?.(this)
    this.#sync()
  }
  #sync() {
    const level = Number(this.getAttribute('level'))
    this.shadowRoot
      .querySelector('[role=heading]')
      .setAttribute('aria-level', Number.isInteger(level) && level > 0 && level <= 6 ? level : 3)
    this.#button.disabled = this.disabled
    this.#button.querySelector('slot').textContent = this.label
    this.#button.setAttribute('aria-expanded', String(this.open))
    if (!this.open && this.contains(this.getRootNode().activeElement)) this.focus()
    this.#body.inert = !this.open
    this.#body.setAttribute('aria-hidden', String(!this.open))
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
}
flags(GrowDisclosure, 'open', 'disabled')
define('grow-disclosure', GrowDisclosure)

export class GrowAccordion extends Group {
  static observedAttributes = ['multiple', 'label', 'aria-label']
  constructor() {
    super()
    mount(
      this,
      '<div part="group" role="group"><slot></slot></div>',
      block +
        `
      ::slotted(grow-disclosure:not(:first-child)){border-block-start:1px solid var(--grow-line)}
    `
    )
    this.addEventListener('toggle', (event) => {
      if (event.target.parentElement === this && event.target.localName === 'grow-disclosure')
        emit(this, 'change', { item: event.target, open: event.target.open })
    })
  }
  get items() {
    return Array.from(this.children).filter((el) => el.localName === 'grow-disclosure')
  }
  collapseAll() {
    for (const item of this.items) item.open = false
  }
  sync(preferred) {
    this.shadowRoot.querySelector('div').setAttribute('aria-label', label(this, '折叠列表'))
    if (this.multiple) return
    const active = preferred ?? this.items.find((item) => item.open)
    for (const item of this.items) if (item !== active && item.open) item.open = false
  }
}
flags(GrowAccordion, 'multiple')
define('grow-accordion', GrowAccordion)

// A real ordered list in the shadow root preserves grouping, while links,
// buttons and translated labels remain owned by the application.
class Sequence extends Group {
  static observedAttributes = ['label', 'aria-label']
  #assigned = new Map()
  sync() {
    const list = this.shadowRoot.querySelector('ol')
    const children = Array.from(this.children)
    for (const [child, previous] of this.#assigned) {
      if (child.parentElement === this) continue
      if (child.slot.startsWith('grow-item-')) child.slot = previous
      this.#assigned.delete(child)
    }
    while (list.children.length > children.length) list.lastElementChild.remove()
    children.forEach((child, index) => {
      let row = list.children[index]
      if (!row) {
        row = document.createElement('li')
        row.part.add('item')
        const slot = document.createElement('slot')
        slot.name = 'grow-item-' + index
        row.append(slot)
        list.append(row)
      }
      if (!this.#assigned.has(child)) this.#assigned.set(child, child.slot)
      if (child.slot !== 'grow-item-' + index) child.slot = 'grow-item-' + index
      this.paint(row, index)
    })
  }
}
const listCSS =
  block +
  `
  ol{display:flex;align-items:center;min-width:0;padding:0;margin:0;list-style:none}
  li{min-width:0;overflow-wrap:anywhere;color:var(--grow-muted)}
  ::slotted(a){color:inherit;text-decoration:none;display:inline-flex;align-items:center;min-height:44px}
  ::slotted(a:hover){text-decoration:underline}
  ::slotted(a:focus-visible){outline:2px solid var(--grow-focus);outline-offset:2px;border-radius:4px}
`

export class GrowBreadcrumb extends Sequence {
  #current
  constructor() {
    super()
    mount(
      this,
      '<nav><ol part="list" role="list"></ol></nav>',
      listCSS +
        `
      ol{flex-wrap:wrap;column-gap:10px}
      li{display:flex;align-items:center;gap:10px;min-height:24px}
      svg{flex:none;color:var(--grow-muted)}
      :host(:dir(rtl)) svg{transform:scaleX(-1)}
      li:last-child{color:var(--grow-fg);font-weight:550}
    `
    )
  }
  sync() {
    this.shadowRoot.querySelector('nav').setAttribute('aria-label', label(this, '当前位置'))
    const last = this.lastElementChild
    if (this.#current !== last && this.#current?.getAttribute('aria-current') === 'page')
      this.#current.removeAttribute('aria-current')
    if (last) last.setAttribute('aria-current', 'page')
    this.#current = last
    super.sync()
  }
  paint(row, index) {
    if (index && row.childElementCount === 1) row.insertAdjacentHTML('afterbegin', svg(chevron, 14))
  }
}
define('grow-breadcrumb', GrowBreadcrumb)

function integer(element, name, fallback, min = 1) {
  const raw = element.getAttribute(name)
  const value = Number(raw)
  return raw?.trim() && Number.isSafeInteger(value) && value >= min ? value : fallback
}

export class GrowSteps extends Sequence {
  static observedAttributes = [...Sequence.observedAttributes, 'current', 'complete', 'error']
  constructor() {
    super()
    mount(
      this,
      '<ol part="list" role="list"></ol>',
      listCSS +
        `
      :host{width:100%}
      ol{align-items:stretch;overflow:auto;scrollbar-width:thin}
      li{flex:1 0 62px;position:relative;display:flex;flex-direction:column;align-items:center;
        text-align:center;gap:6px;font-size:13px;padding:4px}
      li:not(:first-child):before {content:'';position:absolute;inset-inline-end:calc(50% + 18px);
        top:17px;width:calc(100% - 36px);height:2px;background:var(--grow-line);border-radius:1px}
      li[aria-current]:before,li[data-done]:before{background:var(--grow-active)}
      i{width:28px;height:28px;flex:none;border-radius:50%;display:grid;place-items:center;
        border:1px solid var(--grow-border);font-style:normal;font-weight:600;font-variant-numeric:tabular-nums;
        transition:background-color var(--grow-time-color),color var(--grow-time-color)}
      li[aria-current]{font-weight:600;color:var(--grow-fg)}
      li[aria-current] i{background:var(--grow-accent);color:var(--grow-on-accent);border-color:var(--grow-active)}
      li[data-done] i{border-color:var(--grow-active);color:var(--grow-focus);background:var(--grow-soft)}
      :host([error]) li[aria-current] i{color:var(--grow-danger);background:var(--grow-surface);border-color:currentColor}
      small{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
      :host([vertical]) ol{flex-direction:column}
      :host([vertical]) li{flex:0 0 auto;flex-direction:row;align-items:flex-start;gap:12px;text-align:start;
        min-height:48px;line-height:28px}
      :host([vertical]) li:before{inset:auto;inset-inline-start:17px;bottom:calc(100% - 1px);height:var(--gap,12px);width:2px}
      @media(forced-colors:active){li[aria-current] i{outline:2px solid Highlight}}
    `
    )
  }
  get current() {
    return Math.min(integer(this, 'current', 1), this.childElementCount)
  }
  set current(value) {
    this.setAttribute('current', value)
  }
  sync() {
    this.shadowRoot.querySelector('ol').setAttribute('aria-label', label(this, '进度步骤'))
    super.sync()
  }
  paint(row, index) {
    let marker = row.querySelector('i'),
      status = row.querySelector('small')
    if (!marker) {
      marker = document.createElement('i')
      marker.part.add('marker')
      marker.setAttribute('aria-hidden', 'true')
      status = document.createElement('small')
      row.prepend(marker, status)
    }
    const active = !this.complete && index + 1 === this.current
    const done = this.complete || index + 1 < this.current
    const failed = active && this.error
    if (active) row.setAttribute('aria-current', 'step')
    else row.removeAttribute('aria-current')
    row.toggleAttribute('data-done', done)
    if (done || failed) {
      // Keep a text equivalent alongside the decorative stroke and the live status.
      marker.innerHTML = svg(done ? check : exclamation, 18)
      marker.firstElementChild.insertAdjacentHTML(
        'afterbegin',
        done ? '<title>✓</title>' : '<title>!</title>'
      )
    } else marker.textContent = String(index + 1)
    status.textContent = done
      ? msg(this, '已完成 ')
      : failed
        ? msg(this, '未通过 ')
        : active
          ? msg(this, '当前步骤 ')
          : msg(this, '未开始 ')
  }
}
flags(GrowSteps, 'complete', 'error', 'vertical')
define('grow-steps', GrowSteps)

export class GrowDivider extends HTMLElement {
  static observedAttributes = ['vertical', 'decorative']
  constructor() {
    super()
    const root = mount(
      this,
      '<div part="line"><slot></slot></div>',
      `
      :host{display:block;width:100%;min-width:0;color:var(--grow-muted);font-size:var(--grow-type-small)}
      div{display:flex;align-items:center;gap:12px;overflow-wrap:anywhere}
      div:before,div:after{content:'';flex:1;height:1px;background:var(--grow-line)}
      div:not([data-label]):after{display:none}
      :host([vertical]){display:inline-flex;width:auto;align-self:stretch;vertical-align:middle;min-height:1.25em;min-width:1px}
      :host([vertical]) div{flex-direction:column}
      :host([vertical]) div:before,:host([vertical]) div:after{width:1px;height:auto}
      @media(forced-colors:active){div:before,div:after{background:CanvasText}}
    `
    )
    root.querySelector('slot').addEventListener('slotchange', () => this.#sync())
  }
  connectedCallback() {
    this.#sync()
  }
  attributeChangedCallback() {
    this.#sync()
  }
  #sync() {
    const line = this.shadowRoot.querySelector('div')
    const hasContent = this.childElementCount > 0 || !!this.textContent.trim()
    line.toggleAttribute('data-label', hasContent)
    line.firstElementChild.hidden = !hasContent
    line.setAttribute('role', this.decorative ? 'presentation' : 'separator')
    if (this.decorative) line.removeAttribute('aria-orientation')
    else line.setAttribute('aria-orientation', this.vertical ? 'vertical' : 'horizontal')
  }
}
flags(GrowDivider, 'vertical', 'decorative')
define('grow-divider', GrowDivider)

// Keep a fixed number of slots while the current page changes. An ellipsis
// is a non-interactive gap, not a button that can strand keyboard focus.
function pageSlots(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, null, count]
  if (page >= count - 3) return [1, null, count - 4, count - 3, count - 2, count - 1, count]
  return [1, null, page - 1, page, page + 1, null, count]
}

export class GrowPagination extends HTMLElement {
  static observedAttributes = [
    'label',
    'aria-label',
    'page',
    'page-size',
    'total',
    'has-more',
    'disabled',
    'compact',
    'hide-range'
  ]
  #prev
  #next
  #pages
  #jump
  #field
  #count
  #range
  #resize = new ResizeObserver(() => this.#fit())
  constructor() {
    super()
    const root = mount(
      this,
      `<nav>
      <div part="controls">
        <button part="previous" type="button" aria-label="上一页">${svg(chevronLeft, 18)}</button>
        <div part="pages"></div>
        <span part="jump" dir="ltr"><input type="number" min="1" inputmode="numeric" aria-label="跳至页码"><span></span></span>
        <button part="next" type="button" aria-label="下一页">${svg(chevron, 18)}</button>
      </div>
      <div part="range" role="status" aria-atomic="true"></div>
    </nav>`,
      block +
        `
      :host{width:100%;font-variant-numeric:tabular-nums}
      nav{text-align:center}
      [part=controls],[part=pages],[part=jump]{display:flex;align-items:center;justify-content:center;gap:4px}
      button{display:grid;place-items:center;min-width:44px}
      button[aria-current=page]{color:var(--grow-on-accent);background:var(--grow-accent);font-weight:650;
        box-shadow:inset 0 0 0 1px var(--grow-active)}
      /* Preserve both navigation controls during a slot or container resize.
         The measured jump field takes over as soon as layout settles. */
      [part=pages]{min-width:0;overflow-x:auto;scrollbar-width:none;justify-content:safe center;overscroll-behavior-x:contain}
      [part=pages] button,[part=pages] span{width:var(--cell);flex:none}
      [part=pages] span{display:grid;place-items:center;color:var(--grow-muted)}
      [part=pages] svg{${dotStroke}}
      [part=jump]{gap:8px;min-height:44px;min-width:0;color:var(--grow-muted);overflow-wrap:anywhere}
      [part=jump] span{min-width:0}
      input{appearance:textfield;min-width:32px;width:var(--cell);max-width:52%;height:44px;background:var(--grow-surface);
        color:var(--grow-fg);padding:0 4px;text-align:center;border:1px solid var(--grow-border);border-radius:var(--grow-radius-small)}
      input::-webkit-outer-spin-button,input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
      input:disabled{opacity:.5}
      :host(:dir(rtl)) svg{transform:scaleX(-1)}
      [part=range]{min-height:1.5em;font-size:var(--grow-type-small);color:var(--grow-muted);margin-top:4px;overflow-wrap:anywhere}
      :host([hide-range]) [part=range]{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
      @media(forced-colors:active){[aria-current=page]{outline:2px solid Highlight;outline-offset:-4px}}
    `
    )
    this.#prev = root.querySelector('[part=previous]')
    this.#next = root.querySelector('[part=next]')
    this.#pages = root.querySelector('[part=pages]')
    this.#jump = root.querySelector('[part=jump]')
    this.#field = root.querySelector('input')
    this.#count = this.#jump.querySelector('span')
    this.#range = root.querySelector('[part=range]')
    this.#prev.onclick = () => this.#go(this.page - 1)
    this.#next.onclick = () => this.#go(this.page + 1)
    this.#pages.onclick = (e) => {
      if (e.target.localName === 'button') this.#go(Number(e.target.dataset.page))
    }
    this.#field.onchange = () => this.#commit()
    this.#field.onkeydown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault()
        if (e.key === 'Enter') this.#commit()
        else this.#field.value = String(this.page)
      }
    }
  }
  get pageSize() {
    return integer(this, 'page-size', 25)
  }
  set pageSize(v) {
    this.setAttribute('page-size', v)
  }
  get total() {
    return integer(this, 'total', null, 0)
  }
  set total(v) {
    if (v == null) this.removeAttribute('total')
    else this.setAttribute('total', v)
  }
  get pageCount() {
    return this.total === null ? null : Math.ceil(this.total / this.pageSize)
  }
  get page() {
    return Math.min(integer(this, 'page', 1), Math.max(1, this.pageCount ?? Number.MAX_SAFE_INTEGER))
  }
  set page(v) {
    this.setAttribute('page', v)
  }
  get hasMore() {
    return this.hasAttribute('has-more')
  }
  set hasMore(v) {
    this.toggleAttribute('has-more', !!v)
  }
  get from() {
    return !this.total ? null : (this.page - 1) * this.pageSize + 1
  }
  get to() {
    return !this.total ? null : Math.min(this.page * this.pageSize, this.total)
  }
  connectedCallback() {
    bindLanguage(this, () => {
      const draft = this.shadowRoot.activeElement === this.#field ? this.#field.value : null
      this.#sync()
      if (draft != null) this.#field.value = draft
    })
    this.#sync()
    this.#resize.observe(this)
    // In a nested custom element the parent slot can acquire its real width
    // later in this upgrade turn. Re-measure before the first frame.
    queueMicrotask(() => {
      if (this.isConnected) this.#fit()
    })
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#resize.disconnect()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#sync()
  }
  #commit() {
    const v = this.#field.valueAsNumber
    if (Number.isSafeInteger(v)) this.#go(v)
    this.#field.value = String(this.page)
  }
  #go(v) {
    if (this.disabled || this.total === 0 || (this.total === null && v > this.page && !this.hasMore)) return
    const previous = this.page
    this.page = Math.max(1, Math.min(v, this.pageCount ?? Number.MAX_SAFE_INTEGER))
    if (previous !== this.page)
      emit(this, 'change', {
        page: this.page,
        pageSize: this.pageSize,
        total: this.total,
        from: this.from,
        to: this.to
      })
  }
  #fit() {
    const count = this.pageCount
    const active = this.shadowRoot.activeElement
    const digits = String(count ?? this.page).length
    const cell = Math.max(44, digits * 10 + 16)
    this.#jump.parentElement.style.setProperty('--cell', cell + 'px')
    this.#pages.hidden = !count || this.compact || this.clientWidth < 92 + Math.min(count, 7) * (cell + 4)
    this.#jump.hidden = !this.#pages.hidden
    if (active?.parentElement === this.#pages && this.#pages.hidden && !this.#field.hidden)
      this.#field.focus({ preventScroll: true })
    else if (active === this.#field && this.#jump.hidden) this.#current()?.focus({ preventScroll: true })
  }
  #current() {
    return this.#pages.querySelector('[aria-current=page]')
  }
  #sync() {
    const count = this.pageCount,
      page = this.page
    const active = this.shadowRoot.activeElement
    this.shadowRoot.querySelector('nav').setAttribute('aria-label', label(this, '分页'))
    this.#prev.disabled = this.disabled || page <= 1
    this.#next.disabled =
      this.disabled || (count === null ? !this.hasMore || page === Number.MAX_SAFE_INTEGER : page >= count)
    const slots = pageSlots(page, count ?? 0)
    while (this.#pages.children.length > slots.length) this.#pages.lastElementChild.remove()
    slots.forEach((number, index) => {
      const tag = number === null ? 'span' : 'button'
      let el = this.#pages.children[index]
      if (el?.localName !== tag) {
        const newCell = document.createElement(tag)
        if (el) el.replaceWith(newCell)
        else this.#pages.append(newCell)
        el = newCell
      }
      if (number === null) {
        if (!el.firstChild) el.innerHTML = svg(dots, 17)
        el.setAttribute('aria-hidden', 'true')
      } else {
        el.type = 'button'
        el.textContent = number
        el.dataset.page = number
        el.part.add('page')
        el.disabled = this.disabled
        el.setAttribute('aria-label', msg(this, '第 {} 页', number))
        if (number === page) el.setAttribute('aria-current', 'page')
        else el.removeAttribute('aria-current')
      }
    })
    this.#field.hidden = !count
    this.#field.disabled = this.disabled
    this.#field.max = String(count || 1)
    this.#field.value = String(page)
    this.#count.textContent =
      count === null
        ? msg(this, '第 {} 页', page)
        : count === 0
          ? msg(this, '暂无记录')
          : msg(this, '/ {} 页', count)
    this.#range.textContent =
      count === null
        ? msg(this, '第 {} 页', page)
        : count === 0
          ? msg(this, '共 0 条')
          : msg(this, '第 {}–', this.from) + this.to + msg(this, ' 条，共 {} 条', this.total)
    this.#range.hidden = count === null
    this.#fit()
    if (!this.disabled && active) {
      const wasPage = active.hasAttribute('data-page')
      if (wasPage || active.disabled || !active.isConnected || active.hidden) {
        const current = !this.#pages.hidden ? this.#current() : !this.#field.hidden ? this.#field : null
        ;(current ?? (!this.#prev.disabled ? this.#prev : this.#next)).focus({ preventScroll: true })
      }
    }
  }
}
flags(GrowPagination, 'disabled', 'compact')
define('grow-pagination', GrowPagination)

export class GrowTree extends HTMLElement {
  static observedAttributes = ['label', 'aria-label', 'value', 'items']
  #tree
  #data = []
  #nodes = new Map()
  #active
  #prefix = ''
  #lastKey = 0

  constructor() {
    super()
    const root = mount(
      this,
      '<ul part="tree" role="tree"></ul>',
      block +
        `
      :host{width:100%}
      ul{list-style:none;margin:0;padding:0}
      li{outline:none}
      [part=row]{display:flex;align-items:center;min-height:44px;cursor:pointer;
        padding-inline:min(calc(var(--depth)*18px),35%) 12px;border-radius:var(--grow-radius-small);
        transition:background-color var(--grow-time-press);touch-action:manipulation}
      [part=row]>span{padding-block:8px;min-width:0;overflow-wrap:anywhere}
      i{width:44px;height:44px;flex:none;display:grid;place-items:center;color:var(--grow-muted)}
      i svg{transition:transform var(--grow-time-move) var(--grow-ease)}
      :host(:dir(rtl)) [aria-expanded=false]>[part=row] i svg{transform:rotate(180deg)}
      [aria-expanded=true]>[part=row] i svg{transform:rotate(90deg)}
      li:not([aria-expanded]) i:before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
      @media(hover:hover){li:not([aria-disabled])>[part=row]:hover{background:var(--grow-soft)}}
      [aria-selected=true]>[part=row]{background:color-mix(in srgb,var(--grow-accent) 18%,var(--grow-surface));
        box-shadow:inset 0 0 0 1px var(--grow-active);font-weight:550}
      [part=row]>[part=check]{flex:none;color:var(--grow-focus);margin-inline-start:auto}
      li:focus-visible>[part=row]{outline:2px solid var(--grow-focus);outline-offset:-3px}
      [aria-disabled]>[part=row]{opacity:.5;cursor:not-allowed}
      @media(forced-colors:active){[aria-selected=true]>[part=row]{border:1px solid Highlight}}
    `
    )
    this.#tree = root.querySelector('ul')
    this.#tree.onclick = (e) => {
      const row = e.target.closest('[part=row]')
      if (!row) return
      const node = this.#nodes.get(row.parentElement.dataset.key)
      if (!node || node.disabled) return
      this.#focus(node)
      if (node.group && e.target.localName === 'i') this.#toggle(node)
      else this.#choose(node)
    }
    this.#tree.onkeydown = (e) => this.#key(e)
    this.#tree.addEventListener('focusout', (e) => {
      if (!this.#tree.contains(e.relatedTarget)) this.#roving()
    })
  }
  connectedCallback() {
    bindLanguage(this, () => this.#name())
    this.#name()
  }
  attributeChangedCallback(name, old, v) {
    if (name === 'items') {
      let items = []
      try {
        items = JSON.parse(v ?? '[]')
      } catch {}
      this.items = items
    } else if (name === 'value') this.#select()
    else this.#name()
  }
  #name() {
    this.#tree.setAttribute('aria-label', label(this, '目录'))
  }
  get items() {
    return this.#data
  }
  set items(data) {
    const focused = !!this.shadowRoot.activeElement
    this.#nodes.clear()
    this.#data = Array.isArray(data) ? data : []
    this.#tree.replaceChildren()
    this.#build(this.#tree, this.#data, null, 0)
    this.#select()
    if (focused) this.focus()
  }
  get value() {
    return this.#active?.key ?? ''
  }
  set value(v) {
    if (v == null || v === '') this.removeAttribute('value')
    else this.setAttribute('value', v)
  }
  get expandedValues() {
    return Array.from(this.#nodes.values())
      .filter((n) => n.group && !n.group.hidden)
      .map((n) => n.key)
  }

  #build(list, items, parent, depth) {
    for (const item of items) {
      const key = String(item?.value ?? '')
      if (!key || this.#nodes.has(key)) continue
      const el = document.createElement('li')
      const row = document.createElement('div')
      const mark = document.createElement('i')
      const caption = document.createElement('span')
      const text = String(item.label ?? key)
      const disabled = !!item.disabled
      el.tabIndex = -1
      el.dataset.key = key
      el.setAttribute('role', 'treeitem')
      el.setAttribute('aria-selected', 'false')
      if (disabled) el.setAttribute('aria-disabled', 'true')
      row.part.add('row')
      row.style.setProperty('--depth', depth)
      mark.setAttribute('aria-hidden', 'true')
      caption.textContent = text
      row.append(mark, caption)
      el.append(row)
      list.append(el)
      const node = { el, row, key, text, disabled, parent }
      this.#nodes.set(key, node)
      if (Array.isArray(item.children) && item.children.length) {
        const group = document.createElement('ul')
        group.setAttribute('role', 'group')
        this.#build(group, item.children, node, depth + 1)
        if (group.childElementCount) {
          mark.innerHTML = svg(chevron, 17)
          node.group = group
          el.append(group)
          this.#setOpen(node, !disabled && !!item.expanded)
        }
      }
    }
  }
  #select() {
    const next = this.#nodes.get(this.getAttribute('value'))
    if (this.#active) {
      this.#active.el.setAttribute('aria-selected', 'false')
      checkmark(this.#active.row, false)
    }
    this.#active = null
    if (next && !next.disabled) {
      for (let p = next.parent; p; p = p.parent)
        if (p.disabled) {
          this.#roving()
          return
        }
      for (let p = next.parent; p; p = p.parent) this.#setOpen(p, true)
      this.#active = next
      next.el.setAttribute('aria-selected', 'true')
      checkmark(next.row, true)
    }
    this.#roving()
  }
  #choose(node) {
    if (this.#active === node) return
    const previousValue = this.value
    this.value = node.key
    emit(this, 'change', { value: this.value, previousValue })
  }
  #visible() {
    return Array.from(this.#nodes.values()).filter((n) => !n.disabled && !n.el.closest('[hidden]'))
  }
  #roving(node) {
    let chosen = node ?? this.#active
    while (chosen?.el.closest('[hidden]')) chosen = chosen.parent
    if (!chosen) chosen = this.#visible()[0]
    const last = this.#tree.querySelector('[tabindex="0"]')
    if (last) last.tabIndex = -1
    if (chosen) chosen.el.tabIndex = 0
    return chosen
  }
  #focus(node, options) {
    if (!node) return
    this.#roving(node)
    node.el.focus({ preventScroll: true })
    if (!options?.preventScroll) node.row.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  focus(options) {
    this.#focus(this.#roving(), options)
  }
  #setOpen(node, open) {
    node.group.hidden = !open
    node.el.setAttribute('aria-expanded', String(open))
  }
  #toggle(node) {
    if (this.toggle(node.key)) emit(this, 'toggle', { value: node.key, expanded: !node.group.hidden })
  }
  toggle(value, expand) {
    const node = this.#nodes.get(String(value))
    if (!node?.group || node.disabled) return false
    const open = expand ?? node.group.hidden
    if (open === !node.group.hidden) return false
    if (!open && node.group.contains(this.shadowRoot.activeElement)) this.#focus(node)
    this.#setOpen(node, open)
    const focused = this.shadowRoot.activeElement
    this.#roving(this.#nodes.get(focused?.dataset.key))
    return true
  }
  #key(e) {
    if (e.metaKey || e.altKey || e.ctrlKey || e.isComposing || e.defaultPrevented) return
    const node = this.#nodes.get(e.target.dataset.key)
    if (!node || node.disabled) return
    const items = this.#visible()
    const i = items.indexOf(node)
    const rtl = getComputedStyle(this).direction === 'rtl'
    const key = e.key
    let next
    if (key === 'Home') next = items[0]
    else if (key === 'End') next = items.at(-1)
    else if (key === 'ArrowUp') next = items[i - 1]
    else if (key === 'ArrowDown') next = items[i + 1]
    else if (key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      if (node.group?.hidden) this.#toggle(node)
      else if (items[i + 1]?.parent === node) next = items[i + 1]
    } else if (key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      if (node.group && !node.group.hidden) this.#toggle(node)
      else next = node.parent
    } else if (key === 'Enter' || key === ' ') {
      if (!e.repeat) this.#choose(node)
    } else if (key.length === 1) {
      const now = performance.now()
      this.#prefix = (now - this.#lastKey < 650 ? this.#prefix : '') + key.toLocaleLowerCase()
      this.#lastKey = now
      const candidates = items.slice(i + 1).concat(items.slice(0, i + 1))
      const match = () => candidates.find((n) => n.text.toLocaleLowerCase().startsWith(this.#prefix))
      next = match()
      if (!next) {
        this.#prefix = key.toLocaleLowerCase()
        next = match()
      }
    } else return
    e.preventDefault()
    this.#focus(next)
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
}
define('grow-tree', GrowTree)
