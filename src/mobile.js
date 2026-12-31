import { rubber } from '../motion/src/physics.js'
import { tracker } from '../motion/src/gesture.js'
import { svg, setIcon, dotStroke } from '../icons/internal.js'
import { chevron, pause, play, dots, replay, minus, plus, close } from '../icons/paths/core.js'
import { chevronLeft, arrowUp } from '../icons/paths/ui.js'
import { define, emit, mount, layoutParent, reduced, bindLanguage, message as msg } from './core.js'
import { GrowDialog } from './overlays.js'

const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const direction = (el) => (getComputedStyle(el).direction === 'rtl' ? -1 : 1)
const number = (el, name, fallback) => {
  const value = el.getAttribute(name)
  return value == null || !Number.isFinite(+value) ? fallback : Math.trunc(+value)
}
const indexOf = (el, count) => clamp(number(el, 'index', 0), 0, Math.max(0, count - 1))
const blocked = (item) =>
  item.hidden || item.matches(':disabled,[disabled],[loading],[aria-disabled=true],[inert]')
const valueOf = (item) => item.getAttribute('value') ?? item.getAttribute('href') ?? item.textContent.trim()
const itemAt = (event, items) => event.composedPath().find((el) => items.includes(el))
const controls = (slot) =>
  slot.assignedElements().filter((item) => item.matches('button,a[href],grow-button'))
const interactive = (event) =>
  event
    .composedPath()
    .some((el) =>
      el.matches?.(
        'input,textarea,select,button,grow-button,grow-slider,[contenteditable=true],[role=slider]'
      )
    )
const cancelable = (el, type, detail) =>
  el.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, cancelable: true, detail }))
const shift = (el, axis) => {
  const value = getComputedStyle(el).transform
  if (value === 'none') return 0
  const matrix = new DOMMatrixReadOnly(value)
  return axis === 'x' ? matrix.m41 : matrix.m42
}
const paths = {
  next: chevron,
  previous: chevronLeft,
  back: arrowUp,
  pause,
  dots,
  refresh: replay,
  minus,
  plus,
  close
}
const icon = (name) => svg(paths[name])
const control = (name, label) =>
  `<button type="button" part="${name}" aria-label="${label}" title="${label}">${icon(name)}</button>`
const base = `
  :host{display:block;min-inline-size:0;max-inline-size:100%;color:var(--grow-fg);font-size:14px;line-height:1.45}
  button{display:inline-flex;align-items:center;justify-content:center;border:0;padding:0;cursor:pointer;gap:8px;
    min-inline-size:44px;min-block-size:44px;border-radius:var(--grow-radius-control);color:var(--grow-fg);
    font-weight:570;background:transparent;touch-action:manipulation;
    transition:background-color var(--grow-time-color),transform var(--grow-time-press) var(--grow-ease)}
  button:focus-visible,[tabindex]:focus-visible{outline-offset:-3px}
  button:disabled,button[aria-disabled=true]{cursor:default;opacity:.55}
  @media(hover:hover){button:not(:disabled):not([aria-disabled=true]):hover{background:var(--grow-soft)}}
  button:not(:disabled):active{transform:translateY(1px)}
  @media(prefers-reduced-motion:reduce){button:active{transform:none!important}}
  svg{display:block;flex:none;pointer-events:none}
  [part=next]:dir(rtl) svg,[part=previous]:dir(rtl) svg{transform:scaleX(-1)}
  [data-drag]{transition:none!important;cursor:grabbing!important;user-select:none}
  .sr{position:absolute;overflow:hidden;clip-path:inset(50%);inline-size:1px;block-size:1px;white-space:nowrap}
  @media(forced-colors:active){button{border:1px solid ButtonText}button:disabled{color:GrayText}}
`

// Do not capture a pointer until the intended axis is clear. A vertical pull
// uses cancelable touch events solely on its own surface so normal page scrolling
// and pinch zoom remain native everywhere else.
function gesture(node, spec) {
  let reset,
    suppress = false
  const cancel = () => reset?.(true)
  function begin(event, touch) {
    if (event.defaultPrevented || spec.canStart?.(event) === false) return
    const source = touch ? event.touches[0] : event
    const id = touch ? source.identifier : source.pointerId
    const doc = node.ownerDocument
    const listeners = new AbortController()
    const options = { signal: listeners.signal, capture: true }
    const axis = typeof spec.axis === 'function' ? spec.axis() : spec.axis
    const horizontal = axis === 'x'
    const samples = tracker(90)
    samples.push(0, event.timeStamp)
    let started = false,
      movement = 0
    const x = source.clientX,
      y = source.clientY
    function finish(aborted, e) {
      if (e && !touch && e.pointerId !== id) return
      const release =
        touch && e && !aborted
          ? Array.from(e.changedTouches ?? []).find((point) => point.identifier === id)
          : e
      if (touch && !aborted && e?.changedTouches?.length && !release) return
      listeners.abort()
      reset = undefined
      if (!touch && node.hasPointerCapture(id)) node.releasePointerCapture(id)
      if (!started) return
      suppress = true
      // A fast lift can carry the last coordinate without another move event.
      // The tracker uses px/s and the component projections below use px/ms.
      if (release && !aborted) movement = horizontal ? release.clientX - x : release.clientY - y
      const speed = e && !aborted ? clamp(samples.push(movement, e.timeStamp) / 1000, -2.5, 2.5) : 0
      spec.end(movement, speed, aborted)
    }
    function move(e) {
      if (touch && (e.touches.length !== 1 || !e.cancelable)) return finish(true)
      const point = touch ? e.touches[0] : e
      if ((touch ? point.identifier : point.pointerId) !== id) return
      const dx = point.clientX - x,
        dy = point.clientY - y
      const delta = horizontal ? dx : dy
      if (!started) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
        if (Math.abs(delta) <= Math.abs(horizontal ? dy : dx) || (spec.pull && dy < 0)) return finish(true)
        if (spec.start?.() === false) return finish(true)
        started = true
        if (!touch) {
          try {
            node.setPointerCapture(id)
          } catch {
            /* A synthetic pointer has no capture target. */
          }
        }
      }
      if (e.cancelable) e.preventDefault()
      samples.push(delta, e.timeStamp)
      movement = delta
      spec.move(delta)
    }
    reset = finish
    const surface = touch ? node : doc
    surface.addEventListener(touch ? 'touchmove' : 'pointermove', move, { ...options, passive: false })
    surface.addEventListener(touch ? 'touchend' : 'pointerup', (e) => finish(false, e), options)
    surface.addEventListener(touch ? 'touchcancel' : 'pointercancel', (e) => finish(true, e), options)
    if (!touch)
      node.addEventListener(
        'lostpointercapture',
        (e) => {
          if (e.target === node) finish(true, e)
        },
        options
      )
    doc.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && started) {
          e.preventDefault()
          e.stopPropagation()
          finish(true)
        }
      },
      options
    )
    doc.defaultView.addEventListener('blur', cancel, { signal: listeners.signal })
  }
  node.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && spec.pull) return
    if (e.isPrimary === false) return cancel()
    if (e.button !== 0) return
    cancel()
    suppress = false
    begin(e, false)
  })
  if (spec.pull)
    node.addEventListener(
      'touchstart',
      (e) => {
        cancel()
        suppress = false
        if (e.touches.length === 1) begin(e, true)
      },
      { passive: true }
    )
  node.addEventListener(
    'click',
    (e) => {
      if (suppress && e.detail) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      suppress = false
    },
    true
  )
  node.addEventListener('dragstart', (e) => {
    if (reset) e.preventDefault()
  })
  return cancel
}

