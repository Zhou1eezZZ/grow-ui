import { define, emit, mount, bindLanguage, message as msg, focusByInput, upgradeProps } from './core.js'
import { svg, setIcon } from '../icons/internal.js'
import { chevron, close, menu } from '../icons/paths/core.js'
import './icon.js'
import './overlays.js'

const styles = `
  :host{display:block;width:100%;height:var(--grow-sidebar-height,420px);min-inline-size:0;
    color:var(--grow-fg);font-size:14px;line-height:1.5;text-align:start}
  [part=frame]{--gutter:0px;--rail:68px;--start:var(--nav);--end:0px;--left:var(--start);
    --bar:60px;--toggle:calc(var(--left) - 56px);--time:var(--grow-sidebar-time,420ms);
    --ease:cubic-bezier(.32,.72,0,1);position:relative;isolation:isolate;
    display:grid;grid-template-columns:var(--start) minmax(0,1fr) var(--end);
    height:100%;min-width:0;overflow:clip;background:var(--grow-surface);border-radius:inherit}
  [part=frame][data-split]{--end:var(--side)}
  [part=frame][data-folded]{--start:var(--rail)}
  [part=frame][data-moving]{transition:grid-template-columns var(--time) var(--ease)}
  [data-moving] :is([part=panel],[part=toggle],[part=detail],[part=title]){
    transition-property:inset-inline-start,inline-size,block-size,opacity,transform,padding-inline-start,visibility;
    transition-duration:var(--time);transition-timing-function:var(--ease)}
  [part=panel],[part=detail]{position:absolute;inset-block:var(--gutter);background:var(--grow-surface);
    display:flex;flex-direction:column;min-width:0;overflow:hidden}
  [part=panel]{inset-inline-start:var(--gutter);inline-size:var(--left);border-inline-end:1px solid var(--grow-line)}
  [part=detail]{z-index:2;inset-inline-end:var(--gutter);inline-size:min(var(--side),100%);
    border-inline-start:1px solid var(--grow-line);opacity:0;visibility:hidden;transform:translateX(var(--from-end,100%))}
  :host(:dir(rtl)) [part=detail]{--from-end:-100%}
  [data-split] [part=detail]{visibility:visible;opacity:1;transform:translateX(0)}
  [part=main]{position:relative;min-width:0;min-height:0;grid-column:2;grid-row:1;
    display:flex;flex-direction:column;background:var(--grow-surface)}
  [part=title],[part=detail-header],[part=brand]{display:flex;align-items:center;flex:none;block-size:var(--bar);
    padding-inline:16px 12px;font-weight:650;gap:10px;overflow:hidden;white-space:nowrap}
  [part=brand]{padding-inline:24px 58px}
  [part=title] b,[part=detail-header] b,[part=brand] b{min-width:0;overflow:hidden;text-overflow:ellipsis;flex:1;font-weight:650}
  [part=content],[part=detail-body],nav{min-inline-size:0;min-block-size:0;overflow:auto;
    scrollbar-width:thin;flex:1;outline-offset:-3px}
  [part=content],[part=detail-body]{padding:0 16px 16px;overflow-wrap:anywhere}
  button{background:none;border:0;cursor:pointer;touch-action:manipulation;
    padding:0;border-radius:var(--grow-radius-control);font-weight:550;min-block-size:44px;
    display:flex;align-items:center;justify-content:center}
  button:focus-visible{outline-offset:-3px}
  @media(forced-colors:none){
    [data-pointer] button:focus,[data-pointer]~grow-dialog::part(close):focus{outline:none}
  }
  button:disabled{cursor:not-allowed;opacity:.48}
  [part=toggle],[part=close]{inline-size:44px;block-size:44px;flex:none;color:var(--grow-muted)}
  [part=toggle]{position:absolute;inset-inline-start:var(--toggle);inset-block-start:calc(var(--gutter) + 8px);z-index:3}
  [part=toggle] svg{transition:transform var(--grow-time-move) var(--grow-ease)}
  [data-direction=back] svg{transform:rotate(180deg)}
  :host(:dir(rtl)) [data-direction=back] svg{transform:none}
  :host(:dir(rtl)) [data-direction=forward] svg{transform:rotate(180deg)}
  nav{padding:4px 12px 12px;overflow-x:hidden}
  [part=item]{display:flex;justify-content:flex-start;inline-size:100%;gap:2px;
    overflow:hidden;white-space:nowrap;flex:none;text-align:start;color:var(--grow-fg)}
  [part=glyph]{display:grid;place-items:center;inline-size:44px;block-size:44px;flex:none;font-weight:650}
  [part=item] span:last-child{overflow:hidden;text-overflow:ellipsis;padding-inline-end:10px}
  [part=item]+[part=item]{margin-block-start:3px}
  [part=group]{font-size:12px;line-height:30px;color:var(--grow-muted);margin:9px 12px 3px;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  [part=group]:first-child{margin-block-start:0}
  @media(hover:hover){button:enabled:hover,[part=item]:enabled:hover{background:var(--grow-soft)}}
  [part=item][aria-current=page],[part=item][aria-current=page]:hover{background:color-mix(in srgb,var(--grow-accent) 12%,var(--grow-surface));
    color:var(--grow-focus);font-weight:650}
  [part=hint]{position:absolute;z-index:4;inset-inline-start:calc(var(--rail) + 4px);max-inline-size:calc(100% - var(--rail) - 12px);
    pointer-events:none;transform:translateY(-50%);background:var(--grow-fg);color:var(--grow-surface);
    padding:6px 10px;border-radius:var(--grow-radius-small);font-weight:550;font-size:13px;overflow-wrap:anywhere}
  [data-moving] [part=panel] :is([part=group],[part=brand],[part=item] span:last-child){
    transition:opacity calc(.45 * var(--time)) ease-out calc(.45 * var(--time))}
  [data-folded]:not([data-variant=floating]) [part=panel] :is([part=group],[part=item] span:last-child),
  [data-folded]:not([data-variant=floating]) [part=brand]{opacity:0;transition-delay:0s}
  [data-variant=divided] [part=panel] nav{padding-inline-end:0}
  [data-variant=divided] [part=panel] [part=item]{inline-size:calc(100% - 11px);min-inline-size:44px}
  [data-variant=divided] [part=panel] [part=item] span:last-child{flex:none;max-inline-size:calc(var(--nav) - 82px)}
  [part=frame][data-variant=floating]{--start:0px;--end:0px;--left:var(--nav);--gutter:12px;--toggle:calc(var(--left) - 44px)}
  [data-variant=floating]:not([data-narrow]) [part=title]{display:none}
  [data-variant=floating]:not([data-narrow]) [part=content]{padding:0}
  [data-variant=floating] :is([part=panel],[part=detail]){z-index:2;border:0;border-radius:var(--grow-radius-panel);
    box-shadow:0 5px 22px #08092121,0 1px 3px #0809210d}
  [data-variant=floating] [part=panel]{inset-block-end:auto;block-size:calc(100% - 24px)}
  [data-variant=floating][data-folded] [part=panel]{block-size:var(--bar)}
  [data-variant=floating] [part=panel] nav{transition:opacity var(--grow-time-move) var(--grow-ease)}
  [data-variant=floating][data-folded] [part=panel] nav{opacity:0}
  [part=frame][data-variant=inset]{--gutter:8px;background:var(--grow-soft);--left:var(--nav);
    --toggle:calc(var(--nav) - 48px)}
  [data-variant=inset] [part=panel]{border:0;background:none}
  [data-variant=inset] [part=main]{margin:8px;border-radius:var(--grow-radius-panel);overflow:hidden}
  [data-variant=inset] [part=detail]{border:0;inline-size:calc(var(--side) - 8px);border-radius:var(--grow-radius-panel)}
  [part=frame][data-variant=inset][data-folded]{--start:0px;--toggle:16px}
  [data-variant=inset][data-folded] [part=panel]{opacity:0}
  [data-variant=inset][data-folded] [part=title]{padding-inline-start:58px}
  [part=frame][data-narrow]{--start:0px;--end:0px;--toggle:8px;--gutter:0px}
  [data-narrow] [part=panel]{display:none}
  [data-narrow] [part=title]{padding-inline-start:58px}
  [data-narrow][data-variant=inset] [part=main]{margin:0}
  [data-narrow][data-variant=inset] [part=toggle]{inset-block-start:8px;inset-inline-start:8px}
  grow-dialog::part(panel){inline-size:min(84vw,360px);max-inline-size:100%;max-block-size:100%;height:100dvh;
    margin-block:0;border:0;border-radius:0;background:var(--grow-surface);
    padding:max(20px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
  #drawer::part(panel){margin-inline:0 auto}
  #drawer[data-full]::part(panel){inline-size:100%}
  #drawer nav{overflow:visible;padding:0}
  #details::part(panel){margin-inline:auto 0;inline-size:min(100vw,420px)}
  @media(prefers-reduced-motion:no-preference){
    #drawer{--slide:-100%}#details{--slide:100%}
    :host(:dir(rtl)) #drawer{--slide:100%}:host(:dir(rtl)) #details{--slide:-100%}
    grow-dialog::part(panel){transition-property:opacity,transform,display,overlay;transition-behavior:allow-discrete}
    grow-dialog[open]::part(panel){transform:translateX(0);transition-duration:var(--grow-time-move)}
    grow-dialog:not([open])::part(panel){transform:translateX(var(--slide))}
    #drawer[data-full]:not([open])::part(panel){transform:scale(.96)}
    @starting-style{
      grow-dialog[open]::part(panel){transform:translateX(var(--slide))}
      #drawer[data-full][open]::part(panel){transform:scale(.96)}
    }
  }
  @media(forced-colors:active){button:disabled{color:GrayText}[aria-current=page]{box-shadow:inset 0 0 0 2px Highlight}}
`

