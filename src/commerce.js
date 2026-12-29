import { svg } from '../icons/internal.js'
import { check } from '../icons/paths/core.js'
import { edit } from '../icons/paths/more.js'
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

const shared = `
  :host{display:block;min-inline-size:0;max-inline-size:100%;color:var(--grow-fg);
    line-height:1.45;font-size:14px;overflow-wrap:anywhere;text-align:start}
  .surface{padding:16px;border-radius:var(--grow-radius-panel);background:var(--grow-surface);
    border:1px solid var(--grow-line);min-width:0}
  .muted{color:var(--grow-muted);font-size:13px;line-height:1.5}
  .sr{position:absolute;white-space:nowrap;inset:auto;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
  h3,p{margin:0}h3{font-size:16px;line-height:1.45;font-weight:620}
  svg{display:block;flex:none;pointer-events:none}
  button{position:relative;display:inline-flex;justify-content:center;align-items:center;gap:6px;
    min-inline-size:44px;min-block-size:44px;max-width:100%;padding:8px 14px;border-radius:var(--grow-radius-control);
    border:1px solid transparent;background:transparent;cursor:pointer;line-height:1.35;font-weight:600;
    touch-action:manipulation;overflow-wrap:anywhere;
    transition:background-color var(--grow-time-color),border-color var(--grow-time-color),
      transform var(--grow-time-press) var(--grow-ease)}
  button.primary{background:var(--grow-accent);color:var(--grow-on-accent);
    border-color:color-mix(in srgb,var(--grow-on-accent) 16%,transparent);
    box-shadow:inset 0 1px 0 #ffffff38,0 1px 2px #0001}
  button:disabled,button[aria-disabled=true]{cursor:not-allowed;opacity:.55}
  button[aria-busy=true]{cursor:progress}
  button[aria-busy=true] span{opacity:0}
  button[aria-busy=true]::before{position:absolute;content:"";width:15px;height:15px;border:2px solid currentColor;
    border-inline-end-color:transparent;border-radius:50%;animation:turn .7s linear infinite}
  @keyframes turn{to{transform:rotate(1turn)}}
  @media(hover:hover){
    button:enabled:not([aria-disabled=true]):hover{background:var(--grow-soft)}
    button.primary:enabled:not([aria-disabled=true]):hover{background:color-mix(in srgb,var(--grow-accent) 87%,white)}
  }
  @media(prefers-reduced-motion:no-preference){
    button:enabled:not([aria-disabled=true]):active{transform:translateY(1px) scale(.98)}
  }
  @media(forced-colors:active){
    button,button.primary,.surface{border-color:ButtonText}
    button:disabled{color:GrayText}
  }
`

const setText = (node, value) => {
  if (node.textContent !== value) node.textContent = value
}
function setAttr(node, key, value) {
  if (value == null) node.removeAttribute(key)
  else if (node.getAttribute(key) !== String(value)) node.setAttribute(key, String(value))
}
const amount = (value) =>
  value == null || String(value).trim() === '' || !Number.isFinite(+value) || +value < 0
    ? null
    : Math.max(0, +value)
const currencyCode = (el) => (/^[A-Za-z]{3}$/.test(el.currency) ? el.currency.toUpperCase() : 'CNY')
const currencyAttrs = ['currency', 'locale', 'precision']
const pricing = ['amount', 'original', ...currencyAttrs]
function properties(Type, strings = [], flags = [], numbers = []) {
  for (const key of [...strings, ...flags, ...numbers]) {
    const flag = flags.includes(key),
      numeric = numbers.includes(key)
    Object.defineProperty(Type.prototype, key, {
      configurable: true,
      get() {
        if (flag) return this.hasAttribute(key)
        const value = this.getAttribute(key)
        return numeric ? amount(value) : (value ?? '')
      },
      set(value) {
        if (flag) this.toggleAttribute(key, !!value)
        else setAttr(this, key, value)
      }
    })
  }
}

function formatter(el) {
  const currency = currencyCode(el)
  const options = { style: 'currency', currency }
  if (el.precision != null) {
    options.minimumFractionDigits = options.maximumFractionDigits = Math.min(6, Math.floor(el.precision))
  }
  try {
    return new Intl.NumberFormat(el.locale || inheritedLocale(el), options)
  } catch {
    return new Intl.NumberFormat('zh-CN', options)
  }
}
function syncPrice(el, value = el.amount, original = el.original) {
  for (const key of currencyAttrs) setAttr(el._price, key, el.getAttribute(key))
  setAttr(el._price, 'original', original)
  setAttr(el._price, 'amount', value)
}
function caption(node, value) {
  setText(node, value)
  node.hidden = !value
}
const action = `<button part="action" type="button" class="primary"><span></span></button>`