export class GrowCarousel extends HTMLElement {
  static observedAttributes = ['index', 'autoplay', 'interval', 'paused', 'label', 'dir']
  #track
  #dots
  #status
  #toggle
  #slides = []
  #inert = new WeakMap()
  #timer
  #visible = false
  #hover = false
  #dragging = false
  #abort
  #stop
  #media = matchMedia('(prefers-reduced-motion: reduce)')
  #watch = new IntersectionObserver((entries) => {
    this.#visible = entries.at(-1).isIntersecting
    this.#schedule()
  })
  constructor() {
    super()
    const r = mount(
      this,
      `
      <div role="region" aria-roledescription="轮播图">
        <div part="viewport" tabindex="0" role="group" aria-label="左右方向键切换">
          <div part="track"><slot></slot></div>
        </div>
        <div part="controls">${control('previous', '上一张')}<div part="dots"></div>${control('next', '下一张')}${control('pause', msg(this, '暂停轮播'))}</div>
        <span part="status" class="sr" aria-atomic="true"></span>
      </div>
    `,
      base +
        `
      [part=viewport]{overflow:clip;touch-action:pan-y pinch-zoom;border-radius:var(--grow-radius-panel);isolation:isolate}
      [part=track]{display:flex;align-items:stretch;transition:transform var(--grow-time-spring) var(--grow-ease);user-select:none;cursor:grab}
      [part=track][data-jump]{transition:none}
      [data-edge=first] slot::slotted(:first-child),[data-edge=last] slot::slotted(:last-child){
        position:relative;left:var(--wrap)
      }
      slot{display:contents}
      ::slotted(*){display:block;margin:0;flex:0 0 100%;inline-size:100%;min-inline-size:0;max-inline-size:100%;box-sizing:border-box;overflow-wrap:anywhere}
      ::slotted(img){aspect-ratio:var(--grow-carousel-ratio,16/10);object-fit:cover;block-size:auto;-webkit-user-drag:none}
      [part=controls],[part=dots]{display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
      [part=controls]{margin-block-start:4px;flex-wrap:wrap}
      [part=dots]{color:var(--grow-muted);min-inline-size:54px;gap:0;font-size:13px}
      [part=dot]{min-inline-size:28px;inline-size:28px;border-radius:8px}
      [part=dot]::before{content:'';inline-size:7px;block-size:7px;border-radius:9px;background:var(--grow-border);
        transition:width var(--grow-time-spring) var(--grow-spring),background-color var(--grow-time-color)}
      [part=dot][aria-current=true]::before{inline-size:20px;background:var(--grow-focus)}
      @media(forced-colors:active){[part=dot][aria-current=true]{border-width:3px;border-color:Highlight}}
    `
    )
    this.#track = r.querySelector('[part=track]')
    this.#dots = r.querySelector('[part=dots]')
    this.#status = r.querySelector('[part=status]')
    this.#toggle = r.querySelector('[part=pause]')
    const viewport = r.querySelector('[part=viewport]')
    this.#track.querySelector('slot').addEventListener('slotchange', () => this.#syncSlides())
    this.#track.addEventListener('transitionend', (e) => {
      if (e.target === this.#track && !this.#dragging) this.#track.removeAttribute('data-edge')
    })
    r.querySelector('[part=previous]').onclick = () => this.previous()
    r.querySelector('[part=next]').onclick = () => this.next()
    this.#toggle.onclick = () => (this.paused ? this.play() : this.pause())
    this.#dots.addEventListener('click', (e) => {
      const item = e.target.closest('button')
      if (item) this.goTo(+item.value)
    })
    r.querySelector('[role=region]').addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target !== viewport && !r.querySelector('[part=controls]').contains(e.target)) return
      const step = direction(this)
      const i = { ArrowLeft: this.index - step, ArrowRight: this.index + step, Home: 0, End: this.count - 1 }[
        e.key
      ]
      if (typeof i === 'number') {
        e.preventDefault()
        this.goTo(i)
      }
    })
    this.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        this.#hover = true
        this.#schedule()
      }
    })
    this.addEventListener('pointerleave', () => {
      this.#hover = false
      this.#schedule()
    })
    this.addEventListener('focusin', (e) => {
      if (this.autoplay && !e.composedPath().includes(this.#toggle)) this.pause()
    })
    let origin = 0,
      stride = 0,
      sign = 1
    this.#stop = gesture(viewport, {
      axis: 'x',
      canStart: (e) => this.count > 1 && !interactive(e),
      start: () => {
        this.#dragging = true
        this.#schedule()
        stride = viewport.clientWidth
        sign = direction(this)
        origin = shift(this.#track, 'x')
        this.#track.setAttribute('data-drag', '')
      },
      move: (dx) => {
        const x = (origin + clamp(dx, -stride, stride)) * sign
        if (x > 0) this.#edge('last')
        else if (x < -(this.count - 1) * stride) this.#edge('first')
        else this.#track.removeAttribute('data-edge')
        this.#track.style.transform = 'translateX(' + x * sign + 'px)'
      },
      end: (dx, speed, cancel) => {
        this.#dragging = false
        this.#track.removeAttribute('data-drag')
        const delta = (dx + speed * 95) * sign
        if (!cancel && Math.abs(delta) > stride * 0.22) this.goTo(this.index - Math.sign(delta))
        else this.#sync()
      }
    })
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    this.#abort = new AbortController()
    const options = { signal: this.#abort.signal }
    this.ownerDocument.addEventListener('visibilitychange', this.#schedule, options)
    this.#media.addEventListener('change', this.#sync, options)
    this.#watch.observe(this)
    this.#syncSlides()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#abort?.abort()
    this.#stop()
    this.#watch.disconnect()
    clearTimeout(this.#timer)
    this.#visible = this.#hover = false
    for (const slide of this.#slides) this.#release(slide)
    this.#slides = []
  }
  attributeChangedCallback(name, before, after) {
    if (!this.isConnected || before === after) return
    if (name === 'index' || name === 'dir') this.#stop()
    this.#sync()
  }
  get index() {
    return indexOf(this, this.count)
  }
  set index(v) {
    this.setAttribute('index', String(v))
  }
  get count() {
    return this.#slides.length
  }
  get label() {
    return this.getAttribute('label') ?? ''
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get autoplay() {
    return this.hasAttribute('autoplay')
  }
  set autoplay(v) {
    this.toggleAttribute('autoplay', !!v)
  }
  get interval() {
    return Math.max(1500, number(this, 'interval', 5000))
  }
  set interval(v) {
    this.setAttribute('interval', String(v))
  }
  get paused() {
    return this.hasAttribute('paused')
  }
  set paused(v) {
    this.toggleAttribute('paused', !!v)
  }
  play() {
    this.autoplay = true
    this.paused = false
    this.#schedule()
  }
  pause() {
    this.paused = true
  }
  next() {
    this.goTo(this.index + 1)
  }
  previous() {
    this.goTo(this.index - 1)
  }
  goTo(index) {
    this.#advance(index, false)
  }
  #advance(i, auto) {
    const n = this.count
    if (!n || !Number.isFinite(i)) return
    if (!auto && this.autoplay) this.pause()
    const next = ((Math.trunc(i) % n) + n) % n
    if (next === this.index) return this.#sync()
    const current = this.#slides[this.index]
    if (current?.matches(':focus-within'))
      this.shadowRoot.querySelector('[part=viewport]').focus({ preventScroll: true })
    const diff = next - this.index
    const wrap = Math.abs(diff) === n - 1 && (n > 2 || i < 0 || i >= n)
    const track = this.#track
    // Temporarily move just the far edge slide. Rebase the rail at the
    // current visual offset without cloning slides or their event listeners.
    if (wrap && !reduced()) {
      const pos = shift(track, 'x')
      const jump = (diff < 0 ? 1 : -1) * n * track.getBoundingClientRect().width * direction(this)
      this.#edge(diff < 0 ? 'last' : 'first')
      track.setAttribute('data-jump', '')
      track.style.transform = 'translateX(' + (pos + jump) + 'px)'
      void track.offsetWidth
    } else track.removeAttribute('data-edge')
    track.toggleAttribute('data-jump', !wrap && Math.abs(diff) > 1)
    this.index = next
    emit(this, 'change', { index: next, source: auto ? 'autoplay' : 'manual' })
  }
  #edge(side) {
    if (this.#track.dataset.edge === side) return
    this.#track.dataset.edge = side
    this.#track.style.setProperty(
      '--wrap',
      (side === 'first' ? 1 : -1) * direction(this) * this.count * 100 + '%'
    )
  }
  #release(slide) {
    if (this.#inert.has(slide)) slide.inert = this.#inert.get(slide)
    this.#inert.delete(slide)
  }
  #syncSlides() {
    if (!this.isConnected) return
    this.#stop()
    const items = this.#track.querySelector('slot').assignedElements()
    for (const slide of this.#slides) if (!items.includes(slide)) this.#release(slide)
    this.#slides = items
    for (const slide of items) if (!this.#inert.has(slide)) this.#inert.set(slide, slide.inert)
    this.#dots.replaceChildren()
    if (this.count <= 3)
      for (let i = 0; i < this.count; i++) {
        const dot = this.ownerDocument.createElement('button')
        dot.type = 'button'
        dot.value = String(i)
        dot.part.add('dot')
        this.#dots.append(dot)
      }
    this.#track.setAttribute('data-jump', '')
    this.#track.removeAttribute('data-edge')
    this.#sync()
  }
  #sync = () => {
    const n = this.count,
      i = this.index
    const r = this.shadowRoot
    r.querySelector('[role=region]').setAttribute(
      'aria-label',
      this.getAttribute('label') || msg(this, '轮播')
    )
    r.querySelector('[part=controls]').hidden = n < 2
    for (const [j, slide] of this.#slides.entries()) slide.inert = i !== j || this.#inert.get(slide)
    if (!this.#dragging) {
      const side = this.#track.dataset.edge
      if ((side === 'first' && i === 0) || (side === 'last' && i === n - 1))
        this.#track.removeAttribute('data-edge')
      this.#track.style.transform = 'translateX(' + -i * direction(this) * 100 + '%)'
    }
    if (n > 3) this.#dots.textContent = i + 1 + ' / ' + n
    else
      Array.from(this.#dots.children).forEach((b, j) => {
        b.setAttribute('aria-current', String(i === j))
        b.setAttribute('aria-label', msg(this, '第 {} 张', j + 1))
      })
    this.#status.setAttribute(
      'aria-live',
      this.autoplay && !this.paused && !this.#media.matches ? 'off' : 'polite'
    )
    const text = n ? msg(this, '第 {} 张', i + 1) + msg(this, '，共 {} 张', n) : ''
    if (this.#status.textContent !== text) this.#status.textContent = text
    const label = this.paused ? msg(this, '播放轮播') : msg(this, '暂停轮播')
    this.#toggle.hidden = !this.autoplay || this.#media.matches
    this.#toggle.title = label
    this.#toggle.setAttribute('aria-label', label)
    setIcon(this.#toggle.querySelector('svg'), this.paused ? play : pause)
    this.#schedule()
  }
  #schedule = () => {
    clearTimeout(this.#timer)
    if (
      this.isConnected &&
      this.autoplay &&
      !this.paused &&
      !this.#hover &&
      !this.#dragging &&
      this.count > 1 &&
      this.#visible &&
      !this.ownerDocument.hidden &&
      !this.#media.matches
    )
      this.#timer = setTimeout(() => this.#advance(this.index + 1, true), this.interval)
  }
}
define('grow-carousel', GrowCarousel)

export class GrowSwipeAction extends HTMLElement {
  static observedAttributes = ['open', 'disabled', 'dir']
  #body
  #actions
  #toggle
  #cancel
  #outside
  #resize = new ResizeObserver(() => this.#sync())
  constructor() {
    super()
    const r = mount(
      this,
      `
      <div part="row">
        <div part="body"><slot></slot>${control('dots', '显示操作')}</div>
        <div part="actions" id="actions" inert><slot name="actions"></slot></div>
      </div>
    `,
      base +
        `
      [part=row]{position:relative;isolation:isolate;overflow:clip;border:1px solid var(--grow-line);
        border-radius:var(--grow-radius-panel);background:var(--grow-soft)}
      [part=body],[part=actions]{display:flex;align-items:center;gap:6px}
      [part=body]{position:relative;z-index:1;background:var(--grow-surface);padding:9px 6px 9px 16px;
        transition:transform var(--grow-time-spring) var(--grow-spring);cursor:grab;touch-action:pan-y pinch-zoom}
      [part=body] slot{display:block;flex:1;min-inline-size:0;overflow-wrap:anywhere}
      [part=dots]{flex:none}
      [part=dots][aria-expanded=false] svg{${dotStroke}}
      [part=actions]{position:absolute;inset-block:0;inset-inline-end:0;box-sizing:border-box;
        padding:6px 8px;max-inline-size:76%;overflow:auto;overscroll-behavior-x:contain}
      [part=actions] slot{display:contents}
      ::slotted([slot=actions]){flex:none;white-space:nowrap}
      :host([disabled]) [part=body]{cursor:auto;touch-action:auto}
    `
    )
    this.#body = r.querySelector('[part=body]')
    this.#actions = r.querySelector('[part=actions]')
    this.#toggle = r.querySelector('[part=dots]')
    this.#toggle.setAttribute('aria-controls', 'actions')
    this.#toggle.addEventListener('click', (e) => {
      if (this.open) return this.close()
      this.reveal()
      if (this.open && !e.detail)
        controls(this.#actions.querySelector('slot'))
          .find((item) => !blocked(item))
          ?.focus()
    })
    this.#actions.addEventListener('slotchange', () => this.#sync())
    this.#actions.addEventListener('click', (event) => {
      const items = controls(this.#actions.querySelector('slot'))
      const item = itemAt(event, items)
      if (!item || blocked(item) || !this.open || event.defaultPrevented) return
      if (cancelable(this, 'action', { value: valueOf(item), item, index: items.indexOf(item) })) this.close()
    })
    this.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.open) {
        e.preventDefault()
        e.stopPropagation()
        this.close()
      } else if (this.open) navigate(e, controls(this.#actions.querySelector('slot')), true)
    })
    let distance = 0,
      start = 0,
      sign = 1
    this.#cancel = gesture(this.#body, {
      axis: 'x',
      canStart: (e) =>
        !this.disabled && !interactive(e) && !!this.#actions.querySelector('slot').assignedElements().length,
      start: () => {
        distance = this.#actions.offsetWidth
        if (!distance) return false
        sign = -direction(this)
        start = shift(this.#body, 'x') * sign
        this.#body.setAttribute('data-drag', '')
      },
      move: (dx) => {
        const d = start + dx * sign
        this.#body.style.transform = 'translateX(' + rubber(d, 0, distance, 10) * sign + 'px)'
      },
      end: (dx, v, cancel) => {
        this.#body.removeAttribute('data-drag')
        if (!cancel) {
          const projected = start + sign * (dx + v * 90)
          if (projected > distance / 2) this.reveal()
          else this.close()
        }
        this.#sync()
      }
    })
    this.#body.addEventListener(
      'click',
      (e) => {
        if (this.open && !e.composedPath().includes(this.#toggle)) {
          e.preventDefault()
          e.stopPropagation()
          this.close()
        }
      },
      true
    )
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    this.#resize.observe(this.#actions)
    this.#sync()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#cancel()
    this.#resize.disconnect()
    this.#outside?.abort()
    this.#outside = null
  }
  attributeChangedCallback() {
    if (this.isConnected) {
      this.#cancel()
      this.#sync()
    }
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  get open() {
    return this.hasAttribute('open')
  }
  set open(v) {
    this.toggleAttribute('open', !!v && !this.disabled)
  }
  reveal() {
    if (this.disabled || this.open || this.#toggle.hidden) return
    this.open = true
    emit(this, 'toggle', { open: true })
  }
  close() {
    if (!this.open) return
    this.open = false
    emit(this, 'toggle', { open: false })
  }
  #sync() {
    if (!this.isConnected) return
    const empty = !this.#actions.querySelector('slot').assignedElements().length
    if (this.open && (this.disabled || empty)) this.open = false
    this.#toggle.hidden = empty
    this.#toggle.disabled = this.disabled
    const label = this.open ? msg(this, '收起操作') : msg(this, '显示操作')
    this.#toggle.title = label
    this.#toggle.setAttribute('aria-label', label)
    this.#toggle.setAttribute('aria-expanded', String(this.open))
    setIcon(this.#toggle.querySelector('svg'), this.open ? close : dots)
    if (!this.open && this.#actions.matches(':focus-within')) this.#toggle.focus({ preventScroll: true })
    this.#actions.inert = !this.open
    this.#actions.setAttribute('aria-hidden', String(!this.open))
    if (!this.#body.hasAttribute('data-drag')) {
      const travel = this.open ? this.#actions.offsetWidth : 0
      this.#body.style.transform = 'translateX(' + -travel * direction(this) + 'px)'
    }
    if (this.open && !this.#outside) {
      this.#outside = new AbortController()
      for (const type of ['pointerdown', 'focusin'])
        this.ownerDocument.addEventListener(
          type,
          (event) => {
            if (!event.composedPath().includes(this)) this.close()
          },
          { capture: true, signal: this.#outside.signal }
        )
    } else if (!this.open) {
      this.#outside?.abort()
      this.#outside = null
    }
  }
}
define('grow-swipe-action', GrowSwipeAction)

function scrollContainer(start) {
  for (let el = start; el; el = layoutParent(el))
    if (/auto|scroll|overlay/.test(getComputedStyle(el).overflowY)) return el
  return start.ownerDocument.scrollingElement
}
const taskCSS =
  base +
  `
  [part=prompt]{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;min-block-size:44px}
  [part=status]{font-size:13px;color:var(--grow-muted);overflow-wrap:anywhere}
  [part=status]:empty{display:none}
  [part=status][data-error]{color:var(--grow-danger)}
  button{font:inherit;font-weight:600;min-width:84px;padding-inline:10px;color:var(--grow-focus);border-radius:99px}
  button[aria-disabled=true]{opacity:1;color:var(--grow-muted)}
  @keyframes spin{to{transform:rotate(1turn)}}
  [aria-disabled=true]:not(:disabled) svg{animation:spin .86s linear infinite}
`
// finish() is bound to its original request. A late result cannot finish a
// newer load after a reset, navigation or removal.
class GrowRequest extends HTMLElement {
  #request
  #error = ''
  _button
  _status
  _surface
  constructor(html, css) {
    super()
    const r = mount(this, html, taskCSS + css)
    this._button = r.querySelector('button')
    this._status = r.querySelector('[role=status]')
    this._surface = r.querySelector('[part=content]')
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  get loading() {
    return !!this.#request
  }
  get error() {
    return this.#error
  }
  _start(type, manual = true) {
    if (!this.isConnected || this.disabled || this.loading) return false
    const controller = new AbortController()
    this.#request = controller
    this.#error = ''
    this._status.textContent = ''
    this._status.removeAttribute('data-error')
    this._surface.setAttribute('aria-busy', 'true')
    this._render()
    const finish = (outcome) => {
      if (this.#request === controller) this.finish(outcome)
    }
    emit(this, type, { signal: controller.signal, finish, manual })
    return true
  }
  finish({ error = '', done = false } = {}) {
    if (!this.#request) return
    this.#request = null
    this.#error = String(error || '')
    this._surface.removeAttribute('aria-busy')
    this._status.toggleAttribute('data-error', !!this.error)
    this._status.textContent = this.error
    this._settled(!error && !!done)
    this._render()
  }
  reset() {
    this._abort()
  }
  _abort() {
    const pending = this.#request
    this.#request = null
    this.#error = ''
    this._surface.removeAttribute('aria-busy')
    this._status.textContent = ''
    this._status.removeAttribute('data-error')
    pending?.abort()
    this._render()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this._abort()
  }
}

export class GrowPullRefresh extends GrowRequest {
  static observedAttributes = ['disabled', 'threshold']
  #cancel
  #handle
  #text
  constructor() {
    super(
      `
      <div part="content"><div part="prompt">
        <span role="status" part="status"></span>
        <button type="button" part="refresh">${icon('refresh')}<span></span></button>
      </div><slot></slot></div>`,
      `
      :host{overflow:clip}
      [part=content]{transition:transform var(--grow-time-spring) var(--grow-spring)}
      [part=prompt]{font-size:13px}
      [part=refresh] svg{width:17px;height:17px;transition:transform var(--grow-time-move) var(--grow-ease)}
      [data-drag] [part=refresh] svg{transition:none}
    `
    )
    this.#handle = this._button.querySelector('svg')
    this.#text = this._button.querySelector('span')
    this._button.onclick = () => this.refresh()
    this.#cancel = gesture(this._surface, {
      axis: 'y',
      pull: true,
      canStart: (e) =>
        !this.disabled && !this.loading && !interactive(e) && scrollContainer(e.target).scrollTop <= 0,
      start: () => {
        this._surface.setAttribute('data-drag', '')
      },
      move: (dy) => {
        const distance = Math.max(0, dy)
        const progress = clamp(distance / this.threshold, 0, 1)
        const stretch = 58 * (1 - Math.exp(-distance / 88))
        this._surface.style.transform = 'translateY(' + stretch + 'px)'
        this.#handle.style.transform = 'rotate(' + Math.round(progress * 180) + 'deg)'
        this.#text.textContent = progress === 1 ? msg(this, '松开刷新') : msg(this, '继续下拉')
      },
      end: (dy, _v, cancel) => {
        this._surface.removeAttribute('data-drag')
        this._surface.style.transform = ''
        this.#handle.style.transform = ''
        this._render()
        if (!cancel && dy >= this.threshold) this.refresh()
      }
    })
  }
  get refreshing() {
    return this.loading
  }
  get threshold() {
    return clamp(number(this, 'threshold', 72), 40, 200)
  }
  set threshold(v) {
    this.setAttribute('threshold', String(v))
  }
  connectedCallback() {
    bindLanguage(this, () => this._render())
    this._render()
  }
  disconnectedCallback() {
    this.#cancel()
    super.disconnectedCallback()
  }
  attributeChangedCallback() {
    if (!this.isConnected) return
    this.#cancel()
    if (this.disabled) this.reset()
    else this._render()
  }
  refresh() {
    return this._start('refresh')
  }
  _settled() {
    if (!this.error) this._status.textContent = msg(this, '已刷新')
  }
  _render() {
    this._button.disabled = this.disabled
    this._button.setAttribute('aria-disabled', String(this.loading || this.disabled))
    if (!this.error && this._status.textContent) this._status.textContent = msg(this, '已刷新')
    this.#text.textContent = this.loading
      ? msg(this, '正在刷新')
      : this.error
        ? msg(this, '重试')
        : msg(this, '下拉刷新')
  }
}
define('grow-pull-refresh', GrowPullRefresh)

export class GrowInfiniteList extends GrowRequest {
  static observedAttributes = ['disabled', 'done', 'auto-limit', 'distance', 'batch-size']
  #observer
  #automatic = 0
  #before = 0
  #manual = false
  #scheduled
  constructor() {
    super(
      `<div part="content"><slot></slot></div>
      <div part="prompt"><span part="status" role="status" aria-atomic="true"></span>
        <button type="button" part="more"></button>
      </div>`,
      `
      [part=prompt]{padding-block:8px}
      [part=content]{display:grid;gap:var(--grow-list-gap,8px);grid-template-columns:minmax(0,1fr)}
      slot{display:contents}
      ::slotted(:focus-visible){outline:2px solid var(--grow-focus);outline-offset:-2px}
      button{background:var(--grow-soft);padding-inline:18px;line-height:1.5}
      [part=status]:not([data-error]){color:var(--grow-muted)}
    `
    )
    this._button.onclick = () => {
      if (this.loading || this.disabled || this.done) return
      // Safari does not always focus a button on pointer activation. Claim
      // the focus here so the response can tell if the reader moved on.
      this._button.focus({ preventScroll: true })
      this.load()
    }
  }
  get done() {
    return this.hasAttribute('done')
  }
  set done(v) {
    this.toggleAttribute('done', !!v)
  }
  get batchSize() {
    return Math.max(0, number(this, 'batch-size', 0))
  }
  set batchSize(v) {
    this.setAttribute('batch-size', String(v))
  }
  get autoLimit() {
    return Math.max(-1, number(this, 'auto-limit', 0))
  }
  set autoLimit(v) {
    this.setAttribute('auto-limit', String(v))
  }
  get distance() {
    return clamp(number(this, 'distance', 480), 0, 2000)
  }
  set distance(v) {
    this.setAttribute('distance', String(v))
  }
  connectedCallback() {
    bindLanguage(this, () => this._render())
    this._render()
    this.#observe()
  }
  disconnectedCallback() {
    this.#observer?.disconnect()
    cancelAnimationFrame(this.#scheduled)
    super.disconnectedCallback()
  }
  attributeChangedCallback(name) {
    if (!this.isConnected) return
    if (name === 'done' && !this.done) this._status.textContent = ''
    if (this.disabled || this.done) super.reset()
    this._render()
    this.#observe()
  }
  load() {
    return this.#load(true)
  }
  reset() {
    this.#automatic = 0
    super.reset()
    this.done = false
    if (this.isConnected) this.#observe()
  }
  #load(manual) {
    if (this.done || this.loading || this.disabled || !this.isConnected) return false
    this.#observer?.disconnect()
    this.#before = this.childElementCount
    this.#manual = manual && this.shadowRoot.activeElement === this._button
    if (!manual) this.#automatic++
    return this._start('load', manual)
  }
  #observe() {
    this.#observer?.disconnect()
    this.#observer = null
    if (
      this.disabled ||
      this.done ||
      this.loading ||
      this.error ||
      !this.isConnected ||
      !this.autoLimit ||
      (this.autoLimit > 0 && this.#automatic >= this.autoLimit)
    )
      return
    const container = scrollContainer(this)
    const observer = (this.#observer = new IntersectionObserver(
      (entries) => {
        if (observer === this.#observer && entries.at(-1).isIntersecting) this.#load(false)
      },
      {
        root: container === this.ownerDocument.scrollingElement ? null : container,
        rootMargin: '0px 0px ' + this.distance + 'px'
      }
    ))
    observer.observe(this._button)
  }
  #added = 0
  _settled(done) {
    if (this.error) return
    const count = this.childElementCount - this.#before
    const focused = this.shadowRoot.activeElement === this._button
    if (done) this.done = true
    if (count > 0) {
      this.#added = count
      this._status.textContent = msg(this, '已加载 {} 条', count)
      if (this.#manual && focused) {
        const first = this.children[this.#before]
        if (first.tabIndex < 0 && !first.hasAttribute('tabindex')) first.tabIndex = -1
        first.focus()
      }
      cancelAnimationFrame(this.#scheduled)
      this.#scheduled = requestAnimationFrame(() => this.#observe())
    }
  }
  _render() {
    const n = this.batchSize
    this._button.disabled = this.disabled
    this._button.hidden = this.done
    this._button.setAttribute('aria-disabled', String(this.disabled || this.loading))
    this._button.textContent = this.loading
      ? msg(this, '加载中…')
      : this.error
        ? msg(this, '重试')
        : n > 0
          ? msg(this, '再加载 {} 条', n)
          : msg(this, '加载更多')
    if (this.loading || this.error || (!this.done && !this._status.textContent)) this.#added = 0
    if (this.#added)
      this._status.textContent =
        msg(this, '已加载 {} 条', this.#added) + (this.done ? msg(this, '，已到底') : '')
    else if (this.done && !this.error)
      this._status.textContent = this.childElementCount ? msg(this, '已到底') : msg(this, '暂无内容')
  }
}
define('grow-infinite-list', GrowInfiniteList)

export class GrowBackTop extends HTMLElement {
  static observedAttributes = ['target', 'threshold']
  #scroll
  #listener
  #button
  constructor() {
    super()
    const r = mount(
      this,
      `<button type="button" part="back">${icon('back')}回到顶部</button>`,
      base +
        `
      :host{display:block;position:sticky;inset-block-end:12px;inline-size:fit-content;block-size:44px;margin-inline-start:auto;pointer-events:none;z-index:1}
      button{background:var(--grow-surface);font-size:13px;pointer-events:auto;padding-inline:14px;border-radius:99px;
        border:1px solid var(--grow-line);box-shadow:0 3px 12px #06182416;gap:6px}
      svg{inline-size:16px}
    `
    )
    this.#button = r.querySelector('button')
    this.#button.onclick = () => this.back()
  }
  get target() {
    return this.getAttribute('target') ?? ''
  }
  set target(v) {
    this.setAttribute('target', v)
  }
  get threshold() {
    return Math.max(0, number(this, 'threshold', 320))
  }
  set threshold(v) {
    this.setAttribute('threshold', String(v))
  }
  connectedCallback() {
    bindLanguage(this, () => this.#label())
    this.#label()
    this.#bind()
  }
  #label() {
    this.shadowRoot.querySelector('button').lastChild.textContent = msg(this, '回到顶部')
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#listener?.abort()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#bind()
  }
  #bind() {
    this.#listener?.abort()
    this.#listener = new AbortController()
    const target = this.getAttribute('target')?.replace(/^#/, '')
    this.#scroll = target ? this.getRootNode().getElementById(target) : scrollContainer(this)
    const node = this.#scroll === this.ownerDocument.scrollingElement ? this.ownerDocument : this.#scroll
    node?.addEventListener('scroll', this.#sync, { passive: true, signal: this.#listener.signal })
    this.#sync()
  }
  #sync = () => {
    this.#button.hidden = !this.#scroll || this.#scroll.scrollTop < this.threshold
  }
  back() {
    const el = this.#scroll
    if (!el) return
    if (this.shadowRoot.activeElement) {
      const first = el === this.ownerDocument.scrollingElement ? this.ownerDocument.body : el
      const temporary = !first.hasAttribute('tabindex')
      if (temporary) first.tabIndex = -1
      first.focus({ preventScroll: true })
      if (temporary) first.removeAttribute('tabindex')
    }
    el.scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' })
  }
}
define('grow-back-top', GrowBackTop)

// Links keep native navigation. Arrow keys move focus without changing routes.
function navigate(event, items, horizontal) {
  if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
  const valid = items.filter((item) => !blocked(item))
  if (!valid.length) return
  const i = valid.indexOf(itemAt(event, valid))
  const sign = horizontal ? direction(valid[0]) : 1
  const delta = horizontal ? { ArrowLeft: -sign, ArrowRight: sign } : { ArrowUp: -1, ArrowDown: 1 }
  let next
  if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = valid.length - 1
  else if (delta[event.key])
    next =
      i < 0
        ? delta[event.key] > 0
          ? 0
          : valid.length - 1
        : (i + delta[event.key] + valid.length) % valid.length
  if (next != null) {
    event.preventDefault()
    valid[next].focus()
  }
}

export class GrowTabBar extends HTMLElement {
  static observedAttributes = ['value', 'label', 'aria-label', 'dir']
  #track
  #marker
  #slot
  #before = new Map()
  #items = new MutationObserver(() => this.#sync())
  #size = new ResizeObserver(() => this.#place())
  constructor() {
    super()
    const r = mount(
      this,
      `<nav part="track"><i part="indicator" aria-hidden="true"></i><slot></slot></nav>`,
      base +
        `
      :host([sticky]){position:sticky;inset-block-end:0;z-index:1;padding-block-end:env(safe-area-inset-bottom,0px);background:var(--grow-surface)}
      nav{isolation:isolate;position:relative;display:flex;align-items:stretch;gap:2px;overflow:auto;
        padding:5px;border:1px solid var(--grow-line);background:var(--grow-surface);border-radius:var(--grow-radius-panel);
        scrollbar-width:thin;overscroll-behavior-x:contain}
      i{position:absolute;z-index:-1;top:5px;bottom:5px;left:0;pointer-events:none;border-radius:15px;
        background:color-mix(in srgb,var(--grow-active) 12%,var(--grow-surface))}
      i[data-move]{transition:width var(--grow-time-move) var(--grow-ease),transform var(--grow-time-spring) var(--grow-spring)}
      slot{display:contents}
      ::slotted(*){box-sizing:border-box;min-inline-size:44px;min-block-size:52px;font-size:12px;font-weight:570;
        background:none;border:none;color:var(--grow-muted);text-decoration:none;flex:1 0 44px;
        --pad:4px;--grow-button-radius:15px;text-align:center;padding:0;cursor:pointer;overflow-wrap:anywhere}
      ::slotted(button),::slotted(a){display:flex;align-items:center;justify-content:center;flex-direction:column;gap:3px}
      ::slotted([aria-current=page]){color:var(--grow-focus);font-weight:650}
      ::slotted([disabled]){cursor:default;opacity:.6}
      ::slotted(:focus-visible){outline:2px solid var(--grow-focus);outline-offset:-3px;border-radius:15px}
      @media(forced-colors:active){i{border:2px solid Highlight}}
    `
    )
    this.#track = r.querySelector('nav')
    this.#marker = r.querySelector('i')
    this.#slot = r.querySelector('slot')
    this.#slot.addEventListener('slotchange', () => this.#sync())
    this.#track.addEventListener('keydown', (event) => navigate(event, controls(this.#slot), true))
    this.#track.addEventListener('click', (event) => {
      const items = controls(this.#slot)
      const item = itemAt(event, items)
      if (!item || event.defaultPrevented) return
      if (blocked(item)) {
        event.preventDefault()
        return
      }
      const value = valueOf(item)
      if (this.value === value) return
      this.value = value
      emit(this, 'change', { value, item, index: items.indexOf(item) })
    })
  }
  get label() {
    return this.getAttribute('label') ?? ''
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get value() {
    const active = this.#active()
    return active ? valueOf(active) : ''
  }
  set value(v) {
    this.setAttribute('value', String(v))
  }
  #active() {
    const items = controls(this.#slot).filter((item) => !blocked(item))
    return items.find((item) => valueOf(item) === this.getAttribute('value')) ?? items[0]
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    this.#items.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'href', 'disabled', 'loading', 'hidden', 'aria-disabled']
    })
    this.#sync()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#size.disconnect()
    this.#items.disconnect()
    for (const item of this.#before.keys()) this.#release(item)
  }
  #release(item) {
    const old = this.#before.get(item)
    if (old === null) item.removeAttribute('aria-current')
    else item.setAttribute('aria-current', old)
    this.#before.delete(item)
  }
  attributeChangedCallback(name, old, next) {
    if (old !== next && this.isConnected) this.#sync(name === 'value')
  }
  #sync(animate = false) {
    if (!this.isConnected) return
    const list = controls(this.#slot)
    const current = this.#active()
    this.#track.setAttribute(
      'aria-label',
      this.getAttribute('label') || this.getAttribute('aria-label') || msg(this, '底部导航')
    )
    this.#size.disconnect()
    this.#size.observe(this.#track)
    for (const old of this.#before.keys()) if (!list.includes(old)) this.#release(old)
    for (const item of list) {
      if (!this.#before.has(item)) this.#before.set(item, item.getAttribute('aria-current'))
      if (item === current) item.setAttribute('aria-current', 'page')
      else item.removeAttribute('aria-current')
      this.#size.observe(item)
    }
    this.#place(animate)
  }
  #place(animate = false) {
    if (!this.isConnected) return
    const current = this.#active()
    this.#marker.hidden = !current
    if (!current) return
    const r = current.getBoundingClientRect(),
      b = this.#track.getBoundingClientRect()
    const left = r.left - b.left - this.#track.clientLeft + this.#track.scrollLeft
    const width = r.width + 'px',
      transform = 'translateX(' + left + 'px)'
    if (this.#marker.style.transform !== transform || this.#marker.style.width !== width) {
      this.#marker.toggleAttribute('data-move', animate)
      Object.assign(this.#marker.style, { transform, width })
    }
    if (animate && (r.left < b.left || r.right > b.right))
      this.#track.scrollLeft = left - (b.width - r.width) / 2
  }
}
define('grow-tab-bar', GrowTabBar)

function addStyles(root, css) {
  const style = root.ownerDocument.createElement('style')
  style.textContent = css
  root.append(style)
}

// Share the dialog's native top layer, focus management, cancel event and scroll lock.
class MobileDialog extends GrowDialog {
  cancel() {
    if (this.open && cancelable(this, 'cancel')) this.close()
  }
}
export class GrowSheet extends MobileDialog {
  static observedAttributes = [...GrowDialog.observedAttributes, 'placement']
  #cancel
  constructor() {
    super()
    const r = this.shadowRoot
    const d = r.querySelector('dialog')
    const handle = d.ownerDocument.createElement('div')
    handle.part.add('handle')
    handle.setAttribute('aria-hidden', 'true')
    d.prepend(handle)
    addStyles(
      r,
      `
      dialog[part=panel]{
        --away:translateY(100%);inset:auto 0 0;margin:0 auto;inline-size:min(36rem,100%);max-inline-size:100%;
        max-block-size:calc(93dvh - env(safe-area-inset-top,0px));
        border-radius:var(--grow-radius-large) var(--grow-radius-large) 0 0;border-bottom:0;
        padding:0 20px calc(20px + env(safe-area-inset-bottom,0px));
        padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))
      }
      :host(:is([placement=left],[placement=right])) dialog[part=panel]{
        inline-size:min(25rem,100% - 32px);block-size:100%;block-size:100dvh;max-block-size:100dvh;
        inset-block:0;margin:0;padding-top:calc(24px + env(safe-area-inset-top,0px));
        padding-left:max(24px,env(safe-area-inset-left,0px));padding-right:max(24px,env(safe-area-inset-right,0px))
      }
      :host([placement=right]) dialog[part=panel]{--away:translateX(100%);left:auto;right:0;border-radius:24px 0 0 24px;border-right:0}
      :host([placement=left]) dialog[part=panel]{--away:translateX(-100%);right:auto;left:0;border-radius:0 24px 24px 0;border-left:0}
      dialog[part=panel]:not([open]){transform:var(--away)}
      @starting-style{dialog[part=panel][open]{transform:var(--away)}}
      [part=handle],header{touch-action:pan-x pinch-zoom;user-select:none;cursor:grab}
      [part=handle]{display:grid;place-items:center;flex:none;block-size:36px;margin-bottom:2px}
      [part=handle]::before{content:'';display:block;inline-size:42px;block-size:4px;background:var(--grow-border);border-radius:4px}
      :host(:is([placement=left],[placement=right])) :is([part=handle],header){touch-action:pan-y pinch-zoom}
      :host(:is([placement=left],[placement=right])) [part=handle]{
        position:absolute;inset-block:0;inline-size:24px;block-size:auto}
      :host(:is([placement=left],[placement=right])) [part=handle]::before{inline-size:4px;block-size:42px}
      :host([placement=right]) [part=handle]{left:0}
      :host([placement=left]) [part=handle]{right:0}
      dialog[part=panel][data-drag]{transition:none;cursor:grabbing}
      section{flex:auto}
    `
    )
    let edge = 0,
      sign = 1,
      start = 0
    this.#cancel = gesture(d, {
      axis: () => (this.placement === 'bottom' ? 'y' : 'x'),
      canStart: (e) => this.open && !interactive(e) && !!e.target.closest('[part=handle],header'),
      start: () => {
        const bottom = this.placement === 'bottom'
        sign = this.placement === 'left' ? -1 : 1
        edge = bottom ? d.offsetHeight : d.offsetWidth
        start = shift(d, bottom ? 'y' : 'x') * sign
        d.setAttribute('data-drag', '')
      },
      move: (delta) => {
        const amount = clamp(start + delta * sign, 0, edge)
        d.style.transform =
          (this.placement === 'bottom' ? 'translateY(' : 'translateX(') + amount * sign + 'px)'
      },
      end: (delta, v, cancel) => {
        d.removeAttribute('data-drag')
        d.style.transform = ''
        if (!cancel && start + (delta + v * 85) * sign > Math.min(164, edge * 0.36)) this.cancel()
      }
    })
  }
  get placement() {
    const p = this.getAttribute('placement')
    return ['left', 'right'].includes(p) ? p : 'bottom'
  }
  set placement(v) {
    this.setAttribute('placement', v)
  }
  attributeChangedCallback(name, old, next) {
    if (name === 'placement' || name === 'open') this.#cancel?.()
    if (name !== 'placement') super.attributeChangedCallback(name, old, next)
    if (name === 'open' && this.open && this.isConnected) this.#focus()
  }
  #focus() {
    const initial = this.querySelector('[autofocus]')
    if (initial?.closest('grow-sheet,grow-action-sheet,grow-picker') === this) initial.focus()
  }
  connectedCallback() {
    super.connectedCallback()
    if (this.open) this.#focus()
  }
  disconnectedCallback() {
    this.#cancel()
    super.disconnectedCallback()
  }
}
define('grow-sheet', GrowSheet)

export class GrowActionSheet extends GrowSheet {
  constructor() {
    super()
    const r = this.shadowRoot
    const slot = r.querySelector('slot:not([name])')
    const cancel = this.ownerDocument.createElement('button')
    cancel.type = 'button'
    cancel.textContent = '取消'
    cancel.part.add('cancel')
    cancel.onclick = () => this.cancel()
    r.querySelector('slot[name=footer]').append(cancel)
    addStyles(
      r,
      `
      slot:not([name]){display:grid;gap:4px}
      ::slotted(:is(button,a,grow-button)){
        display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;
        font-family:inherit;font-size:16px;font-weight:550;color:var(--grow-fg);text-decoration:none;
        cursor:pointer;border:0;min-height:48px;--height:48px;background:none;border-radius:var(--grow-radius-control)}
      ::slotted([data-danger]){color:var(--grow-danger)}
      ::slotted(button:hover),::slotted(a:hover){background:var(--grow-soft)}
      ::slotted(button:disabled){opacity:.5;cursor:default}
      [part=cancel]{width:100%;border-radius:var(--grow-radius-control);margin:14px 0 0;
        background:var(--grow-soft);color:var(--grow-fg);font-weight:600}
    `
    )
    r.querySelector('dialog').addEventListener('keydown', (event) => navigate(event, controls(slot), false))
    slot.addEventListener('click', (event) => {
      const items = controls(slot)
      const item = itemAt(event, items)
      if (!item || event.defaultPrevented || !this.open) return
      if (blocked(item)) {
        event.preventDefault()
        return
      }
      const value = valueOf(item)
      if (cancelable(this, 'select', { value, item, index: items.indexOf(item) })) this.close(value)
      else event.preventDefault()
    })
  }
}
define('grow-action-sheet', GrowActionSheet)

export class GrowPicker extends GrowSheet {
  static formAssociated = true
  static observedAttributes = [...GrowSheet.observedAttributes, 'value', 'disabled']
  #internals = this.attachInternals?.()
  #control
  #track
  #before
  #after
  #confirm
  #draft = -1
  #initial
  #disabledByForm = false
  #options = []
  #cancel
  #mutations = new MutationObserver(() => this.#read())
  constructor() {
    super()
    const root = this.shadowRoot
    root.querySelector('slot:not([name])').hidden = true
    const wheel = this.ownerDocument.createElement('div')
    wheel.part.add('picker')
    wheel.innerHTML = `
      <div part="wheel" role="listbox" tabindex="0" aria-orientation="vertical">
        <div part="track" role="presentation"></div>
      </div>
      <div part="steps">${control('previous', '上一项')}${control('next', '下一项')}</div>`
    root.querySelector('section').append(wheel)
    const footer = root.querySelector('slot[name=footer]')
    footer.innerHTML = `<button part="cancel" type="button">取消</button><button part="confirm" type="button">确认选择</button>`
    addStyles(
      root,
      `
      [part=picker]{display:flex;gap:10px;align-items:center}
      [part=wheel]{position:relative;overflow:clip;flex:1;min-inline-size:0;block-size:220px;touch-action:pan-x pinch-zoom;
        border-radius:var(--grow-radius-control);cursor:grab;user-select:none;outline-offset:-2px}
      [part=wheel]::before{content:'';position:absolute;inset:calc(50% - 22px) 0;background:var(--grow-soft);border-radius:var(--grow-radius-control)}
      [part=track]{position:absolute;top:calc(50% - 22px);left:0;right:0;transition:transform var(--grow-time-spring) var(--grow-spring)}
      [part=track][data-drag]{transition:none;cursor:grabbing}
      [role=option]{display:block;line-height:44px;block-size:44px;text-align:center;padding-inline:8px;
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:16px;color:var(--grow-muted);cursor:pointer}
      [role=option][aria-selected=true]{font-weight:650;color:var(--grow-fg)}
      [role=option][aria-disabled=true]{opacity:.5;cursor:not-allowed;text-decoration:line-through}
      [part=steps]{display:grid;gap:8px}
      [part=steps] button{margin:0;background:var(--grow-soft)}
      [part=previous] svg,[part=next] svg{transform:rotate(90deg)}
      slot[part=footer]{padding-block-start:14px;gap:10px}
      [part=cancel],[part=confirm]{flex:1;inline-size:auto;margin:0;border-radius:var(--grow-radius-control);font-weight:600}
      [part=cancel]{background:var(--grow-soft);color:var(--grow-fg)}
      [part=confirm]{background:var(--grow-accent);color:var(--grow-on-accent)}
      button:disabled{opacity:.45;cursor:default}
      @media(max-height:480px){[part=wheel]{block-size:132px}}
      @media(forced-colors:active){[role=option][aria-selected=true]{outline:2px solid Highlight;outline-offset:-2px}}
    `
    )
    this.#control = wheel.querySelector('[role=listbox]')
    this.#track = wheel.querySelector('[part=track]')
    this.#before = wheel.querySelector('[part=previous]')
    this.#after = wheel.querySelector('[part=next]')
    this.#confirm = footer.querySelector('[part=confirm]')
    this.#before.onclick = () => this.#step(-1)
    this.#after.onclick = () => this.#step(1)
    this.#confirm.onclick = () => this.confirm()
    footer.querySelector('[part=cancel]').onclick = () => this.cancel()
    this.#control.addEventListener('click', (e) => {
      const option = e.target.closest('[role=option]')
      if (option && !option.hasAttribute('aria-disabled')) {
        this.#select(Number(option.dataset.index))
        this.#control.focus({ preventScroll: true })
      }
    })
    this.#control.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return
      const commands = {
        ArrowUp: () => this.#step(-1),
        ArrowDown: () => this.#step(1),
        Home: () => this.#select(this.#valid(0, 1)),
        End: () => this.#select(this.#valid(this.#options.length - 1, -1)),
        PageUp: () => this.#select(this.#valid(this.#draft - 3, -1)),
        PageDown: () => this.#select(this.#valid(this.#draft + 3, 1)),
        Enter: () => this.confirm()
      }
      if (Object.hasOwn(commands, e.key)) {
        e.preventDefault()
        commands[e.key]()
      }
    })
    let last = -Infinity
    this.#control.addEventListener(
      'wheel',
      (e) => {
        if (!this.open || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
        const step = Math.sign(e.deltaY)
        if (this.#valid(this.#draft + step, step) === this.#draft) return
        e.preventDefault()
        if (e.timeStamp - last > 85) {
          this.#step(step)
          last = e.timeStamp
        }
      },
      { passive: false }
    )
    let start = 0,
      origin = -1
    this.#cancel = gesture(this.#control, {
      axis: 'y',
      canStart: () => this.open && !this.disabled && this.#draft >= 0,
      start: () => {
        origin = this.#draft
        start = shift(this.#track, 'y')
        this.#track.setAttribute('data-drag', '')
      },
      move: (delta) => {
        const pos = start + delta
        const y = rubber(pos, -44 * Math.max(0, this.#options.length - 1), 0, 16)
        this.#track.style.transform = 'translateY(' + y + 'px)'
        this.#select(this.#valid(Math.round(-pos / 44), delta < 0 ? 1 : -1))
      },
      end: (delta, v, cancel) => {
        this.#track.removeAttribute('data-drag')
        const projected = start + delta + clamp(v * 110, -128, 128)
        this.#select(cancel ? origin : this.#valid(Math.round(-projected / 44), projected < start ? 1 : -1))
      }
    })
  }
  get value() {
    return this.#options[this.#committed()]?.value ?? ''
  }
  set value(v) {
    this.setAttribute('value', String(v))
  }
  get draftValue() {
    return this.#options[this.#draft]?.value ?? ''
  }
  get form() {
    return this.#internals?.form ?? null
  }
  get name() {
    return this.getAttribute('name') ?? ''
  }
  set name(v) {
    this.setAttribute('name', v)
  }
  get disabled() {
    return this.hasAttribute('disabled') || this.#disabledByForm
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  formDisabledCallback(disabled) {
    this.#disabledByForm = disabled
    if (this.disabled) this.close()
  }
  formResetCallback() {
    if (this.#initial == null) this.removeAttribute('value')
    else this.value = this.#initial
    this.#reset()
  }
  formStateRestoreCallback(value) {
    this.value = value
  }
  connectedCallback() {
    if (this.#initial === undefined) this.#initial = this.getAttribute('value')
    this.#mutations.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['disabled', 'value', 'label', 'selected', 'hidden']
    })
    this.#read()
    if (this.disabled) this.open = false
    super.connectedCallback()
    if (this.open) this.#control.focus()
  }
  disconnectedCallback() {
    this.#cancel()
    this.#mutations.disconnect()
    super.disconnectedCallback()
  }
  attributeChangedCallback(name, old, next) {
    if (name === 'open' && next !== null && this.disabled) {
      this.open = false
      return
    }
    if (this.isConnected) {
      if (name === 'disabled' && this.disabled) this.close()
      if (name === 'open' || name === 'value') {
        this.#cancel()
        this.#reset()
      }
      if (name === 'heading' || name === 'aria-label') this.#label()
    }
    if (!['value', 'disabled'].includes(name)) super.attributeChangedCallback(name, old, next)
    if (name === 'open' && this.open && this.isConnected) this.#control.focus({ preventScroll: true })
  }
  confirm() {
    if (!this.open || this.disabled || this.#draft < 0) return
    const value = this.draftValue,
      changed = value !== this.value
    this.value = value
    this.close(value)
    if (changed) emit(this, 'change', { value })
  }
  #committed() {
    const available = this.#options
    const value = this.getAttribute('value')
    let i = available.findIndex(
      (opt) => !blocked(opt) && (value == null ? opt.defaultSelected : opt.value === value)
    )
    if (i < 0) i = available.findIndex((opt) => !blocked(opt))
    return i
  }
  _updateText() {
    this.#label()
  }
  #label() {
    this.#control.setAttribute(
      'aria-label',
      this.heading || this.getAttribute('aria-label') || msg(this, '选择一项')
    )
  }
  #read() {
    if (!this.isConnected) return
    this.#cancel()
    this.#options = Array.from(this.children).filter((opt) => opt.localName === 'option' && !opt.hidden)
    this.#track.replaceChildren(
      ...this.#options.map((option, i) => {
        const row = this.ownerDocument.createElement('div')
        row.id = 'choice-' + i
        row.dataset.index = String(i)
        row.setAttribute('role', 'option')
        row.textContent = row.title = option.label
        if (blocked(option)) row.setAttribute('aria-disabled', 'true')
        return row
      })
    )
    this.#label()
    this.#reset()
  }
  #reset() {
    this.#draft = this.#committed()
    this.#internals?.setFormValue(this.#draft < 0 ? null : this.value)
    this.#sync()
  }
  #valid(index, sign) {
    const n = this.#options.length
    index = clamp(index, 0, n - 1)
    for (let i = index; i >= 0 && i < n; i += sign) if (!blocked(this.#options[i])) return i
    for (let i = index; i >= 0 && i < n; i -= sign) if (!blocked(this.#options[i])) return i
    return -1
  }
  #step(delta) {
    this.#select(this.#valid(this.#draft + delta, delta))
  }
  #select(index) {
    const previous = this.#draft
    this.#draft = index
    this.#sync()
    if (index !== previous) emit(this, 'input', { value: this.draftValue })
  }
  #sync() {
    const i = this.#draft
    if (i < 0) this.#control.removeAttribute('aria-activedescendant')
    else this.#control.setAttribute('aria-activedescendant', 'choice-' + i)
    Array.from(this.#track.children).forEach((option, j) =>
      option.setAttribute('aria-selected', String(i === j))
    )
    if (!this.#track.hasAttribute('data-drag'))
      this.#track.style.transform = 'translateY(' + -44 * Math.max(i, 0) + 'px)'
    this.#before.disabled = i < 0 || this.#valid(i - 1, -1) === i
    this.#after.disabled = i < 0 || this.#valid(i + 1, 1) === i
    this.#confirm.disabled = i < 0
  }
}
define('grow-picker', GrowPicker)

