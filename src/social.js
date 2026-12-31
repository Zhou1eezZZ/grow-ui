import { tween } from '../motion/src/physics.js'
import { svg, setIcon } from '../icons/internal.js'
import { heart, close, down, chevron, check } from '../icons/paths/core.js'
import { bookmark, person, photo } from '../icons/paths/more.js'
import {
  playMotion,
  define,
  emit,
  mount,
  layoutParent,
  reduced,
  bindLanguage,
  message as msg,
  inheritedLocale
} from './core.js'

const base = `
  :host{display:block;min-width:0;max-width:100%;color:var(--grow-fg);font-size:var(--grow-type-label);
    line-height:1.5;overflow-wrap:anywhere}
  button,a{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;padding:0;
    cursor:pointer;background:none;color:inherit;text-decoration:none;touch-action:manipulation;
    min-width:44px;min-height:44px;border-radius:var(--grow-radius-control);
    transition:color var(--grow-time-color),background-color var(--grow-time-color)}
  button:focus-visible,a:focus-visible{outline-offset:-2px}
  button:disabled,[aria-disabled=true]{cursor:not-allowed;opacity:.52}
  svg{display:block;flex:none;pointer-events:none}
  @media(hover:hover){button:enabled:hover,a[href]:hover{background-color:var(--grow-soft)}}
  @media(forced-colors:active){button{border:1px solid ButtonText}}
`
const reflect = (Type, strings = [], flags = []) => {
  for (const key of [...strings, ...flags]) {
    const boolean = flags.includes(key)
    Object.defineProperty(Type.prototype, key, {
      get() {
        return boolean ? this.hasAttribute(key) : (this.getAttribute(key) ?? '')
      },
      set(v) {
        if (boolean) this.toggleAttribute(key, !!v)
        else if (v == null) this.removeAttribute(key)
        else this.setAttribute(key, v)
      }
    })
  }
}
function number(el, key, fallback, min, max) {
  const text = el.getAttribute(key)
  return text?.trim() && Number.isFinite(+text) ? Math.max(min, Math.min(+text, max)) : fallback
}
function request(el, type, detail) {
  return el.dispatchEvent(new CustomEvent(type, { detail, cancelable: true, bubbles: true, composed: true }))
}
class Component extends HTMLElement {
  connectedCallback() {
    bindLanguage(this, () => this.sync())
    this.sync()
  }
  attributeChangedCallback(name) {
    if (this.isConnected) this.sync(name)
  }
  disconnectedCallback() {
    bindLanguage(this)
  }
}