class Commerce extends HTMLElement {
  constructor(body, css) {
    super()
    this._root = mount(this, body, shared + css)
    this._price = this._root.querySelector('grow-price')
  }
  connectedCallback() {
    bindLanguage(this, () => this._sync())
    // Restore assignments made before customElements.define(), notably options and variants.
    for (const key of this.constructor.observedAttributes) {
      if (!Object.hasOwn(this, key)) continue
      const value = this[key]
      delete this[key]
      this[key] = value
    }
    this._sync()
  }
  attributeChangedCallback(_, old, value) {
    if (this.isConnected && old !== value) this._sync()
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
}

export class GrowPrice extends Commerce {
  static observedAttributes = pricing
  constructor() {
    super(
      `<bdi part="amount"></bdi>
      <del part="original" hidden><span class="sr">原价 </span><bdi></bdi></del>`,
      `
      :host{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:2px 9px;vertical-align:baseline;
        font-variant-numeric:tabular-nums;line-height:1.25}
      [part=amount]{min-width:0;font-size:var(--grow-price-size,24px);font-weight:680;letter-spacing:-.025em}
      del{min-width:0;color:var(--grow-muted);font-weight:450;font-size:13px}
    `
    )
    this._amount = this._root.querySelector('[part=amount]')
    this._original = this._root.querySelector('del')
  }
  get formatted() {
    return this.amount == null ? '—' : formatter(this).format(this.amount)
  }
  _sync() {
    const { amount, original } = this
    const fmt = formatter(this)
    const label = amount == null ? '—' : fmt.format(amount)
    const show = amount != null && original != null && original > amount
    const changed = this._amount.textContent !== label
    setText(this._amount, label)
    this._original.hidden = !show
    setText(this._original.lastElementChild, show ? fmt.format(original) : '')
    // Replace text immediately. A rapid change cancels only its own visual cue.
    if (changed) {
      this._motion?.cancel()
      if (
        this._last != null &&
        amount != null &&
        this._last !== amount &&
        !reduced() &&
        !document.hidden &&
        this._amount.animate
      ) {
        this._motion = playMotion(
          this._amount,
          [
            { transform: 'translateY(3px)', opacity: 0.65 },
            { transform: 'none', opacity: 1 }
          ],
          { duration: 180, easing: 'cubic-bezier(.22,.8,.3,1)' }
        )
      }
    }
    this._last = amount
  }
  disconnectedCallback() {
    bindLanguage(this)
    this._motion?.cancel()
    this._last = null
  }
}
properties(GrowPrice, ['currency', 'locale'], [], ['amount', 'original', 'precision'])
define('grow-price', GrowPrice)

// The target is an absolute instant. At most one timeout is armed; a delayed
// callback never subtracts a stale interval from a cached counter.
export class GrowCountdown extends Commerce {
  static observedAttributes = ['target', 'label']
  _deadline = null
  _announced = false
  _hoursWidth = 2
  constructor() {
    super(
      `<span class="muted" part="label" hidden></span>
      <span role="timer" dir="ltr" part="timer" aria-live="off">
        <bdi part="hours"></bdi><i>:</i><bdi part="minutes"></bdi><i>:</i><bdi part="seconds"></bdi>
      </span><span class="sr" role="status"></span>`,
      `
      :host{display:inline-flex;align-items:center;gap:6px 12px;flex-wrap:wrap;max-inline-size:100%}
      [role=timer]{display:inline-flex;align-items:center;gap:5px;direction:ltr;line-height:1;
        font:600 16px/1.3 ui-monospace,SFMono-Regular,Consolas,monospace;font-variant-numeric:tabular-nums}
      i{font-style:normal;color:var(--grow-muted)}
      bdi{display:grid;place-items:center;padding:7px;min-width:calc(2ch + 14px);border-radius:8px;
        background:var(--grow-soft);color:var(--grow-fg);box-shadow:inset 0 1px #ffffff10}
      [part=hours]{min-width:calc(var(--digits,2)*1ch + 14px)}
      [data-expired] bdi{color:var(--grow-muted)}
      @media(forced-colors:active){bdi{outline:1px solid ButtonText}}
    `
    )
    this._clock = this._root.querySelector('[role=timer]')
    this._cells = this._clock.querySelectorAll('bdi')
    this._status = this._root.querySelector('[role=status]')
  }
  get target() {
    const raw = this.getAttribute('target')?.trim()
    if (!raw) return null
    const time = /^-?\d+$/.test(raw) ? Number(raw) : Date.parse(raw)
    return Number.isFinite(time) && Math.abs(time) <= 8.64e15 ? time : null
  }
  set target(value) {
    setAttr(this, 'target', value instanceof Date ? value.getTime() : value)
  }
  get remaining() {
    return this.target == null ? 0 : Math.ceil(Math.max(0, this.target - Date.now()) / 1000)
  }
  get expired() {
    return this.target != null && this.remaining === 0
  }
  connectedCallback() {
    this.ownerDocument.addEventListener('visibilitychange', this._tick)
    this.ownerDocument.defaultView.addEventListener('pageshow', this._tick)
    super.connectedCallback()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.ownerDocument.removeEventListener('visibilitychange', this._tick)
    this.ownerDocument.defaultView.removeEventListener('pageshow', this._tick)
    clearTimeout(this._timer)
  }
  _sync() {
    caption(this._root.querySelector('[part=label]'), this.label)
    const end = this.target
    if (this._deadline !== end) {
      this._deadline = end
      this._announced = false
      setText(this._status, '')
      this._hoursWidth = Math.max(2, String(Math.floor(this.remaining / 3600)).length)
      this._cells[0].style.setProperty('--digits', this._hoursWidth)
    }
    this._tick()
  }
  _tick = () => {
    clearTimeout(this._timer)
    if (!this.isConnected || this.ownerDocument.hidden) return
    const end = this._deadline
    const ms = end == null ? 0 : Math.max(0, end - Date.now())
    const total = Math.ceil(ms / 1000)
    const units = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    this._cells.forEach((node, i) =>
      setText(node, end == null ? '--' : String(units[i]).padStart(i ? 2 : this._hoursWidth, '0'))
    )
    this._clock.toggleAttribute('data-expired', end != null && !ms)
    this._clock.setAttribute(
      'aria-label',
      end == null
        ? msg(this, '未设置截止时间')
        : msg(this, '{} 小时 ', units[0]) + msg(this, '{} 分 ', units[1]) + msg(this, '{} 秒', units[2])
    )
    if (end == null) return
    if (ms > 0) this._timer = setTimeout(this._tick, Math.max(10, ms - (total - 1) * 1000))
    else {
      setText(this._status, (this.label || msg(this, '倒计时')) + msg(this, '已结束'))
      if (this._announced) return
      this._announced = true
      emit(this, 'expire', { target: end })
    }
  }
}
properties(GrowCountdown, ['label'])
define('grow-countdown', GrowCountdown)

class ActionCard extends Commerce {
  constructor(body, css) {
    super(body, css)
    this._button = this._root.querySelector('button')
  }
  _buttonState(label, disabled) {
    setText(this._button.querySelector('span'), label)
    this._button.disabled = disabled
    setAttr(this._button, 'aria-busy', this.loading ? 'true' : null)
    setAttr(this._button, 'aria-disabled', this.loading ? 'true' : null)
  }
  focus(options) {
    this._button.focus(options)
  }
  click() {
    this._button.click()
  }
}
properties(ActionCard, ['currency', 'locale'], ['disabled', 'loading'], ['precision', 'amount', 'original'])

export class GrowCoupon extends ActionCard {
  static observedAttributes = [
    'amount',
    'threshold',
    'heading',
    'claimed',
    'disabled',
    'loading',
    ...currencyAttrs
  ]
  constructor() {
    super(
      `<div class="surface" part="ticket" tabindex="-1">
      <div class="offer">
        <h3 part="heading"></h3><grow-price part="price"></grow-price>
        <p class="muted" part="condition"></p><slot></slot>
      </div><div class="claim">${action}</div>
    </div>`,
      `
      .surface{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) auto;
        padding:14px;gap:10px;position:relative;
        background:linear-gradient(110deg,color-mix(in srgb,var(--grow-accent) 9%,transparent),transparent 90%),var(--grow-surface)}
      .offer{min-width:0}
      h3{font-size:14px;font-weight:570}
      grow-price{display:flex;margin:5px 0;--grow-price-size:25px}
      .claim{display:grid;align-items:center;padding-inline-start:12px;border-inline-start:1px dashed var(--grow-border);
        min-block-size:calc(100% + 4px)}
      button.primary{padding-inline:12px;border-radius:30px}
      :host([claimed]) .primary{background:var(--grow-soft);color:var(--grow-muted);opacity:1;cursor:default;border-color:var(--grow-line)}
      :host([claimed]) .surface{background:var(--grow-surface)}
    `
    )
    this._button.addEventListener('click', () => this.claim())
  }
  _sync() {
    caption(this._root.querySelector('h3'), this.heading || msg(this, '优惠券'))
    syncPrice(this, this.amount, null)
    setText(
      this._root.querySelector('p'),
      this.threshold ? msg(this, '满 {} 可用', formatter(this).format(this.threshold)) : msg(this, '无门槛')
    )
    const keepFocus = this.claimed && this._button.matches(':focus')
    this._buttonState(
      this.claimed ? msg(this, '已领取') : msg(this, '领取'),
      this.claimed || this.disabled || this.amount == null || this.amount <= 0
    )
    if (keepFocus) this._root.querySelector('[part=ticket]').focus({ preventScroll: true })
  }
  claim() {
    if (this.disabled || this.loading || this.claimed || this._claiming || !this.amount) return false
    const detail = { amount: this.amount, threshold: this.threshold ?? 0 }
    this._claiming = true
    try {
      const accepted = this.dispatchEvent(
        new CustomEvent('claim', { detail, bubbles: true, composed: true, cancelable: true })
      )
      if (!accepted || this.disabled || this.loading || this.claimed) return false
      this.claimed = true
      emit(this, 'change', { ...detail, claimed: true })
      return true
    } finally {
      this._claiming = false
    }
  }
}
properties(GrowCoupon, ['heading'], ['claimed'], ['threshold'])
define('grow-coupon', GrowCoupon)

export class GrowProductCard extends Commerce {
  static observedAttributes = [...pricing, 'image', 'alt', 'heading', 'href']
  constructor() {
    super(
      `<article part="card" class="surface">
      <a part="link">
        <div class="media" part="media">
          <img loading="lazy" decoding="async" part="image" hidden>
          <span class="muted" hidden>图片暂不可用</span>
          <slot name="badge"></slot>
        </div>
        <h3 part="heading"></h3>
      </a>
      <div part="description" class="muted"><slot></slot></div>
      <footer>
        <slot name="price"><grow-price part="price"></grow-price></slot>
        <slot name="actions"></slot>
      </footer>
    </article>`,
      `
      .surface{padding:0;overflow:clip}
      a{display:block;color:inherit;text-decoration:none;border-radius:inherit}
      a:focus-visible{outline-offset:-3px}
      .media{position:relative;display:grid;place-items:center;aspect-ratio:var(--grow-image-ratio,8/5);
        overflow:hidden;background:var(--grow-soft)}
      img{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
      slot[name=badge]{display:flex;position:absolute;inset-block-start:12px;inset-inline-start:12px;max-width:calc(100% - 24px);gap:5px;flex-wrap:wrap;
        border-radius:100vmax;background:var(--grow-surface);box-shadow:0 1px 3px #0001}
      ::slotted([slot=badge]){max-width:100%;white-space:normal}
      h3{padding:14px 16px 0;font-weight:620}
      [part=description]{padding-inline:16px;margin-block-start:4px}
      footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:14px 16px 16px}
      slot[name=price]{min-width:0;display:flex;flex:1 1 94px;max-width:100%;--grow-price-size:20px}
      slot[name=actions]{display:flex;min-width:0;gap:6px;flex-wrap:wrap;max-width:100%}
      @media(hover:hover) and (prefers-reduced-motion:no-preference){
        img{transition:transform 320ms var(--grow-ease)}
        a[href]:hover img{transform:scale(1.025)}
      }
    `
    )
    this._image = this._root.querySelector('img')
    this._failed = this._image.nextElementSibling
    this._image.addEventListener('error', () => {
      this._image.hidden = true
      this._failed.hidden = false
    })
  }
  _sync() {
    const link = this._root.querySelector('a')
    let safe = false
    if (this.href && URL.canParse(this.href, this.baseURI)) {
      const protocol = new URL(this.href, this.baseURI).protocol
      safe = protocol === 'https:' || protocol === 'http:'
    }
    setAttr(link, 'href', safe ? this.href : null)
    this._image.alt = this.alt
    if (this._image.getAttribute('src') !== (this.image || null)) {
      setAttr(this._image, 'src', this.image || null)
      this._failed.hidden = true
      this._image.hidden = !this.image
    }
    this._image.parentElement.hidden = !this.image
    caption(this._root.querySelector('h3'), this.heading)
    this._price.hidden = this.amount == null
    syncPrice(this)
  }
  focus(options) {
    this._root.querySelector('a').focus(options)
  }
}
properties(
  GrowProductCard,
  ['heading', 'image', 'alt', 'href', 'currency', 'locale'],
  [],
  ['amount', 'original', 'precision']
)
define('grow-product-card', GrowProductCard)

function arrayValue(raw) {
  if (raw == null) return []
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      return null
    }
  }
  return Array.isArray(raw) ? raw : null
}
const validName = (v) => typeof v === 'string' && v.trim().length > 0
const unique = (list) => new Set(list).size === list.length
const inStock = (v) => v.stock > 0
const matches = (variant, selection) =>
  selection.every((item, i) => item == null || variant.values[i] === item)
