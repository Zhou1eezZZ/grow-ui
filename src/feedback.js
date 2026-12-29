import { define, emit, mount } from './core.js'
import { insetAction } from './field-frame.js'

const base = `
  :host{display:block;color:var(--grow-fg);font-size:var(--grow-type-label);line-height:1.55;min-width:0;max-width:100%;overflow-wrap:anywhere}
  :host{--tone:var(--grow-focus)}
  :host([tone=error]){--tone:var(--grow-danger)}
  :host([tone=info]){--tone:var(--grow-info)}
  :host([tone=success]){--tone:var(--grow-success)}
  :host([tone=warning]){--tone:var(--grow-warning)}
  svg{display:block;flex:none;color:var(--tone);width:1.45em;height:1.45em}
  button{min-width:44px;min-height:44px;padding:0;display:grid;place-items:center;cursor:pointer;
    border:none;background:none;border-radius:var(--grow-radius-small);color:var(--grow-muted);
    touch-action:manipulation;transition:background var(--grow-time-color),color var(--grow-time-color)}
  button:focus-visible{outline-offset:-2px}
  button:active{background-color:var(--grow-line);color:var(--grow-fg)}
  @media(hover:hover){button:hover{background-color:var(--grow-soft);color:var(--grow-fg)}}
  .sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
  :host([data-grow-idle]) *,:host([data-grow-idle]) *:after{animation-play-state:paused!important}
  @media(forced-colors:active){button{border:1px solid ButtonText}}
`
const paths = {
  success: 'M5 12.5 10 17 19 7',
  error: 'M7 7 17 17M7 17 17 7',
  warning: 'M12 6v7m0 4v.1',
  info: 'M12 11v6m0-10v.1'
}
const icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`
const statusIcon = icon + '<circle cx="12" cy="12" r="10.25"></circle><path></path></svg>'
const emptyIcon =
  icon +
  `<path d="m3 12 3-6h12l3 6v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 12h5l2 3h4l2-3h5"/><path d="M9 9h6" opacity=".5"/></svg>`
const box = `
  border:1px solid var(--grow-line);border-radius:var(--grow-radius-control);
  background:color-mix(in srgb,var(--tone) 5%,var(--grow-surface));
`
function numeric(el, name, fallback, min, max) {
  const raw = el.getAttribute(name)
  const n = Number(raw)
  return raw?.trim() && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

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

class Message extends HTMLElement {
  static observedAttributes = ['tone', 'heading']
  get heading() {
    return this.getAttribute('heading') || ''
  }
  set heading(v) {
    this.setAttribute('heading', v)
  }
  get tone() {
    const name = this.getAttribute('tone')
    return Object.hasOwn(paths, name) ? name : this.localName === 'grow-result' ? 'success' : 'info'
  }
  set tone(v) {
    this.setAttribute('tone', v)
  }
  connectedCallback() {
    this.sync()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.sync()
  }
  sync() {
    const root = this.shadowRoot
    const heading = root.querySelector('[part=heading]')
    const fallback =
      this.localName === 'grow-empty'
        ? '暂无内容'
        : this.localName === 'grow-result'
          ? { success: '操作成功', error: '操作失败', info: '提示', warning: '请注意' }[this.tone]
          : ''
    const text = this.heading || fallback
    if (heading.textContent !== text) heading.textContent = text
    heading.hidden = !text
    root.querySelector('[part=icon] path')?.setAttribute('d', paths[this.tone])
  }
}

export class GrowAlert extends Message {
  static observedAttributes = [...Message.observedAttributes, 'closable', 'urgent']
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="base">
      <div part="icon">${statusIcon}</div>
      <div part="body"><div part="message" role="status"><strong part="heading"></strong><slot></slot></div>
        <slot name="action"></slot></div>
      <button part="close" type="button" aria-label="关闭提示" hidden>${icon}<path d="m6 6 12 12M18 6 6 18"/></svg></button>
    </div>`,
      base +
        `
      [part=base]{${box}display:flex;align-items:flex-start;gap:10px;padding:12px 14px}
      [part=icon]{padding-top:1px}
      [part=body]{flex:1;min-width:0}
      [part=heading]{display:block;margin-bottom:2px}
      ::slotted([slot=action]){margin-block-start:8px;max-width:100%}
      [part=close]{margin-block:-11px;margin-inline:-5px -11px;${insetAction}}
      [part=close] svg{color:inherit;width:18px;height:18px}
      :host([tone=error]) [part=base]{border-color:color-mix(in srgb,var(--grow-danger) 42%,var(--grow-line))}
      :host([tone=warning]) [part=base]{border-inline-start:3px solid var(--grow-warning)}
      @media(forced-colors:active){[part=base]{border:1px solid CanvasText}}
    `
    )
    root.querySelector('button').onclick = () => this.close()
  }
  sync() {
    super.sync()
    this.shadowRoot.querySelector('button').hidden = !this.closable
    this.shadowRoot.querySelector('[part=message]').setAttribute('role', this.urgent ? 'alert' : 'status')
  }
  show() {
    this.hidden = false
  }
  close() {
    if (
      this.hidden ||
      !this.dispatchEvent(new Event('beforeclose', { cancelable: true, bubbles: true, composed: true }))
    )
      return false
    this.hidden = true
    emit(this, 'close')
    return true
  }
}
flags(GrowAlert, 'closable', 'urgent')
define('grow-alert', GrowAlert)