// Build a fresh request for a changed source. Detached or superseded images
// cannot update the new request's UI even if their load completes later.
class Asset extends Component {
  #image
  #url
  #retry = 0
  #state = 'empty'
  get state() {
    return this.#state
  }
  get image() {
    return this.#image
  }
  load(force = false) {
    const url = this.src.trim()
    if (!force && url === this.#url) return
    this.#url = url
    if (this.#image) {
      this.#image.onload = this.#image.onerror = null
      this.#image.remove()
      this.#image = null
    }
    this.#state = url ? 'loading' : 'empty'
    this.present()
    if (!url) return
    const image = (this.#image = document.createElement('img'))
    image.part.add('image')
    image.alt = ''
    image.decoding = 'async'
    if (this.getAttribute('loading') === 'lazy') image.loading = 'lazy'
    const settle = (ok) => {
      if (this.#image !== image) return
      this.#state = ok ? 'ready' : 'error'
      this.present()
      emit(this, ok ? 'load' : 'error', { src: url })
    }
    image.onload = () => settle(true)
    image.onerror = () => settle(false)
    this.shadowRoot.querySelector('[part=frame]').append(image)
    // Firefox can keep a failed decode even after the node is replaced.
    // A fragment gives the renderer a fresh key without changing the HTTP
    // request (in particular a signed query). Preserve existing SVG fragments.
    const fresh = force && !url.includes('#') && !/^(?:blob|data):/i.test(url)
    image.src = fresh ? url + '#grow-retry-' + ++this.#retry : url
  }
  disconnectedCallback() {
    bindLanguage(this)
    if (this.#state === 'loading') {
      this.#image.onload = this.#image.onerror = null
      this.#image.remove()
      this.#image = this.#url = null
      this.#state = 'empty'
    }
  }
}
reflect(Asset, ['src'])

const statuses = { online: '在线', away: '离开', busy: '忙碌', offline: '离线' }
const palettes = ['mint', 'peach', 'blue', 'lilac']
let segmenter
function initials(name) {
  if (!name) return ''
  if (Intl.Segmenter) segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  const chars = (s) => (segmenter ? Array.from(segmenter.segment(s), (p) => p.segment) : Array.from(s))
  const words = name.split(/\s+/)
  if (words.length > 1) return (chars(words[0])[0] + chars(words.at(-1))[0]).toLocaleUpperCase()
  const letters = chars(name)
  return /[\u3400-\u9fff]/u.test(name) ? letters.slice(-2).join('') : letters[0].toLocaleUpperCase()
}

export class GrowAvatar extends Asset {
  static observedAttributes = ['name', 'src', 'color', 'status', 'aria-label', 'size', 'decorative']
  constructor() {
    super()
    mount(
      this,
      `<span part="base"><span part="frame"><span part="initials"></span>
      ${svg(person)}</span>
      <span part="status" aria-hidden="true"></span></span>`,
      base +
        `
      :host{display:inline-flex;vertical-align:middle;flex:none}
      [part=base]{--s:var(--grow-avatar-size,var(--own-size));position:relative;display:inline-grid;
        width:var(--s);height:var(--s);max-width:100%;border-radius:50%}
      [part=frame]{overflow:hidden;display:grid;place-items:center;position:relative;border-radius:inherit;
        --tint:var(--grow-accent);color:var(--grow-fg);
        background:linear-gradient(145deg,#ffffff19,transparent),color-mix(in srgb,var(--tint) 32%,var(--grow-surface));
        box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--grow-fg) 8%,transparent)}
      [data-color=blue] [part=frame]{--tint:#648ef4}
      [data-color=peach] [part=frame]{--tint:#f99859}
      [data-color=lilac] [part=frame]{--tint:#ab88f5}
      :host([square]) [part=base]{border-radius:29%}
      [part=initials]{font-size:calc(var(--s)*.34);font-weight:600;line-height:1;white-space:nowrap}
      [part=initials]:empty{display:none}
      [part=initials]:not(:empty)+svg{display:none}
      svg{width:56%;height:56%;color:var(--grow-muted)}
      img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity var(--grow-time-color)}
      [data-ready] img{opacity:1}
      [data-ready] [part=initials],[data-ready] svg{visibility:hidden}
      [part=status]{position:absolute;inset-inline-end:1%;bottom:1%;border:2px solid var(--grow-surface);
        border-radius:50%;width:clamp(10px,28%,26px);aspect-ratio:1;display:grid;place-items:center;
        background:var(--grow-active);color:var(--grow-surface)}
      :host([status=busy]) [part=status]{background:var(--grow-danger)}
      :host([status=busy]) [part=status]:after{content:'';width:65%;height:2px;background:currentColor}
      :host([status=offline]) [part=status]{background:var(--grow-surface);box-shadow:inset 0 0 0 2px var(--grow-border)}
      :host([status=away]) [part=status]{background:var(--grow-muted)}
      :host([status=away]) [part=status]:after{content:'';width:66%;height:66%;border-radius:50%;
        transform:translate(-16%,-16%);background:currentColor}
      @media(forced-colors:active){[part=frame]{border:1px solid CanvasText}[part=status]{outline:1px solid CanvasText}}
    `
    )
  }
  get size() {
    return number(this, 'size', 44, 20, 180)
  }
  set size(v) {
    this.setAttribute('size', v)
  }
  sync() {
    const name = this.name.trim()
    const text = initials(name)
    const group = this.shadowRoot.querySelector('[part=base]')
    const status = Object.hasOwn(statuses, this.status) ? msg(this, statuses[this.status]) : ''
    const index = Array.from(name).reduce((sum, ch) => sum + ch.codePointAt(0), 0) % palettes.length
    group.dataset.color = palettes.includes(this.color) ? this.color : palettes[index]
    group.style.setProperty('--own-size', this.size + 'px')
    group.setAttribute('role', 'img')
    group.setAttribute('aria-hidden', String(this.decorative))
    group.setAttribute(
      'aria-label',
      (this.getAttribute('aria-label') || name || msg(this, '头像')) +
        (status ? msg(this, '，') + status : '')
    )
    group.querySelector('[part=initials]').textContent = text
    group.querySelector('[part=status]').hidden = !status
    this.load()
  }
  present() {
    this.shadowRoot.querySelector('[part=base]').toggleAttribute('data-ready', this.state === 'ready')
  }
}
reflect(GrowAvatar, ['name', 'color', 'status'], ['square', 'decorative'])
define('grow-avatar', GrowAvatar)

export class GrowAvatarGroup extends Component {
  static observedAttributes = ['max', 'label', 'aria-label', 'expanded', 'size']
  #observer = new MutationObserver(() => this.sync())
  #button
  #list
  constructor() {
    super()
    const root = mount(
      this,
      `<div role="group" part="base">
      <div part="faces"><slot></slot><button part="more" dir="ltr" type="button" aria-controls="names"></button></div>
      <ul part="list" id="names" hidden></ul>
    </div>`,
      base +
        `
      :host{display:inline-flex;vertical-align:middle}
      [part=base]{min-width:0;max-width:100%}
      [part=faces]{display:flex;flex-wrap:wrap;align-items:center;row-gap:6px}
      ::slotted(grow-avatar){outline:2px solid var(--grow-surface);outline-offset:-1px;border-radius:50%;
        position:relative;margin-inline-end:calc(-.15*var(--grow-avatar-size))}
      ::slotted(grow-avatar[square]){border-radius:29%}
      ::slotted(grow-avatar[data-grow-extra]){display:none!important}
      [part=faces]{padding-inline-end:calc(.15*var(--grow-avatar-size))}
      [part=more]{position:relative;border-radius:50%;background:var(--grow-soft);font-weight:600;
        box-shadow:0 0 0 1px var(--grow-surface);color:var(--grow-fg);font-variant-numeric:tabular-nums;
        min-width:max(44px,var(--grow-avatar-size));min-height:max(44px,var(--grow-avatar-size));padding:4px}
      [part=more][aria-expanded=true]{color:var(--grow-on-accent);background:var(--grow-accent)}
      ul{list-style:none;max-height:190px;overflow:auto;margin:12px 0 0;padding:8px 14px;
        border-radius:var(--grow-radius-control);border:1px solid var(--grow-line);background:var(--grow-surface)}
      li{padding:6px 0}
      li+li{border-top:1px solid var(--grow-line)}
    `
    )
    this.#button = root.querySelector('button')
    this.#list = root.querySelector('ul')
    this.#button.onclick = () => this.#toggle()
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.expanded) {
        e.preventDefault()
        e.stopPropagation()
        this.#toggle()
        this.#button.focus()
      }
    })
  }
  get avatars() {
    return Array.from(this.children).filter((el) => el.localName === 'grow-avatar' && !el.hidden)
  }
  get max() {
    return Math.floor(number(this, 'max', 3, 1, 100))
  }
  set max(v) {
    this.setAttribute('max', v)
  }
  get size() {
    return number(this, 'size', 44, 24, 120)
  }
  set size(v) {
    this.setAttribute('size', v)
  }
  get hiddenCount() {
    return Math.max(0, this.avatars.length - this.max)
  }
  connectedCallback() {
    super.connectedCallback()
    this.#observer.observe(this, {
      childList: true,
      attributes: true,
      subtree: true,
      attributeFilter: ['name', 'aria-label', 'status', 'hidden']
    })
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#observer.disconnect()
  }
  #toggle() {
    this.expanded = !this.expanded
    emit(this, 'toggle', { expanded: this.expanded, hiddenCount: this.hiddenCount })
  }
  sync() {
    const items = this.avatars
    const max = this.max,
      count = Math.max(0, items.length - max)
    const group = this.shadowRoot.querySelector('[part=base]')
    group.style.setProperty('--grow-avatar-size', this.size + 'px')
    group.setAttribute('aria-label', this.label || this.getAttribute('aria-label') || msg(this, '成员'))
    items.forEach((el, index) => el.toggleAttribute('data-grow-extra', index >= max))
    this.#button.hidden = !count
    this.#button.textContent = '+' + count
    this.#button.setAttribute(
      'aria-label',
      msg(this, this.expanded ? '收起其余 {} 位成员' : '展开其余 {} 位成员', count) + ' +' + count
    )
    this.#button.setAttribute('aria-expanded', String(this.expanded && !!count))
    this.#list.hidden = !this.expanded || !count
    this.#list.tabIndex = this.#list.hidden ? -1 : 0
    this.#list.replaceChildren()
    if (this.#list.hidden) return
    for (const item of items.slice(max)) {
      const li = document.createElement('li')
      const state = item.getAttribute('status')
      li.textContent =
        (item.getAttribute('name') || item.getAttribute('aria-label') || msg(this, '未命名成员')) +
        (Object.hasOwn(statuses, state) ? ' · ' + msg(this, statuses[state]) : '')
      this.#list.append(li)
    }
  }
}
reflect(GrowAvatarGroup, ['label'], ['expanded'])
define('grow-avatar-group', GrowAvatarGroup)