const cloneVariant = (v) => (v ? { ...v, values: [...v.values] } : null)

export class GrowSkuPicker extends Commerce {
  static formAssociated = true
  static observedAttributes = [
    'name',
    'options',
    'variants',
    'value',
    'required',
    'disabled',
    'label',
    ...currencyAttrs
  ]
  _internals = this.attachInternals()
  _options = []
  _variants = []
  _available = []
  _choice = []
  _buttons = []
  _formDisabled = false

  constructor() {
    super(
      `<div part="panel" role="group" tabindex="-1" aria-describedby="availability">
      <div class="total">
        <grow-price part="price" hidden></grow-price><span class="from muted" hidden>起</span>
      </div>
      <div part="groups"></div>
      <p id="availability" class="muted" part="status" role="status" aria-atomic="true"></p>
    </div>`,
      `
      [part=panel]{min-width:0;outline-offset:4px}
      .total{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap}
      :host(:dir(rtl)) .total{flex-direction:row-reverse;justify-content:flex-end}
      fieldset{box-sizing:border-box;display:block;border:none;padding:0;margin:14px 0 0;min-inline-size:0}
      legend{padding:0;margin:0 0 7px;font-weight:590;max-width:100%;overflow-wrap:anywhere}
      fieldset div{display:flex;gap:8px;flex-wrap:wrap}
      button{background:var(--grow-surface);border-color:var(--grow-border);font-weight:500;gap:8px;
        text-align:start;line-height:1.45}
      button::before{content:"";width:7px;height:7px;flex:none;border-radius:50%;box-shadow:0 0 0 1px var(--grow-border);
        transition:transform var(--grow-time-move) var(--grow-spring)}
      button[aria-pressed=true],button[aria-pressed=true]:enabled:hover{border-color:var(--grow-active);
        background:color-mix(in srgb,var(--grow-accent) 15%,var(--grow-surface))}
      button[aria-pressed=true]::before{background:var(--grow-active);box-shadow:none;transform:scale(1.2)}
      button[data-unavailable]{text-decoration:line-through}
      #availability{margin-top:12px;min-height:1.5em}
      @media(forced-colors:active){
        button[aria-pressed=true]{outline:2px solid Highlight}
        button[aria-pressed=true]::before{background:Highlight;forced-color-adjust:none}
      }
    `
    )
    this._panel = this._root.querySelector('[part=panel]')
    this._groups = this._root.querySelector('[part=groups]')
    this._from = this._root.querySelector('.from')
    this._status = this._root.getElementById('availability')
    this._groups.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || !e.target.matches('button')) return
      const buttons = Array.from(e.target.parentElement.querySelectorAll('button:enabled'))
      const i = buttons.indexOf(e.target),
        dir = this.matches(':dir(rtl)') ? -1 : 1
      const index = {
        Home: 0,
        End: buttons.length - 1,
        ArrowLeft: i - dir,
        ArrowRight: i + dir,
        ArrowUp: i - 1,
        ArrowDown: i + 1
      }[e.key]
      if (typeof index !== 'number' || !buttons.length) return
      e.preventDefault()
      buttons[(index + buttons.length) % buttons.length].focus()
    })
    this.addEventListener('click', (e) => {
      if (!e.defaultPrevented && e.composedPath()[0] === this) this.focus()
    })
  }

  attributeChangedCallback(key, old, value) {
    if (old === value) return
    if (key === 'options' || key === 'variants' || key === 'value') this[key] = value
    else this._sync()
  }
  get options() {
    return this._options.map((row) => ({ name: row.name, values: [...row.values] }))
  }
  set options(raw) {
    const rows = arrayValue(raw)
    this._badOptions =
      !rows ||
      !rows.every(
        (row) =>
          validName(row?.name) &&
          Array.isArray(row.values) &&
          row.values.length > 0 &&
          row.values.every(validName) &&
          unique(row.values)
      ) ||
      !unique(rows.map((row) => row.name))
    const prior = new Map(this._options.map((row, i) => [row.name, this._choice[i]]))
    this._options = this._badOptions ? [] : rows.map((row) => ({ name: row.name, values: [...row.values] }))
    this._choice = this._options.map((row) => prior.get(row.name) ?? null)
    this._buildGroups()
    this._reconcile()
  }
  get variants() {
    return this._variants.map(cloneVariant)
  }
  set variants(raw) {
    const rows = arrayValue(raw)
    this._badVariants =
      !rows ||
      !rows.every(
        (row) =>
          validName(row?.id) &&
          Array.isArray(row.values) &&
          row.values.every(validName) &&
          Number.isSafeInteger(row.stock) &&
          row.stock >= 0 &&
          Number.isFinite(row.price) &&
          row.price >= 0 &&
          (row.original == null || (Number.isFinite(row.original) && row.original >= 0))
      ) ||
      !unique(rows.map((row) => row.id)) ||
      !unique(rows.map((row) => JSON.stringify(row.values)))
    this._variants = this._badVariants ? [] : rows.map(cloneVariant)
    this._reconcile()
  }

  // Re-evaluate actual combinations when stock changes. Keep every still viable
  // dimension, and never silently exchange an unavailable choice for another SKU.
  _reconcile() {
    this._invalid =
      this._badOptions ||
      this._badVariants ||
      this._variants.some(
        (v) =>
          v.values.length !== this._options.length ||
          this._options.some((o, i) => !o.values.includes(v.values[i]))
      )
    this._available = this._invalid ? [] : this._variants.filter(inStock)
    if (this._requested != null && this._options.length && this._variants.length && !this._invalid) {
      const requested = this._available.find((v) => v.id === this._requested)
      this._choice = requested ? [...requested.values] : this._options.map(() => null)
      this._requested = null
    }
    const next = []
    for (const value of this._choice) {
      next.push(value)
      if (value != null && !this._available.some((variant) => matches(variant, next)))
        next[next.length - 1] = null
    }
    this._choice = next
    this._sync()
  }

  _buildGroups() {
    this._buttons = []
    const fields = this._options.map((row, i) => {
      const field = document.createElement('fieldset')
      const legend = document.createElement('legend')
      const list = document.createElement('div')
      legend.textContent = row.name
      field.part.add('group')
      for (const value of row.values) {
        const button = document.createElement('button')
        button.type = 'button'
        button.part.add('option')
        button.textContent = value
        button.addEventListener('click', () => {
          if (this._blocked || button.disabled) return
          this._choice[i] = this._choice[i] === value ? null : value
          this._requested = null
          this._sync()
          const detail = { value: this.value, variant: this.selected, selection: this.selection }
          emit(this, 'input', detail)
          emit(this, 'change', detail)
        })
        list.append(button)
        this._buttons.push({ i, value, button })
      }
      field.append(legend, list)
      return field
    })
    this._groups.replaceChildren(...fields)
  }

  _sync() {
    const candidates = this._available.filter((v) => matches(v, this._choice))
    this._selected =
      this._choice.length && this._choice.every((v) => v != null) ? (candidates[0] ?? null) : null
    this._panel.setAttribute('aria-label', this.label || msg(this, '选择规格'))
    this._panel.setAttribute('aria-disabled', String(this._blocked))
    for (const { i, value, button } of this._buttons) {
      const viable = this._available.some(
        (v) =>
          v.values[i] === value &&
          this._choice.every((choice, j) => i === j || choice === null || choice === v.values[j])
      )
      button.disabled = this._blocked || !viable
      button.setAttribute('aria-pressed', String(value === this._choice[i]))
      button.toggleAttribute('data-unavailable', !viable)
      setAttr(button, 'title', viable ? null : msg(this, '该组合暂时无货'))
    }

    let low = Infinity,
      high = -Infinity
    for (const variant of candidates) {
      low = Math.min(low, variant.price)
      high = Math.max(high, variant.price)
    }
    this._price.hidden = !candidates.length
    this._from.hidden = !(high > low)
    syncPrice(this, candidates.length ? low : null, this._selected?.original ?? null)
    const open = this._options.filter((_, i) => this._choice[i] == null).map((row) => row.name)
    const message = this._invalid
      ? msg(this, '规格数据有误，请检查选项与库存')
      : !this._options.length || !this._variants.length
        ? msg(this, '暂无规格')
        : !candidates.length
          ? msg(this, '暂时无货')
          : this._selected
            ? msg(this, '库存 {} 件', this._selected.stock)
            : msg(this, '请选择{}', open.join(msg(this, '、')))
    setText(this._status, message)
    this._internals.setFormValue(this.value || null)
    if (this.required && !this.complete && !this._blocked)
      this._internals.setValidity({ valueMissing: true }, message, this._panel)
    else this._internals.setValidity({})
  }

  get _blocked() {
    return this.disabled || this._formDisabled
  }
  get selected() {
    return cloneVariant(this._selected)
  }
  get selection() {
    return [...this._choice]
  }
  get complete() {
    return !!this._selected
  }
  get value() {
    return this._selected?.id ?? ''
  }
  set value(value) {
    this._requested = value == null ? '' : String(value)
    this._choice = this._options.map(() => null)
    this._reconcile()
  }
  clear() {
    this.value = ''
  }
  focus(options) {
    this._groups.querySelector('button:enabled')?.focus(options)
  }
  get form() {
    return this._internals.form
  }
  get validity() {
    return this._internals.validity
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
  formDisabledCallback(disabled) {
    this._formDisabled = disabled
    this._sync()
  }
  formResetCallback() {
    this.value = this.getAttribute('value')
  }
  formStateRestoreCallback(value) {
    this.value = value
  }
}
properties(GrowSkuPicker, ['name', 'label', 'currency', 'locale'], ['disabled', 'required'], ['precision'])
define('grow-sku-picker', GrowSkuPicker)