class Outcome extends Message {
  constructor(empty) {
    super()
    const root = mount(
      this,
      `<div part="base">
      <div part="art"><slot name="icon">${empty ? emptyIcon : '<div part="icon">' + statusIcon + '</div>'}</slot></div>
      <div part="message"><strong part="heading"></strong><div part="description"><slot></slot></div></div>
      <slot name="action"></slot>
    </div>`,
      base +
        `
      [part=base]{display:flex;align-items:center;flex-direction:column;text-align:center;padding-block:8px}
      [part=base]>*{max-width:100%}
      [part=art]{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;
        background:color-mix(in srgb,var(--tone) 9%,var(--grow-surface));margin-bottom:12px}
      svg{width:30px;height:30px;stroke-width:1.6}
      :host(grow-empty) [part=art]{background:var(--grow-soft)}
      :host(grow-empty) svg{color:var(--grow-muted)}
      [part=heading]{font-size:var(--grow-type-body);font-weight:600}
      [part=description]{color:var(--grow-muted);margin-top:4px;max-width:40ch}
      ::slotted([slot=action]){margin-block-start:16px;max-width:100%}
      @media(prefers-reduced-motion:no-preference){
        [part=icon] path{stroke-dasharray:32;animation:draw var(--grow-time-spring) var(--grow-enter)}
        @keyframes draw{from{stroke-dashoffset:32}}
      }
    `
    )
    if (!empty) root.querySelector('[part=message]').setAttribute('role', 'status')
  }
}

export class GrowEmpty extends Outcome {
  constructor() {
    super(true)
  }
}
export class GrowResult extends Outcome {
  constructor() {
    super(false)
  }
}
define('grow-empty', GrowEmpty)
define('grow-result', GrowResult)

// One observer for the group. Watching a loading card should cost no frame
// work after it has scrolled out of view.
const viewport = new IntersectionObserver((records) => {
  for (const entry of records) entry.target.toggleAttribute('data-grow-idle', !entry.isIntersecting)
})
class Activity extends HTMLElement {
  connectedCallback() {
    this.sync()
    viewport.observe(this)
  }
  disconnectedCallback() {
    viewport.unobserve(this)
  }
  attributeChangedCallback() {
    if (this.isConnected) this.sync()
  }
  get label() {
    return this.getAttribute('label') ?? ''
  }
  set label(v) {
    this.setAttribute('label', v)
  }
}