const numberTimes = {
  auto: 380,
  count: 1200,
  roll: 700,
  slide: 380,
  pop: 420,
  morph: 460,
  flip: 560,
  none: 0
}

export class GrowNumber extends Component {
  static observedAttributes = [
    'value',
    'locale',
    'digits',
    'compact',
    'duration',
    'min-digits',
    'quiet',
    'effect'
  ]
  #box
  #actual
  #face
  #formatter
  #formatted = ''
  #last = -Infinity
  #burst = 0
  #shown = 0
  #velocity = 0
  #frame
  #watch
  constructor() {
    super()
    const root = mount(
      this,
      `<slot name="prefix"></slot><span part="number"><span part="value" aria-atomic="true"></span><span part="motion" aria-hidden="true" hidden></span></span><slot name="suffix"></slot>`,
      `
      :host{display:inline-flex;align-items:baseline;vertical-align:baseline;font-variant-numeric:tabular-nums;
        direction:inherit;unicode-bidi:isolate}
      [part=number]{display:inline-block;position:relative;white-space:nowrap;text-align:end}
      [part=value]{display:inline-block}
      [part=motion]{position:absolute;inset:0;pointer-events:none;user-select:none}
      [part=motion]:before,[part=motion]:after{position:absolute;inset-inline-end:0;top:0}
      [part=motion]:before{content:attr(data-first);opacity:var(--first,1)}
      [part=motion]:after{content:attr(data-second);opacity:var(--second,0)}
      [data-running] [part=value]{opacity:0}
    `
    )
    this.#box = root.querySelector('[part=number]')
    this.#actual = root.querySelector('[part=value]')
    this.#face = root.querySelector('[part=motion]')
  }
  get value() {
    return number(this, 'value', 0, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)
  }
  set value(v) {
    this.setAttribute('value', v)
  }
  get digits() {
    return Math.floor(number(this, 'digits', 0, 0, 12))
  }
  set digits(v) {
    this.setAttribute('digits', v)
  }
  get effect() {
    const key = this.getAttribute('effect')
    return Object.hasOwn(numberTimes, key) ? key : 'auto'
  }
  set effect(key) {
    this.setAttribute('effect', key)
  }
  get duration() {
    const ms = numberTimes[this.effect]
    return ms && number(this, 'duration', ms, 0, 2400)
  }
  set duration(v) {
    this.setAttribute('duration', v)
  }
  get minDigits() {
    return Math.floor(number(this, 'min-digits', 0, 0, 24))
  }
  set minDigits(v) {
    this.setAttribute('min-digits', v)
  }
  get formatted() {
    return this.#formatted
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#finish()
  }
  #finish() {
    cancelAnimationFrame(this.#frame)
    this.#watch?.abort()
    this.#box.removeAttribute('data-running')
    this.#box.style.removeProperty('width')
    this.#face.hidden = true
    this.#face.replaceChildren()
    this.#velocity = 0
    this.#shown = this.value
  }
  sync(name) {
    const settings = {
      minimumFractionDigits: this.digits,
      maximumFractionDigits: this.digits,
      notation: this.compact ? 'compact' : 'standard'
    }
    if (!this.#formatter || name !== 'value') {
      try {
        this.#formatter = new Intl.NumberFormat(
          this.locale || inheritedLocale(this, this.ownerDocument.documentElement.lang || 'zh-CN'),
          settings
        )
      } catch {
        this.#formatter = new Intl.NumberFormat('zh-CN', settings)
      }
    }
    const format = this.#formatter
    const goal = this.value
    const to = format.format(goal)
    if (name === 'value' && to === this.#formatted) return
    const velocity = this.#velocity
    const start = this.#shown,
      from = format.format(start)
    const ms = this.duration,
      mode = this.effect
    const now = performance.now()
    this.#burst = name === 'value' && now - this.#last < 140 ? this.#burst + 1 : 0
    this.#last = name === 'value' ? now : -Infinity
    const rapid = this.#burst >= 3
    const custom = mode !== 'auto' && mode !== 'count'
    const carry = custom && this.#face.firstElementChild
    const animated =
      !rapid && name === 'value' && ms > 0 && !reduced() && !this.ownerDocument.hidden && this.offsetWidth > 0
    const width = () => parseFloat(getComputedStyle(this.#box).width)
    const before = animated ? width() : 0
    this.#finish()
    // Keep the final value as the only real text. The transient paint layer
    // does not contribute extra digits to selection, copying or live regions.
    this.#actual.setAttribute('aria-live', this.quiet || rapid ? 'off' : 'polite')
    this.#box.style.minWidth = this.minDigits + 'ch'
    this.#formatted = to
    this.#actual.textContent = to
    if (!animated || (from === to && !carry)) return
    const end = width()
    const unit = (n) => format.formatToParts(n).find((part) => part.type === 'compact')?.value
    const morph = this.compact && unit(start) !== unit(goal)
    const fine = mode === 'auto' && Math.abs(goal - start) <= 1.001 / 10 ** this.digits
    const face = this.#face
    this.#shown = start
    this.#box.setAttribute('data-running', '')
    face.hidden = false
    face.dataset.first = carry ? '' : from
    face.dataset.second = !custom && morph ? to : ''
    if (carry) face.append(carry)
    face.style.cssText = ''
    this.#watch = new AbortController()
    const signal = this.#watch.signal
    this.ownerDocument.addEventListener('visibilitychange', () => this.#finish(), { signal })
    matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', () => this.#finish(), { signal })
    let paint
    if (custom)
      import('./number-motion.js')
        .then(({ createDigits }) => {
          if (!signal.aborted) paint = createDigits(face, mode, format, start, goal, ms)
        })
        .catch(() => {
          if (!signal.aborted) this.#finish()
        })
    // A count must stay between its endpoints even during a rapid reversal.
    // Start an explicit report count with cubic deceleration. Further writes
    // preserve compatible incoming speed within the monotone tween's bounds.
    const initial = velocity || (mode === 'count' ? ((goal - start) * 3000) / ms : 0)
    const path = tween(start, goal, { duration: ms, velocity: morph ? 0 : initial })
    const began = performance.now()
    const tick = (now) => {
      const t = Math.max(0, Math.min(1, (now - began) / ms))
      if (t >= 1) {
        this.#finish()
        return
      }
      const sample = path.at(t * ms)
      this.#shown = sample.value
      this.#velocity = morph ? 0 : sample.velocity
      const progress = goal === start ? t : (sample.value - start) / (goal - start)
      if (before !== end) this.#box.style.width = before + (end - before) * progress + 'px'
      if (custom) {
        if (paint) paint(t, progress)
      } else if (morph) {
        face.style.setProperty('--first', 1 - t)
        face.style.setProperty('--second', t)
        this.#shown = t < 0.5 ? start : goal
      } else {
        const text = format.format(this.#shown)
        if (face.dataset.first !== text) face.dataset.first = text
        if (fine) face.style.transform = 'scale(' + (1 + 0.14 * Math.sin(Math.PI * t) * (1 - t)) + ')'
      }
      this.#frame = requestAnimationFrame(tick)
    }
    tick(began)
  }
}
reflect(GrowNumber, ['locale'], ['compact', 'quiet'])
define('grow-number', GrowNumber)

export class GrowFavorite extends Component {
  static observedAttributes = ['label', 'aria-label', 'checked', 'count', 'disabled', 'icon']
  #button
  #animation = []
  constructor() {
    super()
    const root = mount(
      this,
      `<button type="button" part="button">
      <span part="mark">${svg(heart)}${svg(heart)}</span><span part="label"></span>
      <grow-number part="count" aria-hidden="true" hidden quiet duration="340"></grow-number></button>`,
      base +
        `
      :host{display:inline-flex;vertical-align:middle}
      button{padding-inline:12px;font-weight:550;color:var(--grow-muted);border-radius:999px}
      button[aria-pressed=true]{color:var(--grow-fg)}
      [part=mark]{position:relative;flex:none;display:block;transition:scale var(--grow-time-press) var(--grow-ease)}
      button[aria-pressed=true] [part=mark]{color:var(--grow-danger)}
      :host([icon=bookmark]) button[aria-pressed=true] [part=mark]{color:var(--grow-active)}
      button[aria-pressed=true] svg:first-child{fill:currentColor}
      button[aria-pressed=true] svg:first-child path+path{stroke:var(--grow-surface)}
      svg+svg{position:absolute;inset:0;opacity:0}
      @media(prefers-reduced-motion:no-preference){button:enabled:active [part=mark]{scale:.9}}
      @media(forced-colors:active){button[aria-pressed=true]{outline:2px solid Highlight;outline-offset:-2px}}
    `
    )
    this.#button = root.querySelector('button')
    this.#button.onclick = () => {
      if (this.disabled) return
      const checked = !this.checked
      const count =
        this.count === null
          ? null
          : Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, this.count + (checked ? 1 : -1)))
      this.checked = checked
      if (count !== null) this.count = count
      this.#animate(checked)
      emit(this, 'change', { checked, count })
    }
  }
  get count() {
    const n = number(this, 'count', null, 0, Number.MAX_SAFE_INTEGER)
    return n === null ? null : Math.floor(n)
  }
  set count(v) {
    if (v == null) this.removeAttribute('count')
    else this.setAttribute('count', v)
  }
  focus(options) {
    this.#button.focus(options)
  }
  click() {
    this.#button.click()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#animation.forEach((a) => a.cancel())
  }
  #animate(checked) {
    const [mark, outline] = this.#button.querySelectorAll('svg')
    const start = getComputedStyle(mark).transform
    this.#animation.forEach((a) => a.cancel())
    this.#animation = []
    if (reduced() || !mark.animate) return
    this.#animation.push(
      playMotion(
        mark,
        [
          { transform: start },
          { transform: checked ? 'scale(1.3)' : 'scale(.86)', offset: 0.3 },
          { transform: checked ? 'scale(.96)' : 'scale(1.02)', offset: 0.72 },
          { transform: 'scale(1)' }
        ],
        { duration: checked ? 420 : 240, easing: 'ease-out' }
      )
    )
    if (checked) {
      const width = parseFloat(getComputedStyle(mark).strokeWidth)
      this.#animation.push(
        playMotion(
          outline,
          [
            { transform: 'scale(1)', opacity: 0.72, strokeWidth: width },
            { transform: 'scale(2.1)', opacity: 0, strokeWidth: width / 3 }
          ],
          { duration: 590, easing: 'ease-out' }
        )
      )
    }
  }
  sync() {
    const saved = this.icon === 'bookmark'
    this.#button.disabled = this.disabled
    this.#button.setAttribute('aria-pressed', String(this.checked))
    const label =
      this.label || this.getAttribute('aria-label') || (saved ? msg(this, '收藏') : msg(this, '喜欢'))
    for (const node of this.#button.querySelectorAll('svg')) setIcon(node, saved ? bookmark : heart)
    const text = this.#button.querySelector('[part=label]')
    text.textContent = this.label
    text.hidden = !this.label
    const count = this.#button.querySelector('grow-number')
    // A nested custom element cloned from a template may still be awaiting
    // upgrade. Attributes arrive safely without shadowing its value setter.
    if (this.count !== null) count.setAttribute('value', this.count)
    count.hidden = this.count === null
    let display
    if (!count.hidden) {
      try {
        display = this.count.toLocaleString(
          inheritedLocale(this, this.ownerDocument.documentElement.lang || 'zh-CN')
        )
      } catch {
        display = this.count.toLocaleString('zh-CN')
      }
    }
    this.#button.setAttribute('aria-label', count.hidden ? label : label + ' ' + display)
  }
}
reflect(GrowFavorite, ['label', 'icon'], ['checked', 'disabled'])
define('grow-favorite', GrowFavorite)