export class GrowCartBar extends ActionCard {
  static observedAttributes = [...pricing, 'count', 'label', 'disabled', 'loading']
  constructor() {
    super(
      `<div part="bar" class="surface">
      <div class="summary">
        <p class="muted" part="summary"></p>
        <grow-price part="price"></grow-price>
      </div>${action}
    </div>`,
      `
      .surface{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px}
      .summary{min-width:0;flex:1 1 90px}
      p{margin-bottom:2px;font-variant-numeric:tabular-nums}
      grow-price{display:flex;gap:0 8px;--grow-price-size:20px}
      button{flex:0 1 auto;min-width:76px;padding-inline:13px}
    `
    )
    this._button.addEventListener('click', () => this.checkout())
  }
  get count() {
    return this.hasAttribute('count') ? Math.floor(amount(this.getAttribute('count')) ?? 0) : 1
  }
  set count(value) {
    setAttr(this, 'count', value)
  }
  get _unavailable() {
    return this.disabled || !this.count || this.amount == null
  }
  _sync() {
    syncPrice(this)
    setText(this._root.querySelector('p'), msg(this, '合计 · {} 件', this.count))
    this._buttonState(this.label || msg(this, '去结算'), this._unavailable)
  }
  checkout() {
    if (this._unavailable || this.loading) return false
    return emit(this, 'checkout', { count: this.count, amount: this.amount, currency: currencyCode(this) })
  }
}
properties(GrowCartBar, ['label'])
define('grow-cart-bar', GrowCartBar)