export class GrowImageViewer extends MobileDialog {
  static observedAttributes = [...GrowDialog.observedAttributes, 'index']
  #stage
  #image
  #message
  #notice = ''
  #caption
  #buttons
  #items = []
  #scale = 1
  #x = 0
  #y = 0
  #points = new Map()
  #start
  #origin
  #pinched = false
  #delta = 0
  #speed = 0
  #time = 0
  #axis
  #mutations = new MutationObserver(() => this.#read())
  #size = new ResizeObserver(() => {
    if (this.open) this.#draw()
  })
  constructor() {
    super()
    const root = this.shadowRoot
    const d = root.querySelector('dialog')
    const section = root.querySelector('section')
    section.querySelector('slot').hidden = true
    section.insertAdjacentHTML(
      'beforeend',
      `
      <div part="stage" role="group" aria-label="图片预览，可用方向键和加减键" tabindex="0">
        <img part="image" draggable="false" alt="">
        <span part="message" role="status"></span>
      </div>
      <div part="caption" aria-live="polite" aria-atomic="true"></div>
    `
    )
    const tools = root.querySelector('slot[name=footer]')
    tools.innerHTML = `${control('previous', '上一张')}${control('minus', '缩小')}
      <button type="button" part="reset" aria-label="恢复原始大小"></button>
      ${control('plus', '放大')}${control('next', '下一张')}`
    addStyles(
      root,
      `
      dialog[part=panel]{inline-size:min(100%,76rem);max-inline-size:100%;block-size:min(100%,60rem);
        block-size:min(100dvh,60rem);max-block-size:100dvh;margin:auto;padding:20px;
        padding-top:max(16px,env(safe-area-inset-top));padding-bottom:max(12px,env(safe-area-inset-bottom));
        padding-left:max(12px,env(safe-area-inset-left));padding-right:max(12px,env(safe-area-inset-right))}
      dialog[part=panel][open]{display:flex}
      @media(max-width:76rem),(max-height:60rem){dialog[part=panel]{border-radius:0}}
      header{margin:0 8px 12px}
      section{flex:1;min-block-size:0;display:flex;flex-direction:column;overflow:hidden}
      [part=stage]{position:relative;display:grid;place-items:center;min-block-size:0;flex:1;user-select:none;
        overflow:clip;touch-action:none;cursor:zoom-in;outline-offset:-3px;border-radius:var(--grow-radius-panel);
        background:var(--grow-soft)}
      [part=stage][data-zoom]{cursor:grab}
      [part=stage][data-drag]{cursor:grabbing}
      img{position:absolute;inset:0;inline-size:100%;block-size:100%;object-fit:contain;pointer-events:none;
        transition:transform var(--grow-time-move) var(--grow-ease),opacity var(--grow-time-color)}
      [data-drag] img{transition:none}
      [part=caption]{text-align:center;font-variant-numeric:tabular-nums;font-size:14px;line-height:1.4;
        padding:10px 0;max-block-size:25%;overflow:auto}
      [part=message]{font-size:14px;pointer-events:none}
      slot[part=footer]{justify-content:center;gap:4px;align-items:center}
      [part=footer] button{margin:0;min-inline-size:44px;min-block-size:44px}
      [part=footer] button:disabled{opacity:.45;cursor:default}
      [part=reset]{font-size:14px;inline-size:62px;font-variant-numeric:tabular-nums;border-radius:12px}
      @media(max-height:360px){header{margin-bottom:4px}[part=caption]{padding:4px 0}}
      @media(max-width:290px){[part=footer]{gap:0}}
    `
    )
    this.#stage = root.querySelector('[part=stage]')
    this.#image = root.querySelector('img')
    this.#message = root.querySelector('[part=message]')
    this.#caption = root.querySelector('[part=caption]')
    this.#buttons = Object.fromEntries(
      Array.from(tools.querySelectorAll('button'), (b) => [b.getAttribute('part'), b])
    )
    this.#buttons.previous.onclick = () => this.previous()
    this.#buttons.next.onclick = () => this.next()
    this.#buttons.minus.onclick = () => this.zoomTo(this.#scale - 0.5)
    this.#buttons.plus.onclick = () => this.zoomTo(this.#scale + 0.5)
    this.#buttons.reset.onclick = () => this.zoomTo(1)
    this.#image.onload = () => {
      this.#setNotice('')
      this.#image.style.opacity = '1'
      this.#draw()
    }
    this.#image.onerror = () => {
      this.#setNotice('图片加载失败')
      this.#image.style.opacity = '0'
      this.#draw()
    }
    this.#stage.ondblclick = (event) => {
      const point = this.#point(event)
      this.zoomTo(this.#scale > 1 ? 1 : 2, point.x, point.y)
    }
    this.#stage.addEventListener('pointerdown', (e) => {
      if (!this.open || !this.#image.naturalWidth || e.button !== 0 || this.#points.size === 2) return
      if (!this.#points.size) {
        this.#origin = { scale: this.#scale, x: this.#x, y: this.#y }
        this.#pinched = false
        this.#stage.setAttribute('data-drag', '')
      } else this.#pinched = true
      this.#points.set(e.pointerId, this.#point(e))
      this.#rebase(e.timeStamp)
      try {
        this.#stage.setPointerCapture(e.pointerId)
      } catch {
        /* synthetic pointer */
      }
    })
    this.#stage.addEventListener('pointermove', (e) => this.#move(e))
    this.#stage.addEventListener('pointerup', (e) => {
      if (!this.#points.delete(e.pointerId)) return
      if (this.#points.size) {
        this.#rebase(e.timeStamp)
        return
      }
      this.#stage.removeAttribute('data-drag')
      const travel = this.#delta + (e.timeStamp - this.#time < 90 ? this.#speed * 75 : 0)
      if (
        !this.#pinched &&
        this.#scale === 1 &&
        Math.abs(travel) > Math.min(96, this.#stage.clientWidth * 0.22)
      )
        this.#change(-Math.sign(travel) * direction(this))
      else this.#draw()
    })
    for (const type of ['lostpointercapture', 'pointercancel'])
      this.#stage.addEventListener(type, (e) => {
        if (this.#points.has(e.pointerId)) this.#cancel()
      })
    d.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const key = e.key
      if (key === '+' || key === '=') this.zoomTo(this.#scale + 0.5)
      else if (key === '-') this.zoomTo(this.#scale - 0.5)
      else if (key === '0') this.zoomTo(1)
      else if (key === 'Escape' && this.#points.size) this.#cancel()
      else if (this.#scale > 1 && key.startsWith('Arrow')) {
        this.#x += key === 'ArrowLeft' ? 56 : key === 'ArrowRight' ? -56 : 0
        this.#y += key === 'ArrowUp' ? 56 : key === 'ArrowDown' ? -56 : 0
        this.#draw()
      } else if (key === 'ArrowLeft') this.#change(-direction(this))
      else if (key === 'ArrowRight') this.#change(direction(this))
      else if (key === 'PageUp') this.previous()
      else if (key === 'PageDown') this.next()
      else return
      e.preventDefault()
    })
  }
  get count() {
    return this.#items.length
  }
  get index() {
    return indexOf(this, this.count)
  }
  set index(v) {
    this.setAttribute('index', String(v))
  }
  get scale() {
    return this.#scale
  }
  previous() {
    this.#change(-1)
  }
  next() {
    this.#change(1)
  }
  showModal(index = this.index) {
    this.index = index
    super.showModal()
  }
  zoomTo(scale, x = 0, y = 0) {
    if (!Number.isFinite(scale) || !this.#image.naturalWidth || !this.open) return
    this.#cancel()
    const z = clamp(scale, 1, 4)
    this.#x = x + ((this.#x - x) * z) / this.#scale
    this.#y = y + ((this.#y - y) * z) / this.#scale
    this.#scale = z
    this.#draw()
  }
  connectedCallback() {
    this.#mutations.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src', 'alt', 'data-full']
    })
    this.#size.observe(this.#stage)
    this.#read()
    super.connectedCallback()
    if (this.open) this.#stage.focus({ preventScroll: true })
  }
  disconnectedCallback() {
    this.#cancel()
    this.#mutations.disconnect()
    this.#size.disconnect()
    super.disconnectedCallback()
  }
  attributeChangedCallback(name, old, next) {
    if (name === 'index' || name === 'open') {
      this.#cancel()
      if (this.isConnected) this.#load()
    }
    if (name !== 'index') super.attributeChangedCallback(name, old, next)
    if (name === 'open' && this.open && this.isConnected) this.#stage.focus({ preventScroll: true })
  }
  #read() {
    if (!this.isConnected) return
    this.#items = Array.from(this.children).filter((el) => el.localName === 'img')
    this.#load()
  }
  #setNotice(key) {
    this.#notice = key
    this.#message.textContent = msg(this, key)
  }
  _updateText() {
    this.#setNotice(this.#notice)
    const percent = this.#buttons.reset.textContent
    this.#buttons.reset.setAttribute(
      'aria-label',
      percent ? percent + msg(this, '，恢复原始大小') : msg(this, '恢复原始大小')
    )
  }
  #load() {
    this.#cancel()
    this.#scale = 1
    this.#x = this.#y = 0
    if (!this.open) return
    const item = this.#items[this.index]
    const url = item?.getAttribute('data-full') || item?.getAttribute('src')
    this.#buttons.next.disabled = this.#buttons.previous.disabled = this.count < 2
    this.#image.alt = item?.alt || ''
    this.#caption.textContent = item
      ? this.index + 1 + ' / ' + this.count + (item.alt ? ' · ' + item.alt : '')
      : ''
    if (!url) {
      this.#setNotice('暂无图片')
      this.#image.removeAttribute('src')
      this.#image.style.opacity = '0'
    } else if (this.#image.getAttribute('src') !== url) {
      this.#image.style.opacity = '0'
      this.#setNotice('加载中…')
      this.#image.src = url
    }
    this.#draw()
  }
  #change(delta) {
    if (this.count < 2) {
      this.#draw()
      return
    }
    this.index = (this.index + delta + this.count) % this.count
    emit(this, 'change', { index: this.index })
  }
  #point(e) {
    const r = this.#stage.getBoundingClientRect()
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }
  }
  #measure() {
    const [a, b = a] = this.#points.values()
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  #rebase(now) {
    this.#start = { ...this.#measure(), scale: this.#scale, tx: this.#x, ty: this.#y }
    this.#time = now
    this.#delta = this.#speed = 0
    this.#axis = null
  }
  #move(e) {
    if (!this.#points.has(e.pointerId)) return
    this.#points.set(e.pointerId, this.#point(e))
    const cur = this.#measure(),
      start = this.#start
    const dx = cur.x - start.x,
      dy = cur.y - start.y
    if (this.#points.size > 1) {
      this.#scale = clamp((start.scale * cur.span) / start.span, 1, 4)
      this.#x = cur.x + ((start.tx - start.x) * this.#scale) / start.scale
      this.#y = cur.y + ((start.ty - start.y) * this.#scale) / start.scale
    } else if (start.scale > 1) {
      this.#x = start.tx + dx
      this.#y = start.ty + dy
    } else if (!this.#pinched && this.count > 1) {
      if (!this.#axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6)
        this.#axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (this.#axis !== 'x') return
      this.#speed = clamp((dx - this.#delta) / Math.max(12, e.timeStamp - this.#time), -2, 2)
      this.#delta = dx
      this.#time = e.timeStamp
    }
    this.#draw()
  }
  #cancel() {
    if (!this.#points.size) return
    const ids = Array.from(this.#points.keys())
    this.#points.clear()
    for (const id of ids) if (this.#stage.hasPointerCapture(id)) this.#stage.releasePointerCapture(id)
    this.#stage.removeAttribute('data-drag')
    this.#scale = this.#origin.scale
    this.#x = this.#origin.x
    this.#y = this.#origin.y
    this.#draw()
  }
  #draw() {
    const image = this.#image
    const w = this.#stage.clientWidth,
      h = this.#stage.clientHeight
    const fit = image.naturalWidth ? Math.min(w / image.naturalWidth, h / image.naturalHeight) : 0
    const X = Math.max(0, (image.naturalWidth * fit * this.#scale - w) / 2)
    const Y = Math.max(0, (image.naturalHeight * fit * this.#scale - h) / 2)
    this.#x = clamp(this.#x, -X, X)
    this.#y = clamp(this.#y, -Y, Y)
    const drag = this.#points.size === 1 && !this.#pinched && this.#scale === 1 ? this.#delta * 0.68 : 0
    image.style.transform =
      'translate(' + (this.#x + drag) + 'px,' + this.#y + 'px) scale(' + this.#scale + ')'
    this.#stage.toggleAttribute('data-zoom', this.#scale > 1)
    const percent = Math.round(this.#scale * 100) + '%'
    if (this.#buttons.reset.textContent !== percent) {
      this.#buttons.reset.textContent = percent
      this.#buttons.reset.setAttribute('aria-label', percent + msg(this, '，恢复原始大小'))
    }
    this.#buttons.minus.disabled = this.#scale <= 1 || !image.naturalWidth
    this.#buttons.plus.disabled = this.#scale >= 4 || !image.naturalWidth
  }
}
define('grow-image-viewer', GrowImageViewer)