const widthOf = (el, key, fallback, min, max) => {
  const raw = el.getAttribute(key)
  const n = raw?.trim() ? Number(raw) : NaN
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback
}
function readItems(value) {
  let items
  try {
    items = JSON.parse(value)
  } catch {
    return []
  }
  if (!Array.isArray(items)) return []
  const seen = new Set(),
    out = []
  for (const item of items) {
    if (
      typeof item?.value !== 'string' ||
      !item.value.trim() ||
      seen.has(item.value) ||
      typeof item.label !== 'string' ||
      !item.label.trim()
    )
      continue
    seen.add(item.value)
    out.push({
      value: item.value,
      label: item.label,
      icon: typeof item.icon === 'string' ? item.icon : '',
      group: typeof item.group === 'string' ? item.group : '',
      disabled: item.disabled === true
    })
  }
  return out
}
function activeElement(doc) {
  let el = doc.activeElement
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement
  return el
}

export class GrowSidebar extends HTMLElement {
  static observedAttributes = [
    'items',
    'label',
    'value',
    'variant',
    'collapsed',
    'detail-open',
    'detail-label',
    'breakpoint',
    'min-main',
    'menu'
  ]
  #data = []
  #frame
  #toggle
  #nav
  #panel
  #details
  #detailSlot
  #drawer
  #hint
  #focusedItem
  #watch
  #focus
  #buttons = []
  #size = 0
  #constrained = false
  #animate = 0
  #keyboard = () => this.#frame.removeAttribute('data-pointer')
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="frame">
      <button part="toggle" type="button">${svg(chevron, 18)}</button>
      <div part="panel">
        <div part="brand"><b></b></div>
        <nav id="links" part="nav"></nav>
      </div>
      <div part="main">
        <div part="title"><b></b><slot name="toolbar"></slot></div>
        <div part="content" tabindex="0"><slot></slot></div>
      </div>
      <aside part="detail" inert>
        <div part="detail-header"><b></b><button part="close" type="button">${svg(close, 17)}</button></div>
        <div part="detail-body"><slot name="detail"></slot></div>
      </aside>
      <div part="hint" aria-hidden="true" hidden></div>
    </div>`,
      styles
    )
    const part = (key) => root.querySelector('[part="' + key + '"]')
    this.#frame = part('frame')
    this.#toggle = part('toggle')
    this.#panel = part('panel')
    this.#nav = part('nav')
    this.#hint = part('hint')
    this.#detailSlot = root.querySelector('slot[name=detail]')
    // Template descendants can still be unupgraded when the parent connects
    // in a hidden frame. Construct these dependencies in the owning document.
    const dialog = (id) => {
      const element = this.ownerDocument.createElement('grow-dialog')
      element.id = id
      root.append(element)
      return element
    }
    this.#drawer = dialog('drawer')
    this.#details = dialog('details')
    this.#watch = new ResizeObserver((entries) => this.#layout(entries.at(-1).contentRect.width))
    for (const el of [this.#toggle, part('close')]) focusByInput(el)
    // WebKit can match :focus-visible on the dialog's autofocus target after
    // a tap, and again when it returns focus. Leave actual focus intact.
    this.addEventListener(
      'pointerdown',
      () => {
        this.#frame.setAttribute('data-pointer', '')
        this.ownerDocument.addEventListener('keydown', this.#keyboard, { capture: true, once: true })
      },
      true
    )
    this.#toggle.onclick = () => {
      if (this.#constrained) {
        this.#toggle.focus({ preventScroll: true })
        this.openMenu()
        return
      }
      this.collapsed = !this.collapsed
      emit(this, 'collapse', { collapsed: this.collapsed })
    }
    part('close').onclick = () => this.#dismiss()
    part('detail').onkeydown = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault()
        e.stopPropagation()
        this.#dismiss()
      }
    }
    this.#drawer.addEventListener('close', (e) => {
      if (e.target !== this.#drawer) return
      e.stopPropagation()
      this.#panel.append(this.#nav)
      this.#toggle.setAttribute('aria-expanded', String(!this.folded))
    })
    this.#details.addEventListener('close', (e) => {
      if (e.target !== this.#details) return
      e.stopPropagation()
      if (this.detailOverlay && this.isConnected) this.#dismiss()
    })
    for (const layer of [this.#drawer, this.#details])
      layer.addEventListener('cancel', (e) => {
        if (e.target === layer) e.stopPropagation()
      })
    this.#detailSlot.addEventListener('slotchange', () => this.#layout())
    this.#nav.addEventListener('click', (e) => {
      const target = e.target.closest('button')
      if (!target || target.disabled || e.defaultPrevented) return
      const previousValue = this.value
      this.closeMenu()
      if (target.value === previousValue) return
      this.value = target.value
      emit(this, 'change', { value: target.value, previousValue })
    })
    const hide = () => (this.#hint.hidden = true)
    this.#nav.addEventListener('scroll', () => {
      // Focusing an off-screen row can scroll nav after focusin.
      this.#showHint(this.#focusedItem)
    })
    this.#nav.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.#hint.hidden) {
        e.preventDefault()
        e.stopPropagation()
        this.#focusedItem = null
        hide()
      }
    })
    this.#nav.addEventListener('pointerleave', () => {
      if (this.#frame.hasAttribute('data-pointer')) this.#focusedItem = null
      this.#showHint(this.#focusedItem)
    })
    this.#nav.addEventListener('focusout', () => {
      this.#focusedItem = null
      hide()
    })
    this.#nav.addEventListener('focusin', (e) => {
      this.#focusedItem = e.target.closest('button')
      this.#showHint(this.#focusedItem)
    })
    this.#nav.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'mouse') this.#showHint(e.target.closest('button'))
    })
  }

  get items() {
    return this.#data.map((item) => ({ ...item }))
  }
  set items(items) {
    this.setAttribute('items', JSON.stringify(Array.isArray(items) ? items : []))
  }
  get label() {
    return this.getAttribute('label') || msg(this, '页面导航')
  }
  set label(v) {
    this.setAttribute('label', v ?? '')
  }
  get detailLabel() {
    return this.getAttribute('detail-label') || msg(this, '详情')
  }
  set detailLabel(v) {
    this.setAttribute('detail-label', v ?? '')
  }
  get value() {
    const selected = this.getAttribute('value')
    return (
      (this.#data.find((i) => !i.disabled && i.value === selected) || this.#data.find((i) => !i.disabled))
        ?.value || ''
    )
  }
  set value(v) {
    this.setAttribute('value', v ?? '')
  }
  get variant() {
    const v = this.getAttribute('variant')
    return ['floating', 'inset'].includes(v) ? v : 'divided'
  }
  set variant(v) {
    this.setAttribute('variant', v)
  }
  get menu() {
    return this.getAttribute('menu') === 'full' ? 'full' : 'drawer'
  }
  set menu(v) {
    this.setAttribute('menu', v)
  }
  get collapsed() {
    return this.hasAttribute('collapsed')
  }
  set collapsed(v) {
    this.toggleAttribute('collapsed', !!v)
  }
  get detailOpen() {
    return this.hasAttribute('detail-open')
  }
  set detailOpen(v) {
    this.toggleAttribute('detail-open', !!v)
  }
  get breakpoint() {
    return widthOf(this, 'breakpoint', 768, 320, 2048)
  }
  set breakpoint(v) {
    this.setAttribute('breakpoint', String(v))
  }
  get minMain() {
    return widthOf(this, 'min-main', 560, 200, 1800)
  }
  set minMain(v) {
    this.setAttribute('min-main', String(v))
  }
  get folded() {
    return this.#frame.hasAttribute('data-folded')
  }
  get narrow() {
    return this.#frame.hasAttribute('data-narrow')
  }
  get detailOverlay() {
    return this.#frame.hasAttribute('data-overlay')
  }
  get menuOpen() {
    return this.#drawer.open
  }

  connectedCallback() {
    upgradeProps(this, [
      'items',
      'label',
      'value',
      'variant',
      'menu',
      'collapsed',
      'detailLabel',
      'detailOpen',
      'breakpoint',
      'minMain'
    ])
    bindLanguage(this, () => this.#layout())
    this.#renderItems()
    this.#layout(this.#frame.clientWidth)
    this.#watch.observe(this.#frame)
    this.#animate = requestAnimationFrame(() => {
      this.#animate = requestAnimationFrame(() => this.#frame.setAttribute('data-moving', ''))
    })
  }
  disconnectedCallback() {
    bindLanguage(this)
    cancelAnimationFrame(this.#animate)
    this.#frame.removeAttribute('data-moving')
    this.ownerDocument.removeEventListener('keydown', this.#keyboard, true)
    this.#keyboard()
    this.#watch.disconnect()
    this.#size = 0
    this.closeMenu()
    // Removing an open dialog can skip its normal close event.
    if (this.#nav.parentNode !== this.#panel) this.#panel.append(this.#nav)
    this.#details.close()
    this.#focus = null
    this.#focusedItem = null
  }
  attributeChangedCallback(key, old, value) {
    if (old === value) return
    if (key === 'items') this.#data = readItems(value)
    if (!this.isConnected) return
    if (key === 'detail-open' && this.detailOpen) this.#focus = activeElement(this.ownerDocument)
    if (key === 'items') this.#renderItems()
    this.#layout()
  }

  openMenu() {
    if (!this.isConnected || !this.#size || !this.#constrained || this.menuOpen || this.detailOverlay) return
    this.#hint.hidden = true
    this.#drawer.append(this.#nav)
    this.#drawer.showModal()
    this.#toggle.setAttribute('aria-expanded', 'true')
  }
  closeMenu() {
    this.#drawer.close()
  }
  #dismiss() {
    if (!this.detailOpen) return
    this.detailOpen = false
    if (this.#focus?.isConnected) this.#focus.focus({ preventScroll: true })
    this.#focus = null
    emit(this, 'detail-close', null)
  }
  #renderItems() {
    const focused = this.#nav.querySelector('button:focus')?.value
    const rows = document.createDocumentFragment()
    let group
    this.#buttons = this.#data.map((item) => {
      if (item.group && group !== item.group) {
        const h = document.createElement('div')
        h.setAttribute('part', 'group')
        h.textContent = item.group
        rows.append(h)
      }
      group = item.group
      const button = document.createElement('button')
      button.type = 'button'
      button.value = item.value
      button.disabled = item.disabled
      button.setAttribute('part', 'item')
      button.setAttribute('aria-label', item.label)
      focusByInput(button)
      const mark = document.createElement('span'),
        text = document.createElement('span')
      mark.setAttribute('part', 'glyph')
      mark.setAttribute('aria-hidden', 'true')
      if (item.icon) {
        const icon = document.createElement('grow-icon')
        icon.setAttribute('size', '18')
        icon.setAttribute('name', item.icon)
        mark.append(icon)
      } else mark.textContent = Array.from(item.label.trim())[0]
      text.textContent = item.label
      button.append(mark, text)
      rows.append(button)
      return button
    })
    this.#nav.replaceChildren(rows)
    if (focused) {
      const next =
        this.#buttons.find((b) => b.value === focused && !b.disabled) ??
        this.#buttons.find((b) => !b.disabled)
      if (next) next.focus({ preventScroll: true })
      else if (this.menuOpen) this.closeMenu()
      else this.#toggle.focus({ preventScroll: true })
    }
  }
  #showHint(button) {
    if (!button || !this.folded || this.narrow || this.menuOpen || this.variant !== 'divided') {
      this.#hint.hidden = true
      return
    }
    const rect = button.getBoundingClientRect(),
      box = this.#frame.getBoundingClientRect()
    const view = this.#nav.getBoundingClientRect()
    if (rect.bottom <= view.top || rect.top >= view.bottom) {
      this.#hint.hidden = true
      return
    }
    this.#hint.textContent = button.getAttribute('aria-label')
    this.#hint.hidden = false
    const half = this.#hint.offsetHeight / 2 + 5
    this.#hint.style.top =
      Math.max(half, Math.min(box.height - half, rect.top + rect.height / 2 - box.top)) + 'px'
  }

  #layout(width = this.#size) {
    if (!this.isConnected) return
    this.#size = width
    if (!width) {
      this.#frame.removeAttribute('data-overlay')
      this.closeMenu()
      this.#details.close()
      return
    }
    const frame = this.#frame,
      kind = this.variant
    const narrow = width < this.breakpoint
    const requested = this.detailOpen && this.#detailSlot.assignedElements().length > 0
    // The narrow state is derived. Only an explicit action writes collapsed.
    // A floating panel never resizes the canvas, but still needs free space.
    const side = 304,
      nav = 240,
      rail = 68
    const space = kind === 'floating' ? 36 : kind === 'inset' ? 16 : 0
    const room = width - (requested ? side : 0) - space
    this.#constrained = narrow || room < this.minMain + nav
    const folded = this.#constrained || this.collapsed
    const overlay =
      requested &&
      (narrow ||
        room <
          (kind === 'floating'
            ? Math.max(nav, this.minMain)
            : this.minMain + (kind === 'divided' ? rail : 0)))
    const navHidden = narrow || (folded && kind !== 'divided')
    const focusInNav = this.#nav.matches(':focus-within')
    if (this.menuOpen && (!this.#constrained || overlay)) this.closeMenu()
    frame.dataset.variant = kind
    frame.style.setProperty('--nav', nav + 'px')
    frame.style.setProperty('--side', side + 'px')
    frame.toggleAttribute('data-narrow', narrow)
    frame.toggleAttribute('data-folded', folded)
    frame.toggleAttribute('data-split', requested && !overlay)
    frame.toggleAttribute('data-overlay', overlay)
    this.#hint.hidden = true
    this.#panel.inert = navHidden
    if (this.#focusedItem && this.#nav.contains(this.#focusedItem)) this.#showHint(this.#focusedItem)
    if (focusInNav && navHidden && !this.menuOpen) this.#toggle.focus({ preventScroll: true })
    const chosen = this.value
    for (const b of this.#buttons) {
      if (b.value === chosen) b.setAttribute('aria-current', 'page')
      else b.removeAttribute('aria-current')
    }
    const find = (sel) => frame.querySelector(sel)
    const title = this.label,
      details = this.detailLabel
    find('[part=brand] b').textContent = title
    find('[part=title] b').textContent = this.#data.find((i) => i.value === chosen)?.label || title
    this.#nav.setAttribute('aria-label', title)
    this.#drawer.heading = title
    this.#drawer.toggleAttribute('data-full', this.menu === 'full')
    const action = msg(this, this.#constrained ? '打开导航' : folded ? '展开侧栏' : '收起侧栏')
    this.#toggle.setAttribute('aria-label', this.getAttribute('label') ? action + ' · ' + title : action)
    this.#toggle.title = action
    this.#toggle.setAttribute('aria-expanded', String(!folded || this.menuOpen))
    this.#toggle.setAttribute('aria-controls', this.#constrained ? 'drawer' : 'links')
    if (this.#constrained) this.#toggle.setAttribute('aria-haspopup', 'dialog')
    else this.#toggle.removeAttribute('aria-haspopup')
    this.#toggle.dataset.direction = this.#constrained ? 'menu' : folded ? 'forward' : 'back'
    setIcon(this.#toggle.querySelector('svg'), this.#constrained ? menu : chevron)
    const panel = find('[part=detail]')
    panel.inert = !requested || overlay
    panel.setAttribute('aria-label', details)
    find('[part=detail-header] b').textContent = details
    find('[part=close]').setAttribute('aria-label', msg(this, '关闭详情'))
    this.#details.heading = details
    const target = overlay ? this.#details : find('[part=detail-body]')
    if (this.#detailSlot.parentElement !== target) target.append(this.#detailSlot)
    if (overlay && !this.#details.open) this.#details.showModal()
    else if (!overlay && this.#details.open) this.#details.close()
  }
}
define('grow-sidebar', GrowSidebar)