export class GrowAddressCard extends Commerce {
  static observedAttributes = ['recipient', 'phone', 'address', 'label', 'editable', 'disabled']
  constructor() {
    super(
      `<article part="card" class="surface">
      <div class="details">
        <div class="contact">
          <strong part="recipient"></strong><bdi class="muted" part="phone" dir="ltr"></bdi>
          <span part="label" hidden></span>
        </div>
        <p part="address"></p>
      </div>
      <button part="edit" type="button" aria-label="编辑收货地址">
        ${svg(edit, 19)}
      </button>
    </article>`,
      `
      article{display:flex;align-items:center;gap:10px}
      .details{min-width:0;flex:1}
      .contact{display:flex;align-items:baseline;gap:5px 10px;flex-wrap:wrap}
      .contact>*{min-width:0}
      strong{font-size:16px;font-weight:620}
      bdi{font-variant-numeric:tabular-nums}
      [part=label]{color:var(--grow-focus);background:color-mix(in srgb,var(--grow-active) 11%,transparent);
        border-radius:6px;font-size:12px;padding:2px 7px;align-self:center}
      p{margin-top:6px;line-height:1.6;white-space:pre-line}
      button{color:var(--grow-muted);margin-inline-end:-7px}
    `
    )
    this._edit = this._root.querySelector('button')
    this._edit.addEventListener('click', () => {
      if (this.editable && !this.disabled) emit(this, 'edit')
    })
  }
  _sync() {
    for (const key of ['recipient', 'phone', 'address', 'label']) {
      caption(this._root.querySelector('[part=' + key + ']'), this[key])
    }
    this._edit.hidden = !this.editable
    this._edit.disabled = this.disabled
  }
  focus(options) {
    if (this.editable) this._edit.focus(options)
  }
}
properties(GrowAddressCard, ['recipient', 'phone', 'address', 'label'], ['editable', 'disabled'])
define('grow-address-card', GrowAddressCard)