export class GrowProgress extends Activity {
  static observedAttributes = [
    'value',
    'max',
    'label',
    'aria-label',
    'value-text',
    'show-value',
    'size',
    'ring'
  ]
  constructor() {
    super()
    mount(
      this,
      `<div role="progressbar" aria-valuemin="0" part="base">
      <span part="label"></span><span part="value"></span>
      <div part="track"><div part="fill"></div></div>
      <svg viewBox="0 0 44 44" part="ring" aria-hidden="true">
        <circle cx="22" cy="22" r="19"></circle>
        <circle part="arc" cx="22" cy="22" r="19" pathLength="100"></circle>
      </svg>
    </div>`,
      base +
        `
      :host{width:100%}
      [part=base]{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:center;min-width:0}
      [part=label]{grid-column:1}
      [part=value]{grid-column:2;font-variant-numeric:tabular-nums;color:var(--grow-muted);font-size:var(--grow-type-small)}
      [part=track]{grid-column:1/-1;height:var(--grow-progress-height,7px);border-radius:99px;overflow:hidden;background:var(--grow-line)}
      [part=label]:not([hidden])~[part=track],[part=value]:not([hidden])~[part=track]{margin-top:8px}
      [part=fill]{height:100%;background:var(--grow-active);transform-origin:left;
        transform:scaleX(var(--ratio));transition:transform var(--grow-time-move) var(--grow-ease)}
      :host(:dir(rtl)) [part=fill]{transform-origin:right}
      :host([tone=error]) [part=fill]{background:var(--grow-danger)}
      svg{display:none;width:var(--size);height:auto;max-width:100%;aspect-ratio:1;grid-area:1 / 1}
      circle{fill:none;stroke-width:3.6;stroke:var(--grow-line)}
      [part=arc]{stroke:var(--grow-active);stroke-dasharray:100;stroke-dashoffset:var(--offset);
        transform-origin:50% 50%;transform:rotate(-90deg);transition:stroke-dashoffset var(--grow-time-move) var(--grow-ease)}
      :host([tone=error]) [part=arc]{stroke:var(--grow-danger)}
      :host([ring]){display:inline-block;width:auto;vertical-align:middle}
      :host([ring]) [part=base]{grid-template-columns:minmax(0,1fr);justify-items:center}
      :host([ring]) [part=label]{grid-row:2;margin-top:6px;text-align:center}
      :host([ring]) [part=value]{grid-area:1 / 1;z-index:1;color:var(--grow-fg)}
      :host([ring]) [part=track]{display:none}
      :host([ring]) svg{display:block}
      [data-busy] [part=fill]{transform:scaleX(.36);animation:slide 1.1s ease-in-out infinite alternate}
      [data-busy] svg{animation:spin .9s linear infinite}
      :host(:dir(rtl)) [data-busy] [part=fill]{animation-name:back}
      @keyframes slide{to{transform:translateX(64%) scaleX(.36)}}
      @keyframes back{to{transform:translateX(-64%) scaleX(.36)}}
      @keyframes spin{to{transform:rotate(1turn)}}
      @media(forced-colors:active){[part=track]{background:Canvas;border:1px solid CanvasText}
        [part=fill]{background:Highlight!important}circle{stroke:GrayText}[part=arc]{stroke:Highlight!important}}
    `
    )
  }
  get max() {
    const n = numeric(this, 'max', 100, 0, Number.MAX_VALUE)
    return n || 100
  }
  set max(v) {
    this.setAttribute('max', v)
  }
  get value() {
    return numeric(this, 'value', null, 0, this.max)
  }
  set value(v) {
    if (v == null) this.removeAttribute('value')
    else this.setAttribute('value', v)
  }
  get showValue() {
    return this.hasAttribute('show-value')
  }
  set showValue(v) {
    this.toggleAttribute('show-value', !!v)
  }
  get valueText() {
    return this.getAttribute('value-text') ?? ''
  }
  set valueText(v) {
    this.setAttribute('value-text', v)
  }
  sync() {
    const root = this.shadowRoot
    const bar = root.querySelector('[role=progressbar]')
    const label = root.querySelector('[part=label]'),
      text = root.querySelector('[part=value]')
    const value = this.value,
      max = this.max,
      ratio = value === null ? 0.36 : value / max
    const busy = value === null
    const pct = busy ? '…' : (value === max ? 100 : Math.min(99, Math.round(ratio * 100))) + '%'
    bar.setAttribute('aria-label', this.label || this.getAttribute('aria-label') || '进度')
    bar.setAttribute('aria-valuemax', max)
    if (busy) bar.removeAttribute('aria-valuenow')
    else bar.setAttribute('aria-valuenow', value)
    if (this.valueText) bar.setAttribute('aria-valuetext', this.valueText)
    else bar.removeAttribute('aria-valuetext')
    bar.toggleAttribute('data-busy', busy)
    bar.style.setProperty('--size', numeric(this, 'size', 72, this.showValue ? 56 : 24, 320) + 'px')
    bar.style.setProperty('--ratio', ratio)
    bar.style.setProperty('--offset', 100 - ratio * 100)
    label.textContent = this.label
    label.hidden = !this.label
    text.textContent = pct
    text.hidden = !this.showValue
  }
}
flags(GrowProgress, 'ring')
define('grow-progress', GrowProgress)