export class GrowChip extends Component {
  static observedAttributes = ['disabled', 'selectable', 'selected', 'removable', 'value', 'aria-label']
  #body
  #remove
  #text
  #observer = new MutationObserver(() => this.sync())
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="base"><slot></slot>
      <button part="remove" type="button">${svg(close)}</button></div>`,
      base +
        `
      :host{display:inline-flex;vertical-align:middle}
      [part=base]{display:flex;align-items:center;min-width:0;background:var(--grow-soft);
        border-radius:999px;box-shadow:inset 0 0 0 1px var(--grow-line);transition:background-color var(--grow-time-color)}
      [part=label]{display:inline-flex;min-width:0;align-items:center;gap:6px;line-height:1.45;padding:6px 14px}
      [part=base] button{border-radius:999px}
      /* On touch, the slotted label must hit its button, not the slot. */
      button[part=label] slot{pointer-events:none}
      [part=base] button:hover{background:color-mix(in srgb,var(--grow-fg) 6%,transparent)}
      :host([selected]) [part=base]{background:color-mix(in srgb,var(--grow-accent) 18%,var(--grow-surface));
        box-shadow:inset 0 0 0 1px var(--grow-active)}
      [part=label] svg{color:var(--grow-focus)}
      :host(:not([selected])) [part=label] svg{display:none}
      :host([removable]) [part=label]{padding-inline-end:3px}
      [part=remove]{color:var(--grow-muted)}
      [part=remove] svg{width:16px;height:16px}
      :host([disabled]) span{opacity:.55}
      @media(forced-colors:active){[part=base]{border:1px solid CanvasText}}
    `
    )
    this.#body = root.querySelector('div')
    this.#remove = root.querySelector('button')
    this.#remove.onclick = () => this.requestRemove()
    root.addEventListener('keydown', (e) => {
      if ((e.key === 'Backspace' || e.key === 'Delete') && this.removable && !e.repeat) {
        e.preventDefault()
        this.requestRemove()
      }
    })
  }
  get value() {
    return this.getAttribute('value') ?? this.textContent.trim()
  }
  set value(v) {
    this.setAttribute('value', v)
  }
  connectedCallback() {
    super.connectedCallback()
    this.#observer.observe(this, { subtree: true, characterData: true, childList: true })
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#observer.disconnect()
  }
  requestRemove() {
    if (!this.removable || this.disabled || !request(this, 'remove', { value: this.value })) return false
    const next = this.nextElementSibling ?? this.previousElementSibling
    const focus = !!this.shadowRoot.activeElement
    this.remove()
    if (focus) next?.focus()
    return true
  }
  focus(options) {
    ;(this.selectable ? this.#text : this.#remove).focus(options)
  }
  click() {
    if (this.selectable) this.#text.click()
  }
  sync() {
    const type = this.selectable ? 'button' : 'span'
    if (type !== this.#text?.localName) {
      const slot = this.#body.querySelector('slot')
      this.#text?.remove()
      this.#text = document.createElement(type)
      this.#text.part.add('label')
      this.#text.innerHTML = svg(check, 17)
      this.#text.append(slot)
      this.#body.prepend(this.#text)
      if (this.selectable) {
        this.#text.type = 'button'
        this.#text.onclick = () => {
          this.selected = !this.selected
          emit(this, 'change', { value: this.value, selected: this.selected })
        }
      }
    }
    const name = this.getAttribute('aria-label') || this.textContent.trim() || this.value
    if (this.selectable) {
      this.#text.disabled = this.disabled
      this.#text.setAttribute('aria-pressed', String(this.selected))
      this.#text.setAttribute('aria-label', name)
    }
    this.#remove.hidden = !this.removable
    this.#remove.disabled = this.disabled
    this.#remove.setAttribute('aria-label', msg(this, '移除{}', name))
  }
}
reflect(GrowChip, [], ['selectable', 'selected', 'removable', 'disabled'])
define('grow-chip', GrowChip)

const chatState = { sending: '发送中', sent: '已发送', read: '已读', failed: '发送失败' }
export class GrowChatBubble extends Component {
  static observedAttributes = ['mine', 'name', 'status', 'time', 'disabled']
  constructor() {
    super()
    const root = mount(
      this,
      `<div role="group" part="row">
      <slot name="avatar"></slot>
      <div part="body">
        <div part="message" dir="auto"><slot></slot></div>
        <div part="meta"><span part="time"></span><span part="status" role="status"></span>
        <button part="retry" type="button">重试</button></div>
      </div></div>`,
      base +
        `
      :host{width:100%;--join:6px;--outer:var(--grow-radius-panel)}
      [part=row]{display:flex;align-items:flex-start}
      :host([mine]) [part=row]{flex-direction:row-reverse}
      ::slotted([slot=avatar]){margin-inline-end:10px;flex:none}
      :host([mine]) ::slotted([slot=avatar]){margin-inline:10px 0}
      [part=body]{display:flex;align-items:flex-start;flex-direction:column;min-width:0;max-width:min(85%,46ch)}
      :host([mine]) [part=body]{align-items:flex-end}
      [part=message]{padding:10px 16px;line-height:1.6;border-radius:var(--outer);
        white-space:pre-line;max-width:100%;background:var(--grow-soft);color:var(--grow-fg)}
      :host([mine]) [part=message]{background:var(--grow-accent);color:var(--grow-on-accent)}
      :host(:not([mine]):is([position=middle],[position=first])) [part=message]{border-end-start-radius:var(--join)}
      :host(:not([mine]):is([position=middle],[position=last])) [part=message]{border-start-start-radius:var(--join)}
      :host([mine]:is([position=middle],[position=first])) [part=message]{border-end-end-radius:var(--join)}
      :host([mine]:is([position=middle],[position=last])) [part=message]{border-start-end-radius:var(--join)}
      [part=meta]{display:flex;max-width:100%;flex-wrap:wrap;align-items:center;gap:0 7px;
        margin:4px 4px 0;color:var(--grow-muted);font-size:var(--grow-type-small);font-variant-numeric:tabular-nums}
      :host([mine]) [part=meta]{justify-content:flex-end}
      :host([status=failed]) [part=status]{color:var(--grow-danger)}
      button{font-size:13px;color:var(--grow-focus);font-weight:600}
      :host([animated]) [part=message]{animation:arrive 260ms var(--grow-enter);transform-origin:0 100%}
      :host([mine][animated]) [part=message]{transform-origin:100% 100%}
      @keyframes arrive{from{opacity:0;transform:translateY(8px) scale(.96)}}
      @media(forced-colors:active){[part=message]{border:1px solid CanvasText}:host([mine]) [part=message]{border-width:2px}}
    `
    )
    root.querySelector('button').onclick = () => emit(this, 'retry')
  }
  sync() {
    const root = this.shadowRoot
    root
      .querySelector('[part=row]')
      .setAttribute('aria-label', this.name || (this.mine ? msg(this, '我') : msg(this, '对方')))
    const status = Object.hasOwn(chatState, this.status) ? msg(this, chatState[this.status]) : ''
    const state = root.querySelector('[part=status]')
    if (state.textContent !== status) state.textContent = status
    const time = root.querySelector('[part=time]')
    time.textContent = this.time
    time.hidden = !this.time
    root.querySelector('[part=meta]').hidden = !status && !this.time
    const retry = root.querySelector('[part=retry]')
    retry.hidden = this.status !== 'failed'
    retry.disabled = this.disabled
  }
}
reflect(GrowChatBubble, ['name', 'status', 'time', 'position'], ['mine', 'disabled', 'animated'])
define('grow-chat-bubble', GrowChatBubble)

let typingObserver
function typingVisibility(entries) {
  for (const { target, isIntersecting } of entries)
    target.shadowRoot.querySelector('[part=dots]').toggleAttribute('data-idle', !isIntersecting)
}
export class GrowTyping extends Component {
  static observedAttributes = ['label', 'aria-label', 'dots']
  constructor() {
    super()
    mount(
      this,
      `<span role="status"><span part="dots" aria-hidden="true"></span><span part="label"></span></span>`,
      base +
        `
      :host{display:inline-flex;vertical-align:middle;color:var(--grow-muted);font-size:13px}
      [role=status]{display:flex;align-items:center;gap:9px}
      [part=label][data-silent]{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
      [part=dots]{display:grid;grid-template-columns:repeat(5,3px);gap:2px;color:var(--grow-active);align-items:center}
      :host([dots]) [part=dots]{grid-template-columns:repeat(3,5px);gap:4px}
      i{aspect-ratio:1;background:currentColor;border-radius:50%;opacity:.7;animation:pulse 1.25s ease-in-out infinite}
      [data-idle] i,:host([paused]) i{animation-play-state:paused}
      @keyframes pulse{0%,80%,100%{transform:scale(.7);opacity:.32}28%{transform:scale(1.18);opacity:1}}
      @media(forced-colors:active){i{background:CanvasText}}
    `
    )
  }
  connectedCallback() {
    super.connectedCallback()
    typingObserver ??= new IntersectionObserver(typingVisibility)
    typingObserver.observe(this)
  }
  disconnectedCallback() {
    bindLanguage(this)
    typingObserver.unobserve(this)
  }
  sync() {
    const root = this.shadowRoot
    const label = root.querySelector('[part=label]')
    label.textContent = this.label || this.getAttribute('aria-label') || msg(this, '对方正在输入')
    label.toggleAttribute('data-silent', !this.label)
    const grid = root.querySelector('[part=dots]'),
      count = this.dots ? 3 : 25
    if (grid.childElementCount === count) return
    grid.replaceChildren()
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('i')
      const delay = this.dots ? i : Math.hypot((i % 5) - 2, Math.floor(i / 5) - 2)
      dot.style.animationDelay = delay * 0.14 - 0.75 + 's'
      grid.append(dot)
    }
  }
}
reflect(GrowTyping, ['label'], ['paused', 'dots'])
define('grow-typing', GrowTyping)

function readingPosition(el) {
  const page = el.ownerDocument.scrollingElement
  const containers = []
  const offset = (node) =>
    el.getBoundingClientRect().top - (node === page ? 0 : node.getBoundingClientRect().top)
  for (let node = layoutParent(el); node; node = layoutParent(node)) {
    if (node === page || /auto|scroll|overlay/.test(getComputedStyle(node).overflowY))
      containers.push([node, offset(node)])
    if (node === page) break
  }
  // Restore from the inside out. A child may have grown since expansion,
  // so an old absolute scrollTop is not the position of this paragraph.
  return () => {
    for (const [node, top] of containers) {
      const delta = offset(node) - top
      if (delta < -0.5) node.scrollBy({ top: delta, behavior: 'instant' })
    }
  }
}

export class GrowReadMore extends Component {
  static observedAttributes = ['lines', 'expanded', 'more-label', 'less-label']
  #body
  #content
  #button
  #where
  #frame
  #observer = new ResizeObserver(() => this.#schedule())
  #changes = new MutationObserver(() => this.#schedule())
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="viewport" id="content"><div part="content"><slot></slot></div></div>
      <button part="toggle" type="button" aria-controls="content"><span></span>${svg(down)}</button>`,
      base +
        `
      :host{line-height:1.7;width:100%}
      [part=viewport]{overflow:hidden;overflow-anchor:none;transition:height var(--grow-time-spring) var(--grow-ease)}
      [part=content]{white-space:pre-line;display:flow-root}
      [data-short]{mask-image:linear-gradient(#000 55%,#0003)}
      button{margin-top:4px;width:100%;color:var(--grow-focus);font-weight:550}
      svg{width:16px;height:16px;transition:transform var(--grow-time-move) var(--grow-ease)}
      :host([expanded]) svg{transform:rotate(180deg)}
      @media(forced-colors:active){[data-short]{mask-image:none}}
    `
    )
    this.#body = root.querySelector('[part=viewport]')
    this.#content = root.querySelector('[part=content]')
    this.#button = root.querySelector('button')
    this.#button.onclick = () => {
      if (!this.expanded) this.#where = readingPosition(this)
      this.expanded = !this.expanded
      if (!this.expanded) {
        this.#where?.()
        this.#where = null
      }
      emit(this, 'toggle', { expanded: this.expanded })
    }
  }
  get lines() {
    return Math.floor(number(this, 'lines', 4, 1, 50))
  }
  set lines(v) {
    this.setAttribute('lines', v)
  }
  get collapsible() {
    return !this.#button.hidden
  }
  connectedCallback() {
    super.connectedCallback()
    this.#observer.observe(this.#content)
    this.#changes.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['tabindex', 'contenteditable']
    })
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#observer.disconnect()
    this.#changes.disconnect()
    cancelAnimationFrame(this.#frame)
    this.#where = null
  }
  #schedule() {
    cancelAnimationFrame(this.#frame)
    this.#frame = requestAnimationFrame(() => {
      if (this.isConnected) this.sync()
    })
  }
  sync() {
    const line = parseFloat(getComputedStyle(this.#content).lineHeight)
    const total = this.#content.scrollHeight
    const limit = Math.ceil(line * this.lines)
    // Do not clip an interactive control or cut a table row in half. This
    // component folds prose; structured/mixed sections use disclosures.
    const plain = !this.querySelector(':not(br,strong,em,b,i,span,code,small),[tabindex],[contenteditable]')
    const foldable = plain && total > limit + 1 && limit > 0
    const short = foldable && !this.expanded
    this.#body.style.height = foldable ? (short ? limit : total) + 'px' : 'auto'
    this.#body.toggleAttribute('data-short', short)
    this.#button.hidden = !foldable
    this.#button.setAttribute('aria-expanded', String(this.expanded))
    this.#button.querySelector('span').textContent = this.expanded
      ? this.getAttribute('less-label') || msg(this, '收起全文')
      : this.getAttribute('more-label') || msg(this, '展开全文')
  }
}
reflect(GrowReadMore, [], ['expanded'])
define('grow-read-more', GrowReadMore)

export class GrowImage extends Asset {
  static observedAttributes = ['src', 'alt', 'ratio', 'loading', 'fit']
  constructor() {
    super()
    const root = mount(
      this,
      `<div part="frame">
      <span part="placeholder" aria-hidden="true">${svg(photo)}</span>
      <div part="error" hidden><span role="status"></span>
        <button type="button" part="retry">重试</button></div>
    </div>`,
      base +
        `
      :host{width:100%}
      [part=frame]{position:relative;overflow:hidden;isolation:isolate;background:var(--grow-soft);
        border-radius:var(--grow-image-radius,var(--grow-radius-control))}
      img,[part=placeholder],[part=error]{position:absolute;inset:0;width:100%;height:100%}
      img{display:block;object-fit:cover;opacity:0;transition:opacity var(--grow-time-move) var(--grow-enter)}
      :host([fit=contain]) img{object-fit:contain}
      [data-ready] img{opacity:1}
      [part=placeholder]{display:grid;place-items:center;color:var(--grow-muted)}
      svg{width:26px;height:26px}
      [part=error]{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 12px;
        padding:4px 12px;overflow:auto;text-align:center}
      button{font-weight:550;color:var(--grow-focus)}
    `
    )
    root.querySelector('button').onclick = () => this.retry()
  }
  retry() {
    const src = this.src
    if (this.state !== 'error' || !request(this, 'retry', { src })) return false
    if (this.src === src) this.load(true)
    return true
  }
  sync() {
    const frame = this.shadowRoot.querySelector('[part=frame]')
    const match = this.ratio.trim().match(/^(\d+(?:\.\d+)?)(?:\s*[:/]\s*(\d+(?:\.\d+)?))?$/)
    const ratio = match ? Number(match[1]) / Number(match[2] ?? 1) : 0
    frame.style.aspectRatio = ratio > 0 && Number.isFinite(ratio) ? String(ratio) : '4 / 3'
    this.load()
    if (this.image) {
      this.image.alt = this.state === 'ready' ? this.alt : ''
      this.image.loading = this.loading === 'lazy' ? 'lazy' : 'eager'
    }
  }
  present() {
    const ready = this.state === 'ready',
      error = this.state === 'error'
    const root = this.shadowRoot
    const frame = root.querySelector('[part=frame]')
    frame.toggleAttribute('data-ready', ready)
    frame.setAttribute('aria-busy', String(this.state === 'loading'))
    root.querySelector('[part=placeholder]').hidden = ready || error
    root.querySelector('[part=error]').hidden = !error
    root.querySelector('[role=status]').textContent = error ? msg(this, '图片加载失败') : ''
    if (this.image) {
      this.image.alt = ready ? this.alt : ''
      this.image.hidden = error
    }
  }
}
reflect(GrowImage, ['alt', 'ratio', 'fit', 'loading'])
define('grow-image', GrowImage)

export class GrowCell extends Component {
  static observedAttributes = ['label', 'description', 'value', 'href', 'button', 'disabled', 'aria-label']
  #root
  #main
  #secondary
  #text
  #value
  #arrow
  #surface
  constructor() {
    super()
    this.#root = mount(
      this,
      `<div part="base">
      <slot name="leading"></slot>
      <span part="body"><span part="label"><slot></slot><span data-label></span></span><span part="description"></span></span>
      <span part="trailing"><slot name="trailing"></slot></span>
      <span part="arrow" aria-hidden="true">${svg(chevron)}</span>
    </div>`,
      base +
        `
      :host{width:100%}
      [part=base]{display:flex;width:100%;min-height:56px;align-items:center;justify-content:flex-start;
        text-align:start;gap:0;background:var(--grow-surface);border-radius:var(--grow-radius-control);
        padding:10px 14px;line-height:1.5}
      :is(button,a)[part=base] slot{pointer-events:none}
      [part=body]{flex:1;min-width:0}
      [part=label]{display:block;font-weight:550}
      [part=description]{display:block;font-size:13px;color:var(--grow-muted);margin-top:2px}
      [part=trailing]{margin-inline-start:12px;max-width:45%;min-width:0;display:flex;align-items:center;color:var(--grow-muted)}
      [part=arrow]{margin-inline-start:6px;color:var(--grow-muted)}
      ::slotted([slot=leading]){margin-inline-end:12px;flex:none}
      ::slotted([slot=trailing]){max-width:100%}
      svg{width:17px;height:17px}
      :host(:dir(rtl)) svg{transform:scaleX(-1)}
      @media(prefers-reduced-motion:no-preference){:is(button:enabled,a[href]):active [part=arrow]{transform:scale(.87)}}
    `
    )
    this.#surface = this.#root.querySelector('[part=base]')
    this.#main = this.#root.querySelector('[part=label] slot')
    this.#secondary = this.#root.querySelector('[part=description]')
    this.#text = this.#root.querySelector('[part=trailing]')
    this.#value = this.#text.querySelector('slot')
    this.#arrow = this.#root.querySelector('[part=arrow]')
    this.#value.addEventListener('slotchange', () => this.#trailing())
    this.addEventListener(
      'click',
      (e) => {
        if (this.#blocked) {
          e.preventDefault()
          e.stopImmediatePropagation()
        }
      },
      true
    )
  }
  get #allowed() {
    try {
      return ['http:', 'https:', 'mailto:', 'tel:'].includes(new URL(this.href, this.baseURI).protocol)
    } catch {
      return false
    }
  }
  get #blocked() {
    return this.disabled || (!!this.href && !this.#allowed)
  }
  #trailing() {
    this.#text.hidden = !this.value && !this.#value.assignedNodes().length
  }
  sync() {
    const tag = this.href ? 'a' : this.button ? 'button' : 'div'
    if (this.#surface.localName !== tag) {
      const el = document.createElement(tag)
      el.part.add('base')
      if (tag === 'button') el.type = 'button'
      el.append(...this.#surface.childNodes)
      this.#surface.replaceWith(el)
      this.#surface = el
    }
    const surface = this.#surface
    if (tag === 'a') {
      if (this.#blocked) {
        surface.removeAttribute('href')
        surface.setAttribute('role', 'link')
      } else {
        surface.setAttribute('href', this.href)
        surface.removeAttribute('role')
      }
    }
    if (tag === 'button') surface.disabled = this.disabled
    if (this.#blocked) surface.setAttribute('aria-disabled', 'true')
    else surface.removeAttribute('aria-disabled')
    const text = this.getAttribute('aria-label')
    if (text && tag !== 'div') surface.setAttribute('aria-label', text)
    else surface.removeAttribute('aria-label')
    this.#main.hidden = !!this.label
    this.#main.nextElementSibling.textContent = this.label
    this.#secondary.textContent = this.description
    this.#secondary.hidden = !this.description
    this.#value.textContent = this.value
    this.#trailing()
    this.#arrow.hidden = tag === 'div'
  }
  click() {
    if (!this.#blocked) this.#surface.click()
  }
  focus(options) {
    this.#surface.focus(options)
  }
}
reflect(GrowCell, ['label', 'description', 'value', 'href'], ['button', 'disabled'])
define('grow-cell', GrowCell)