export class GrowOrderStatus extends Commerce {
  static observedAttributes = ['current', 'steps', 'label']
  _rows = []
  constructor() {
    super(
      `<ol part="list"></ol>
      <p part="empty" class="muted">暂无进度</p>
      <span class="sr" role="status"></span>`,
      `
      ol{margin:0;padding:0;list-style:none}
      li{list-style:none;position:relative;padding-inline-start:32px}
      li:not(:last-child){padding-block-end:18px}
      li:not(:last-child)::before{content:"";position:absolute;width:1px;inset-inline-start:9.5px;
        top:20px;bottom:0;background:var(--grow-line)}
      li[data-state=done]:not(:last-child)::before{background:var(--grow-active)}
      [part=marker]{display:grid;place-items:center;position:absolute;top:1px;inset-inline-start:0;
        width:20px;height:20px;border:1px solid var(--grow-border);border-radius:50%;background:var(--grow-surface);
        transition:background-color var(--grow-time-color),border-color var(--grow-time-color)}
      [part=marker] svg{width:15px;height:15px;opacity:0;transform:scale(.65);
        transition:opacity var(--grow-time-press),transform var(--grow-time-move) var(--grow-spring)}
      [data-state=done] [part=marker]{background:var(--grow-accent);border-color:var(--grow-active);color:var(--grow-on-accent)}
      [data-state=done] svg{opacity:1;transform:scale(1)}
      [data-state=current] [part=marker]{border:2px solid var(--grow-active);box-shadow:0 0 0 3px color-mix(in srgb,var(--grow-accent) 16%,transparent)}
      [data-state=current] [part=marker]::after{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--grow-active)}
      h3{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;font-size:14px}
      [data-state=pending] h3{color:var(--grow-muted);font-weight:500}
      [part=time]{font-weight:400;font-variant-numeric:tabular-nums;margin-inline-start:auto}
      [part=description]{margin-top:4px;line-height:1.6}
      @media(forced-colors:active){
        [data-state=current] [part=marker]{outline:2px solid Highlight}
        [part=marker]{border-color:ButtonText}
      }
    `
    )
    this._list = this._root.querySelector('ol')
  }
  attributeChangedCallback(key, old, value) {
    if (key === 'steps') this.steps = value
    else super.attributeChangedCallback(key, old, value)
  }
  get steps() {
    return this._rows.map((step) => ({ ...step }))
  }
  set steps(raw) {
    const items = arrayValue(raw)
    this._rows = items?.every((step) => validName(step?.title))
      ? items.map((step) => ({
          title: step.title,
          time: String(step.time ?? ''),
          description: String(step.description ?? '')
        }))
      : []
    const nodes = this._rows.map((step) => {
      const row = document.createElement('li')
      row.part.add('step')
      row.innerHTML = `<span aria-hidden="true" part="marker">${svg(check, 19)}</span>
        <h3><span class="sr"></span><span part="title"></span><span class="muted" part="time"></span></h3>
        <p class="muted" part="description"></p>`
      for (const key of ['title', 'time', 'description'])
        caption(row.querySelector('[part=' + key + ']'), step[key])
      return row
    })
    this._list.replaceChildren(...nodes)
    this._sync()
  }
  get current() {
    const last = this._rows.length - 1
    const value = this.hasAttribute('current') ? Number(this.getAttribute('current')) : last
    return Number.isInteger(value) ? Math.min(last, Math.max(-1, value)) : last
  }
  set current(value) {
    setAttr(this, 'current', value)
  }
  _sync() {
    const current = this.current
    this._list.setAttribute('aria-label', this.label || msg(this, '订单进度'))
    this._list.hidden = !this._rows.length
    this._root.querySelector('[part=empty]').hidden = !!this._rows.length
    Array.from(this._list.children).forEach((row, i) => {
      const state = i === current ? 'current' : i < current ? 'done' : 'pending'
      row.dataset.state = state
      setAttr(row, 'aria-current', i === current ? 'step' : null)
      setText(
        row.querySelector('.sr'),
        msg(this, { current: '当前步骤，', done: '已完成，', pending: '待处理，' }[state])
      )
    })
    setText(
      this._root.querySelector('[role=status]'),
      current >= 0 ? msg(this, '当前进度，') + this._rows[current].title : ''
    )
  }
}
properties(GrowOrderStatus, ['label'])
define('grow-order-status', GrowOrderStatus)