export class GrowSpinner extends Activity {
  static observedAttributes = ['size', 'label', 'aria-label', 'delay', 'decorative', 'hidden']
  #timer
  constructor() {
    super()
    mount(
      this,
      `<span part="base" role="status"><i part="ring" aria-hidden="true"></i><span part="label"></span></span>`,
      base +
        `
      :host{display:inline-block;vertical-align:middle}
      [part=base]{display:flex;align-items:center;gap:8px}
      [data-wait]{visibility:hidden}
      i{display:block;width:var(--size);height:var(--size);flex:none;
        border:var(--width) solid var(--grow-line);border-inline-start-color:var(--grow-active);
        border-block-start-color:var(--grow-active);border-radius:50%;animation:spin .9s linear infinite}
      @keyframes spin{to{transform:rotate(1turn)}}
      @media(forced-colors:active){i{border-color:GrayText;border-top-color:Highlight}}
    `
    )
  }
  get delay() {
    return numeric(this, 'delay', 0, 0, 60000)
  }
  set delay(v) {
    this.setAttribute('delay', v)
  }
  get size() {
    return numeric(this, 'size', 20, 12, 96)
  }
  set size(v) {
    this.setAttribute('size', v)
  }
  disconnectedCallback() {
    super.disconnectedCallback()
    clearTimeout(this.#timer)
  }
  attributeChangedCallback(name) {
    if (this.isConnected) this.sync(name === 'delay' || name === 'hidden')
  }
  sync(reset = true) {
    const root = this.shadowRoot,
      box = root.querySelector('[part=base]'),
      text = root.querySelector('[part=label]')
    box.style.setProperty('--size', this.size + 'px')
    box.style.setProperty('--width', Math.max(2, this.size / 10) + 'px')
    box.setAttribute('aria-hidden', String(this.decorative))
    text.classList.toggle('sr', !this.label)
    text.textContent = this.label || this.getAttribute('aria-label') || '加载中'
    if (reset) {
      clearTimeout(this.#timer)
      box.toggleAttribute('data-wait', this.delay > 0)
      if (this.delay && !this.hidden)
        this.#timer = setTimeout(() => box.removeAttribute('data-wait'), this.delay)
    }
  }
}
flags(GrowSpinner, 'decorative')
define('grow-spinner', GrowSpinner)

export class GrowSkeleton extends Activity {
  static observedAttributes = ['lines', 'label', 'avatar', 'height', 'loaded', 'shape']
  constructor() {
    super()
    mount(
      this,
      `<div part="placeholder"><div part="avatar"></div><div part="lines"></div></div>
      <span class="sr" role="status"></span><div part="content"><slot></slot></div>`,
      base +
        `
      :host{width:100%}
      [part=placeholder]{display:flex;gap:12px;align-items:flex-start;overflow:hidden}
      [part=lines]{display:grid;flex:1;gap:10px;min-width:0}
      i,[part=avatar]{display:block;position:relative;overflow:hidden;
        background:color-mix(in srgb,var(--grow-fg) 8%,var(--grow-surface));border-radius:6px;height:12px}
      [part=avatar]{width:40px;height:40px;flex:none;border-radius:50%}
      i:nth-child(2n){width:88%}
      i:last-child:not(:first-child){width:62%}
      :host([shape=rect]) i,:host([shape=circle]) i{height:var(--height);border-radius:var(--grow-radius-control)}
      :host([shape=circle]) i{width:var(--height);max-width:100%;height:auto;aspect-ratio:1;border-radius:50%}
      i:after,[part=avatar]:after{content:'';position:absolute;inset:0;
        background:linear-gradient(105deg,transparent 20%,color-mix(in srgb,var(--grow-surface) 70%,transparent),transparent 80%);
        animation:shimmer 1.2s ease-in-out infinite}
      @keyframes shimmer{from{transform:translateX(-110%)}to{transform:translateX(110%)}}
      @media(prefers-reduced-motion:reduce){i:after,[part=avatar]:after{display:none}}
      @media(forced-colors:active){i,[part=avatar]{border:1px solid GrayText}i:after,[part=avatar]:after{display:none}}
    `
    )
  }
  get lines() {
    return Math.floor(numeric(this, 'lines', 3, 1, 12))
  }
  set lines(v) {
    this.setAttribute('lines', v)
  }
  sync() {
    const root = this.shadowRoot
    const box = root.querySelector('[part=placeholder]'),
      lines = root.querySelector('[part=lines]')
    const shape = this.getAttribute('shape')
    const single = shape === 'rect' || shape === 'circle'
    const count = single ? 1 : this.lines
    box.style.setProperty('--height', numeric(this, 'height', shape === 'circle' ? 44 : 96, 8, 720) + 'px')
    box.setAttribute('aria-hidden', 'true')
    box.hidden = this.loaded
    root.querySelector('[part=avatar]').hidden = !this.avatar || single
    while (lines.childElementCount < count) lines.append(document.createElement('i'))
    while (lines.childElementCount > count) lines.lastElementChild.remove()
    root.querySelector('[part=content]').hidden = !this.loaded
    root.querySelector('[role=status]').textContent = this.loaded ? '' : this.label
  }
}
flags(GrowSkeleton, 'avatar', 'loaded')
define('grow-skeleton', GrowSkeleton)

export class GrowNoticeBar extends Activity {
  static observedAttributes = ['label', 'aria-label', 'paused', 'speed']
  #bar
  #track
  #viewport
  #text
  #button
  #frame
  #resize = new ResizeObserver(() => {
    cancelAnimationFrame(this.#frame)
    this.#frame = requestAnimationFrame(() => this.#measure())
  })
  constructor() {
    super()
    const root = mount(
      this,
      `<div role="region" part="base">
      ${icon}<path d="M4 10v4h4l10 5V5L8 10zM8 14l2 6h3l-1-4M21 10v4"/></svg>
      <div part="track"><div part="viewport"><div part="message"><slot></slot></div></div>
        <button part="toggle" type="button" hidden><i aria-hidden="true"></i></button></div>
      <slot name="action"></slot>
    </div>`,
      base +
        `
      :host{width:100%}
      [part=base]{${box}display:flex;align-items:center;gap:10px;min-height:48px;padding-inline:12px}
      [part=track]{display:flex;flex:1;min-width:0;min-height:44px;align-items:center}
      [part=viewport]{flex:1;min-width:0;overflow:hidden}
      [part=message]{width:max-content;white-space:nowrap}
      [data-scroll] [part=message]{animation:marquee var(--duration) linear infinite alternate}
      :host([paused]) [part=message],[part=viewport]:hover [part=message],[part=viewport]:focus-within [part=message]{
        animation-play-state:paused}
      button i{border-inline:3px solid currentColor;width:11px;height:13px}
      :host([paused]) button i{border:7px solid transparent;border-inline-start:11px solid currentColor;
        border-inline-end:none;width:0;height:0}
      ::slotted([slot=action]){max-width:40%}
      :host(:dir(rtl)) [part=track]{--direction:-1}
      @keyframes marquee{0%,8%{transform:translateX(0)}92%,100%{transform:translateX(calc(var(--shift)*var(--direction,1)))}}
      @media(prefers-reduced-motion:reduce){
        [part=message]{width:auto;white-space:normal}
        [part=base]{padding-block:8px}
        button{display:none}
      }
    `
    )
    this.#bar = root.querySelector('[part=base]')
    this.#track = root.querySelector('[part=track]')
    this.#viewport = root.querySelector('[part=viewport]')
    this.#text = root.querySelector('[part=message]')
    this.#button = root.querySelector('button')
    this.#button.onclick = () => {
      this.paused = !this.paused
      emit(this, 'change', { paused: this.paused })
    }
    root.querySelector('slot').addEventListener('slotchange', () => this.#measure())
  }
  get speed() {
    return numeric(this, 'speed', 42, 10, 200)
  }
  set speed(v) {
    this.setAttribute('speed', v)
  }
  pause() {
    this.paused = true
  }
  play() {
    this.paused = false
  }
  connectedCallback() {
    super.connectedCallback()
    this.#resize.observe(this.#track)
    this.#resize.observe(this.#text)
  }
  disconnectedCallback() {
    super.disconnectedCallback()
    this.#resize.disconnect()
    cancelAnimationFrame(this.#frame)
  }
  sync() {
    this.#bar.setAttribute('aria-label', this.label || this.getAttribute('aria-label') || '公告')
    this.#button.setAttribute('aria-label', this.paused ? '继续滚动' : '暂停滚动')
    this.#measure()
  }
  #measure() {
    if (!this.isConnected) return
    // The toggle occupies part of the track only when necessary. Measure the
    // full track first so a shorter replacement can also remove that button.
    const width = this.#track.clientWidth
    const overflow = width > 0 && this.#text.scrollWidth > width
    this.#button.hidden = !overflow
    this.#track.toggleAttribute('data-scroll', overflow)
    if (!overflow) return
    const distance = this.#text.scrollWidth - this.#viewport.clientWidth
    this.#track.style.setProperty('--shift', -distance + 'px')
    this.#track.style.setProperty('--duration', Math.max(3, distance / this.speed / 0.84) + 's')
  }
}
flags(GrowNoticeBar, 'paused')
define('grow-notice-bar', GrowNoticeBar)
