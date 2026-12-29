import { spring } from '../motion/src/physics.js'
import { tracker } from '../motion/src/gesture.js'
import { svg } from '../icons/internal.js'
import { chevron, down, check, close } from '../icons/paths/core.js'
import { chevronLeft, chevronUp, gripVertical } from '../icons/paths/ui.js'
import { define, emit, mount, reduced, bindLanguage, message as msg } from './core.js'

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const wrap = (x, n) => (n ? ((x % n) + n) % n : 0)
const tau = 2 * Math.PI
const ease = (t) => 1 - (1 - clamp(t)) ** 3
const numeric = (el, name, fallback, min, max) => {
  const v = el.getAttribute(name)
  return v === null || !Number.isFinite(+v) ? fallback : clamp(+v, min, max)
}
const direction = (el) => (getComputedStyle(el).direction === 'rtl' ? -1 : 1)
const make = (root, tag, part) => {
  const el = root.ownerDocument.createElement(tag)
  if (part) el.part.add(part)
  root.append(el)
  return el
}
const paths = { left: chevronLeft, right: chevron, up: chevronUp, down, grip: gripVertical }
const icon = (key) => svg(paths[key], 19)
const common = `
  :host{display:block;min-inline-size:0;max-inline-size:100%;color:var(--grow-fg);font-size:14px;line-height:1.45}
  button,a{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border:0;
    padding:0;background:none;min-inline-size:44px;min-block-size:44px;border-radius:var(--grow-radius-control);
    transition:transform var(--grow-time-press) var(--grow-ease),background-color var(--grow-time-color)}
  button:focus-visible,a:focus-visible,[tabindex]:focus-visible{outline-offset:-3px}
  button:disabled{cursor:default;opacity:.45}
  button:not(:disabled):active{transform:translateY(1px)}
  svg{display:block;flex:none;pointer-events:none}
  @media(hover:hover){button:not(:disabled):hover{background:var(--grow-soft)}}
  @media(prefers-reduced-motion:reduce){button:active{transform:none!important}}
  @media(forced-colors:active){button,a{border:1px solid ButtonText}}
`

// Retarget from the displayed position and velocity. Dragging can change
// both directly, so keep a cached path only while its last sample matches.
class Spring {
  velocity = 0
  #path
  #sample
  #elapsed
  constructor(initial = 0) {
    this.x = this.goal = initial
  }
  step(dt, instant, stiffness = 220, damping = 24) {
    if (!instant && (this.goal !== this.x || this.velocity)) {
      if (
        this.#path?.target !== this.goal ||
        this.#sample.value !== this.x ||
        this.#sample.velocity !== this.velocity
      ) {
        this.#path = spring(this.x, this.goal, { velocity: this.velocity, stiffness, damping })
        this.#elapsed = 0
      }
      this.#sample = this.#path.at((this.#elapsed += dt * 1000))
      this.x = this.#sample.value
      this.velocity = this.#sample.velocity
      if (Math.abs(this.goal - this.x) > 0.0005 || Math.abs(this.velocity) > 0.004) return true
    }
    this.x = this.goal
    this.velocity = 0
    this.#path = undefined
    return false
  }
}

// A stopped surface keeps a single final frame; inactive cards own no RAF loop.
function frames(host, render) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false,
    frame = 0,
    last = 0,
    active = false
  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = last = 0
  }
  function tick(now) {
    frame = 0
    if (!active || !visible || host.ownerDocument.hidden || !host.isConnected) return
    const dt = Math.max(0, (now - last) / 1000)
    last = Math.max(last, now)
    const again = render(dt, media.matches)
    // A synchronous finish listener may have scheduled its own next frame.
    // Keep that frame's fresh time origin and never reschedule a detached host.
    if (frame || !active || !host.isConnected) return
    if (again && !media.matches) frame = requestAnimationFrame(tick)
    else last = 0
  }
  function wake() {
    if (!active || !host.isConnected) return
    // WebKit may deliver the existing MediaQueryList's change event later
    // than the system change. Read the current preference on new input.
    if (!visible || host.ownerDocument.hidden || reduced()) {
      stop()
      render(0, true)
    } else if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  const observer = new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting
    wake()
  })
  return {
    wake,
    stop,
    connect() {
      active = true
      const r = host.getBoundingClientRect()
      visible = r.right >= 0 && r.bottom >= 0 && r.left < innerWidth && r.top < innerHeight
      observer.observe(host)
      media.addEventListener('change', wake)
      host.ownerDocument.addEventListener('visibilitychange', wake)
      wake()
    },
    disconnect() {
      stop()
      active = visible = false
      observer.disconnect()
      media.removeEventListener('change', wake)
      host.ownerDocument.removeEventListener('visibilitychange', wake)
    }
  }
}

// Horizontal drags keep the browser's vertical pan and pinch-zoom gestures.
function dragSurface(el, handlers) {
  let session,
    moved = false
  const cancel = () => session?.(true)
  el.addEventListener('pointerdown', (event) => {
    if (event.isPrimary === false) return cancel()
    if (event.button !== 0 || handlers.disabled?.()) return
    cancel()
    moved = false
    const { clientX: x, clientY: y, pointerId: id } = event
    const doc = el.ownerDocument
    const controller = new AbortController()
    const opts = { capture: true, signal: controller.signal }
    const samples = tracker(90)
    samples.push(0, event.timeStamp)
    session = (aborted, e) => {
      controller.abort()
      session = null
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
      if (moved) {
        const dx = !aborted && e ? e.clientX - x : 0
        handlers.end(aborted, !aborted && e ? clamp(samples.push(dx, e.timeStamp) / 1000, -2, 2) : 0, dx)
      }
    }
    doc.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerId !== id) return
        const dx = e.clientX - x,
          dy = e.clientY - y
        if (!moved) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
          if (Math.abs(dx) <= Math.abs(dy)) return cancel()
          moved = true
          try {
            el.setPointerCapture(id)
          } catch {
            /* Already released. */
          }
          handlers.start?.()
        }
        if (e.cancelable) e.preventDefault()
        samples.push(dx, e.timeStamp)
        handlers.move(dx, e)
      },
      opts
    )
    for (const type of ['pointerup', 'pointercancel'])
      doc.addEventListener(
        type,
        (e) => {
          if (e.pointerId === id) session?.(type === 'pointercancel', e)
        },
        opts
      )
    el.addEventListener(
      'lostpointercapture',
      (e) => {
        if (e.target === el && e.pointerId === id) cancel()
      },
      opts
    )
    doc.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && moved) {
          e.preventDefault()
          cancel()
        }
      },
      opts
    )
    doc.defaultView.addEventListener('blur', cancel, { signal: controller.signal })
  })
  el.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      moved = false
    },
    true
  )
  el.addEventListener('dragstart', (e) => e.preventDefault())
  return cancel
}

const cardCSS =
  common +
  `
  :host{width:100%}
  [part=stage]{position:relative;isolation:isolate;perspective:1600px;user-select:none;touch-action:pan-y pinch-zoom}
  [part=stage]>:is(button,a){position:absolute;inset:0;display:flex;width:100%;height:100%;
    z-index:3;color:inherit;touch-action:pan-y pinch-zoom;background:none!important;transform:none!important}
  [part=stage]>:is(button,a):focus-visible{outline-offset:4px}
  ::slotted(img){display:block;inline-size:100%;block-size:100%;object-fit:cover}
  [part=cover], [part=front], [part=back]{overflow-wrap:anywhere}
`

export class GrowTiltCard extends HTMLElement {
  static observedAttributes = ['flipped', 'disabled', 'label', 'aria-label', 'tilt']
  #body
  #stage
  #button
  #front
  #back
  #cancel
  #flip = new Spring()
  #yaw = new Spring()
  #pitch = new Spring()
  #lightX = new Spring(0.34)
  #lightY = new Spring(0.22)
  #motion = frames(this, (dt, now) => this.#render(dt, now))
  constructor() {
    super()
    const r = mount(
      this,
      `
      <div part="stage">
        <div part="body">
          <div part="front" id="front"><slot name="art" aria-hidden="true"></slot><div part="foil"></div><slot name="front"></slot><slot></slot></div>
          <div part="back" id="back"><div part="foil"></div><slot name="back"></slot></div>
        </div>
        <button type="button" part="flip"></button>
      </div>`,
      cardCSS +
        `
      [part=stage]{aspect-ratio:var(--grow-tilt-ratio,1.62);border-radius:var(--grow-radius-panel)}
      [part=flip]{border-radius:inherit}
      [part=body]{position:absolute;inset:0;border-radius:inherit;transform-style:preserve-3d;will-change:auto}
      [part=body]>div,[part=body]>i{position:absolute;inset:0;border-radius:inherit}
      [part=body]>i{background:linear-gradient(130deg,#7b8d93,#374254 32%,#91a9bd 60%,#35414f);pointer-events:none}
      [part=body]>div{
        --base:linear-gradient(138deg,color-mix(in srgb,var(--grow-secondary) 27%,#080f20),#122237 35%,color-mix(in srgb,var(--grow-glow) 31%,#0a1c2b) 80%,#0e2034);
        --spectrum:linear-gradient(125deg,transparent 20%,color-mix(in srgb,var(--grow-secondary) 54%,transparent),color-mix(in srgb,var(--grow-glow) 64%,transparent),color-mix(in srgb,var(--grow-accent) 55%,transparent),transparent 65%);
        display:flex;flex-direction:column;justify-content:center;isolation:isolate;backface-visibility:hidden;
        overflow:hidden;color:white;background:var(--base);text-shadow:0 1px 4px #06102b88;
        box-shadow:inset 0 0 0 1px #ffffff30,0 14px 28px -14px #06132f70
      }
      [part=front]{--lx:var(--x);transform:translateZ(5px)}
      [part=body]:not([data-reverse]) [part=back],[part=body][data-reverse] [part=front]{visibility:hidden}
      [part=back]{--lx:calc(100% - var(--x));transform:rotateY(180deg) translateZ(5px)}
      slot:not([name=art]){display:block;padding:0 8%;position:relative;z-index:2}
      slot[name=art]{position:absolute;inset:-6%;display:block;opacity:.62;transform:translate(var(--offset-x),var(--offset-y))}
      [part=body]>div::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;
        background:linear-gradient(95deg,#06162673,transparent 90%)}
      :host([material=pearl]) [part=body]>div::before{background:linear-gradient(95deg,#ffffff65,transparent)}
      [part=foil]{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;
        background:radial-gradient(ellipse at var(--lx) var(--y),#e5fffd8c,transparent 24%),var(--spectrum);
        background-size:100% 100%,240% 240%;background-position:center,var(--lx) var(--y);opacity:.8}
      [part=foil]::after{content:'';position:absolute;inset:0;background:repeating-radial-gradient(
        ellipse at var(--lx) var(--y),transparent 0 7px,#b9fff050 7.4px,transparent 8px 12px);opacity:.45}
      [part=body]>div::after{content:'';position:absolute;inset:0;padding:1.5px;border-radius:inherit;pointer-events:none;
        background:radial-gradient(ellipse at var(--lx) var(--y),#fff,#b4fffbba 34%,transparent 68%);
        mask:linear-gradient(black 0 0) content-box,linear-gradient(black 0 0);mask-composite:exclude}
      :host([material=rainbow]) [part=foil],:host([material=sparkle]) [part=foil]{
        --spectrum:repeating-linear-gradient(115deg,#5f84fd88,#ca88fa99,#ff7c975e,#fdce8a8a,#52eeceb0,#5f84fd88 30%);
        mix-blend-mode:color-dodge;opacity:.67}
      :host([material=sparkle]) [part=foil]::after{
        background:radial-gradient(#fff 25%,transparent 31%) 0 0/6px 6px;
        mask:radial-gradient(ellipse at var(--lx) var(--y),#000,transparent 44%);opacity:.98}
      :host([material=pearl]) [part=body]>div{
        --base:linear-gradient(135deg,#fbfbfe,#e9f1f6 42%,#eef3ff);
        color:#111b3b;text-shadow:none}
      :host([material=pearl]) slot[name=art]{opacity:.14}
      :host([material=pearl]) [part=foil]{mix-blend-mode:multiply;
        --spectrum:linear-gradient(128deg,#97e7f2,#e2cafe,#ffdbe4,#a9efd7,#f7f2d7);
        mask:radial-gradient(ellipse,transparent 10%,#000 90%)}
      :host([material=chrome]) [part=body]>div{--base:linear-gradient(155deg,#344253,#515e71,#222c37)}
      :host([material=chrome]) [part=foil]{--spectrum:linear-gradient(125deg,transparent 25%,#ffffffb8,#a4d9ff50,transparent 58%);
        background-position:center,calc(100% - var(--lx)) calc(100% - var(--y))}
      :host([material=etched]) [part=foil]{background:repeating-radial-gradient(
        circle at 70% 48%,#68f5cc70 0 1px,transparent 1px 4px);
        mask:radial-gradient(circle at var(--lx) var(--y),#000,transparent 75%)}
      @media(forced-colors:active){[part=foil],slot[name=art]{display:none}[part=body]>div{border:1px solid CanvasText}}
    `
    )
    this.#stage = r.querySelector('[part=stage]')
    this.#body = r.querySelector('[part=body]')
    this.#button = r.querySelector('button')
    this.#front = r.querySelector('#front')
    this.#back = r.querySelector('#back')
    for (let i = -4; i <= 4; i += 2) {
      const slab = this.ownerDocument.createElement('i')
      this.#body.prepend(slab)
      slab.style.transform = 'translateZ(' + i + 'px)'
      slab.setAttribute('aria-hidden', 'true')
    }
    r.querySelector('slot[name=back]').addEventListener('slotchange', () => this.#sync())
    this.#stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch') this.#aim(e)
    })
    this.#stage.addEventListener('pointerleave', () => this.#rest())
    this.#cancel = dragSurface(this.#stage, {
      disabled: () => this.disabled,
      move: (_dx, e) => this.#aim(e),
      end: () => this.#rest()
    })
    this.#button.addEventListener('click', () => this.flip())
  }
  get label() {
    return this.getAttribute('label') || this.getAttribute('aria-label') || msg(this, '翻转卡片')
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get flipped() {
    return this.hasAttribute('flipped')
  }
  set flipped(v) {
    this.toggleAttribute('flipped', !!v)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  get tilt() {
    return numeric(this, 'tilt', 12, 0, 24)
  }
  set tilt(v) {
    this.setAttribute('tilt', String(v))
  }
  get material() {
    return this.getAttribute('material') || 'prism'
  }
  set material(v) {
    this.setAttribute('material', v)
  }
  flip(value = !this.flipped) {
    if (this.disabled || this.#button.hidden || !!value === this.flipped) return
    this.flipped = value
    emit(this, 'change', { flipped: this.flipped })
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    this.#sync()
    this.#render(0, true)
    this.#motion.connect()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#cancel()
    this.#motion.disconnect()
    this.#rest()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#sync()
  }
  #sync() {
    const available = this.#back.querySelector('slot').assignedNodes().length > 0
    const active = available && this.flipped
    this.#button.hidden = !available
    this.#button.disabled = this.disabled
    this.#button.setAttribute('aria-label', this.label)
    this.#button.setAttribute('aria-pressed', String(active))
    this.#button.setAttribute('aria-describedby', active ? 'back' : 'front')
    this.#front.inert = active
    this.#back.inert = !active
    this.#front.setAttribute('aria-hidden', String(active))
    this.#back.setAttribute('aria-hidden', String(!active))
    this.#flip.goal = active ? 1 : 0
    if (this.disabled) this.#rest()
    this.#motion.wake()
  }
  #aim(event) {
    if (this.disabled || reduced()) return
    const box = this.#stage.getBoundingClientRect()
    if (!box.width || !box.height) return
    const x = clamp((event.clientX - box.left) / box.width)
    const y = clamp((event.clientY - box.top) / box.height)
    this.#yaw.goal = 2 * x - 1
    this.#pitch.goal = 1 - 2 * y
    this.#lightX.goal = x
    this.#lightY.goal = y
    this.#motion.wake()
  }
  #rest() {
    this.#yaw.goal = this.#pitch.goal = 0
    this.#lightX.goal = 0.34
    this.#lightY.goal = 0.22
    this.#motion.wake()
  }
  #render(dt, instant) {
    if (instant) {
      this.#yaw.goal = this.#pitch.goal = 0
      this.#lightX.goal = 0.34
      this.#lightY.goal = 0.22
    }
    const active = [
      this.#flip.step(dt, instant, 70, 11),
      this.#yaw.step(dt, instant, 140, 15),
      this.#pitch.step(dt, instant, 140, 15),
      this.#lightX.step(dt, instant, 160, 25.3),
      this.#lightY.step(dt, instant, 160, 25.3)
    ]
    const style = this.#body.style
    const v = this.#flip.x
    // Engines that flatten a 3D subtree may draw every layer in DOM order.
    // Choose the visible face from its instantaneous normal, not the target.
    const yaw = v * 180 + this.#yaw.x * this.tilt
    this.#body.toggleAttribute('data-reverse', Math.cos((yaw * Math.PI) / 180) < 0)
    style.transform =
      'translateZ(' +
      (Math.abs(Math.sin(v * Math.PI)) * 40 - 5) +
      'px) rotateX(' +
      this.#pitch.x * this.tilt +
      'deg) rotateY(' +
      yaw +
      'deg)'
    style.setProperty('--x', this.#lightX.x * 100 + '%')
    style.setProperty('--y', this.#lightY.x * 100 + '%')
    style.setProperty('--offset-x', this.#yaw.x * -4 + '%')
    style.setProperty('--offset-y', this.#pitch.x * 4 + '%')
    return active.some(Boolean)
  }
}
define('grow-tilt-card', GrowTiltCard)

export class GrowBookCard extends HTMLElement {
  static observedAttributes = ['open', 'href', 'label', 'aria-label', 'hinge', 'angle']
  #stage
  #button
  #link
  #pages = []
  #hover = false
  #focus = false
  #suppressed = false
  #target = false
  #motion = frames(this, (dt, snap) => this.#draw(dt, snap))
  constructor() {
    super()
    const r = mount(
      this,
      `
      <div part="stage">
        <i part="shadow" aria-hidden="true"></i><i part="lift" aria-hidden="true"></i>
        <div part="spine"><div part="board" aria-hidden="true"></div></div>
        <button part="toggle" type="button"></button><a part="link" hidden></a>
      </div>`,
      cardCSS +
        `
      [part=stage]{aspect-ratio:var(--grow-book-ratio,1.15);perspective:1100px;perspective-origin:30% 50%;
        border-radius:var(--grow-radius-panel);--hinge:0% 50%;--paper:var(--grow-surface)}
      :host([hinge=right]) [part=stage]{--hinge:100% 50%;perspective-origin:70% 50%}
      :host([hinge=top]) [part=stage]{--hinge:50% 0%;perspective-origin:50% 30%}
      [part=stage]>:is(button,a){border-radius:inherit}
      [part=stage]>i{position:absolute;inset:54% 6px 0;pointer-events:none;border-radius:inherit;background:#0b1a2c;
        opacity:calc(.2 - var(--o,0) * .2);filter:blur(6px);transform:translateY(3px)}
      [part=stage]>[part=lift]{inset:35% 2px 0;opacity:calc(var(--o,0) * .26);filter:blur(18px);transform:translateY(20px)}
      [part=spine]{position:absolute;inset:0;transform:translateZ(-3px);transform-style:preserve-3d;border-radius:inherit}
      [part=spine]>div{position:absolute;inset:0;transform-origin:var(--hinge);backface-visibility:hidden;
        overflow:hidden;background:var(--paper);border:1px solid var(--grow-line);border-radius:inherit}
      [part=spine]>[part=board]{inset:6px;border-radius:14px;background:var(--grow-soft)}
      [part=spine]>[part=page]{inset:7px 7px 7px 3px;border-radius:12px;
        background:linear-gradient(90deg,#00000016,transparent 30%),var(--paper)}
      :host([hinge=right]) [part=spine]>[part=page]{inset:7px 3px 7px 7px}
      :host([hinge=top]) [part=spine]>[part=page]{inset:3px 7px 7px}
      [part=page]::before{content:'';position:absolute;inset:20% 8%;
        background:repeating-linear-gradient(var(--grow-line) 0 2px,transparent 2px 13px)}
      [part=page]::after{content:'';position:absolute;inset:0;opacity:var(--shade,0);
        background:linear-gradient(90deg,#07172350,#07172318 55%,transparent 85%)}
      [part=spine]>[part=cover]{display:flex;align-items:stretch;isolation:isolate}
      [part=cover] slot{display:flex;flex-direction:column;align-items:stretch;justify-content:center;
        flex:1;min-width:0;padding:var(--grow-book-padding,9%)}
      :host([variant=linen]) [part=cover]{background:linear-gradient(130deg,#315b52,#103836 75%);color:#f6f3e5;
        border-color:#ffffff35;font-family:Georgia,serif}
      :host([variant=linen]) [part=cover]::after{content:'';position:absolute;inset:0;pointer-events:none;
        background:repeating-linear-gradient(90deg,#ffffff10 0 1px,transparent 1px 3px),
          repeating-linear-gradient(0deg,#0001 0 1px,transparent 1px 3px),
          linear-gradient(90deg,transparent 3%,#0003 5%,#fff2 6%,transparent 8%)}
      :host([variant=mono]) [part=cover]{background:radial-gradient(var(--grow-line) .8px,transparent 1px) 0 0/14px 14px,var(--grow-surface)}
      @media(prefers-reduced-motion:reduce){[part=stage][data-open] [part=cover]{border-color:var(--grow-focus)}}
    `
    )
    this.#stage = r.querySelector('[part=stage]')
    this.#button = r.querySelector('button')
    this.#link = r.querySelector('a')
    const spine = r.querySelector('[part=spine]')
    for (let i = 4; i >= 0; i--) {
      const el = make(spine, 'div', i ? 'page' : 'cover')
      if (i) el.setAttribute('aria-hidden', 'true')
      else {
        el.id = 'book-title'
        make(el, 'slot')
      }
      this.#pages.unshift({ el, turn: new Spring(), delay: 0 })
    }
    this.#button.onclick = () => this.toggle()
    this.#stage.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return
      this.#hover = true
      this.#suppressed = false
      this.#update()
    })
    this.#stage.addEventListener('pointerleave', () => {
      this.#hover = false
      this.#update()
    })
    this.#stage.addEventListener('focusin', (e) => {
      this.#focus = e.target.matches(':focus-visible')
      if (this.#focus) this.#suppressed = false
      this.#update()
    })
    this.#stage.addEventListener('focusout', () => {
      this.#focus = false
      this.#update()
    })
    this.#stage.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.#target) {
        e.preventDefault()
        this.#suppressed = true
        this.toggle(false)
      }
    })
  }
  get open() {
    return this.hasAttribute('open')
  }
  set open(v) {
    this.toggleAttribute('open', !!v)
  }
  get label() {
    return this.getAttribute('label') || this.getAttribute('aria-label') || ''
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get href() {
    return this.getAttribute('href') ?? ''
  }
  set href(v) {
    if (v) this.setAttribute('href', v)
    else this.removeAttribute('href')
  }
  get angle() {
    return numeric(this, 'angle', 42, 8, 62)
  }
  set angle(v) {
    this.setAttribute('angle', String(v))
  }
  get hinge() {
    return this.getAttribute('hinge') || 'left'
  }
  set hinge(v) {
    this.setAttribute('hinge', v)
  }
  get variant() {
    return this.getAttribute('variant') || 'plain'
  }
  set variant(v) {
    this.setAttribute('variant', v)
  }
  toggle(value = !this.open) {
    const changed = !!value !== this.open
    this.#suppressed = !value
    this.open = value
    this.#update()
    if (changed) emit(this, 'change', { open: this.open })
  }
  connectedCallback() {
    this.#sync()
    this.#draw(0, true)
    this.#motion.connect()
  }
  disconnectedCallback() {
    this.#motion.disconnect()
    this.#hover = this.#focus = this.#suppressed = false
  }
  attributeChangedCallback(name) {
    if (name === 'open') this.#suppressed = !this.open
    if (this.isConnected) this.#sync()
  }
  #sync() {
    let safe = false
    if (this.href)
      try {
        safe = ['http:', 'https:', 'tel:', 'mailto:'].includes(
          new URL(this.href, this.ownerDocument.baseURI).protocol
        )
      } catch {}
    this.#button.hidden = safe
    this.#button.setAttribute('aria-pressed', String(this.open))
    this.#link.hidden = !safe
    if (safe) this.#link.href = this.href
    else this.#link.removeAttribute('href')
    const target = safe ? this.#link : this.#button
    const name = this.label
    if (name) {
      target.removeAttribute('aria-labelledby')
      target.setAttribute('aria-label', name)
    } else {
      target.removeAttribute('aria-label')
      target.setAttribute('aria-labelledby', 'book-title')
    }
    this.#update()
  }
  #update() {
    const visible = this.open || (!this.#suppressed && (this.#focus || this.#hover))
    if (this.#target !== visible) {
      this.#target = visible
      this.#stage.toggleAttribute('data-open', visible)
      this.#pages.forEach(({ turn }, i) => {
        const page = this.#pages[i]
        page.delay = Math.abs(turn.velocity) > 0.01 ? 0 : (visible ? i : 4 - i) * 0.028
      })
    }
    this.#motion.wake()
  }
  #draw(dt, snap) {
    const move = this.#target && !reduced()
    const axis = this.hinge === 'top' ? 'X' : 'Y'
    const sign = this.hinge === 'right' || this.hinge === 'top' ? 1 : -1
    let prior = 0,
      active = false
    this.#pages.forEach((page, i) => {
      const { el, turn } = page
      // Split the frame at the scheduled start of this page. Only its
      // remaining time belongs to the new target, even at a low refresh rate.
      const waiting = clamp(page.delay, 0, dt)
      page.delay -= dt
      if (waiting && !snap) turn.step(waiting, false, 240, 26.6)
      if (page.delay <= 0 || snap) {
        turn.goal = move ? 1 : 0
        if (turn.step(dt - waiting, snap, 240, 26.6)) active = true
      } else active = true
      const angle = turn.x * this.angle * 0.7 ** i
      const gap = Math.max(0, prior - angle)
      el.style.transform = 'translateZ(' + (5 - i) * 0.6 + 'px) rotate' + axis + '(' + angle * sign + 'deg)'
      if (i) el.style.setProperty('--shade', clamp(gap / 6) * clamp(1 - gap / 30))
      else this.#stage.style.setProperty('--o', clamp(turn.x))
      prior = angle
    })
    return active
  }
}
define('grow-book-card', GrowBookCard)

export class GrowOrbit extends HTMLElement {
  static observedAttributes = ['index', 'mode', 'label', 'aria-label', 'dir']
  #root
  #stage
  #slot
  #caption
  #tiles = []
  #styles = new Map()
  #position = new Spring()
  #depth = new Spring(1)
  #motion = frames(this, (dt, snap) => this.#render(dt, snap))
  #cancel
  #dragging = false
  #writing = false
  #size = new ResizeObserver(() => this.#motion.wake())
  #labels = new MutationObserver(() => this.#status())
  constructor() {
    super()
    const root = mount(
      this,
      `
      <div role="region" aria-roledescription="环形画廊">
        <div part="stage" role="group" tabindex="0" aria-label="左右方向键切换"><slot></slot></div>
        <div part="controls">
          <button part="previous" type="button" aria-label="上一张">${icon('left')}</button>
          <div part="caption" aria-live="polite" aria-atomic="true"><strong></strong><span></span></div>
          <button part="next" type="button" aria-label="下一张">${icon('right')}</button>
        </div>
      </div>`,
      common +
        `
      [part=stage]{display:block;position:relative;overflow:clip;isolation:isolate;user-select:none;touch-action:pan-y pinch-zoom;
        border-radius:var(--grow-radius-panel);perspective:var(--depth,900px);cursor:grab;aspect-ratio:1.58;max-height:320px}
      [part=stage][data-drag]{cursor:grabbing}
      slot{display:contents}
      ::slotted(*){position:absolute;display:block;inset:50% auto auto 50%;margin:0;
        inline-size:min(44%,236px);block-size:79%;object-fit:cover;border-radius:var(--grow-radius-panel);
        pointer-events:none;user-select:none;overflow:hidden;transform:var(--g-orbit-pose);
        opacity:var(--g-orbit-alpha);filter:blur(var(--g-orbit-blur));z-index:var(--g-orbit-depth)}
      [part=controls]{display:flex;align-items:center;justify-content:center;gap:12px}
      [part=caption]{display:grid;min-inline-size:82px;text-align:center;overflow-wrap:anywhere;gap:3px;padding-block:4px}
      [part=caption] span{font-size:12px;color:var(--grow-muted);font-variant-numeric:tabular-nums}
      button{background:var(--grow-surface);border:1px solid var(--grow-line);border-radius:50%;flex:none}
      button:dir(rtl) svg{transform:scaleX(-1)}
    `
    )
    this.#root = root.querySelector('[role=region]')
    this.#stage = root.querySelector('[part=stage]')
    this.#slot = root.querySelector('slot')
    this.#caption = root.querySelector('[part=caption]')
    this.#slot.addEventListener('slotchange', () => this.#sync())
    root.querySelector('[part=previous]').onclick = () => this.previous()
    root.querySelector('[part=next]').onclick = () => this.next()
    this.#root.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      const next = {
        ArrowLeft: this.index - direction(this),
        ArrowRight: this.index + direction(this),
        Home: 0,
        End: this.count - 1
      }[e.key]
      if (typeof next === 'number') {
        e.preventDefault()
        this.goTo(next)
      }
    })
    let start = 0,
      step = 0
    this.#cancel = dragSurface(this.#stage, {
      disabled: () => this.count < 2,
      start: () => {
        this.#motion.stop()
        start = this.#position.x
        step = Math.max(1, this.#stride()) * direction(this)
        this.#dragging = true
        this.#stage.setAttribute('data-drag', '')
      },
      move: (dx) => {
        this.#position.x = start - dx / step
        this.#draw()
      },
      end: (cancel, v, dx) => {
        if (!cancel) this.#position.x = start - dx / step
        this.#dragging = false
        this.#stage.removeAttribute('data-drag')
        this.#position.velocity = cancel ? 0 : (-v * 1000) / step
        if (cancel) this.#motion.wake()
        else this.#select(Math.round(this.#position.x + clamp(this.#position.velocity * 0.095, -1.4, 1.4)))
      }
    })
    this.#stage.addEventListener('click', (e) => {
      const box = this.#stage.getBoundingClientRect()
      const relative = (e.clientX - box.left - box.width / 2) / this.#stride()
      if (Math.abs(relative) > 0.48) this.#select(this.#position.goal + Math.sign(relative) * direction(this))
    })
  }
  get count() {
    return this.#tiles.length
  }
  get index() {
    return wrap(Math.trunc(numeric(this, 'index', 0, -1e9, 1e9)), this.count)
  }
  set index(v) {
    this.setAttribute('index', String(v))
  }
  get mode() {
    return this.getAttribute('mode') === 'inside' ? 'inside' : 'outside'
  }
  set mode(v) {
    this.setAttribute('mode', v)
  }
  get label() {
    return this.getAttribute('label') || this.getAttribute('aria-label') || msg(this, '作品')
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  next() {
    this.#select(this.#position.goal + 1)
  }
  previous() {
    this.#select(this.#position.goal - 1)
  }
  goTo(i) {
    if (!Number.isFinite(i) || !this.count) return
    const delta = wrap(Math.trunc(i) - this.#position.goal, this.count)
    this.#select(this.#position.goal + (delta > this.count / 2 ? delta - this.count : delta))
  }
  connectedCallback() {
    bindLanguage(this, () => this.#status())
    this.#size.observe(this.#stage)
    this.#labels.observe(this, {
      subtree: true,
      attributes: true,
      attributeFilter: ['alt', 'data-label', 'aria-label']
    })
    this.#sync()
    this.#motion.connect()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#cancel()
    this.#size.disconnect()
    this.#labels.disconnect()
    this.#motion.disconnect()
    for (const item of this.#styles.keys()) this.#restore(item)
    this.#tiles = []
  }
  attributeChangedCallback(name, prev, next) {
    if (!this.isConnected || prev === next || this.#writing) return
    if (name === 'index') {
      const n = this.count
      this.#position.goal = this.index + (n ? Math.round((this.#position.x - this.index) / n) * n : 0)
      this.#cancel()
    }
    this.#status()
    this.#motion.wake()
  }
  #stride() {
    const w = this.#stage.clientWidth
    return Math.min(w * 0.44, 236) + Math.min(20, w * 0.036)
  }
  #select(next) {
    if (!this.count) return
    const index = wrap(next, this.count)
    const old = this.index
    this.#position.goal = next
    this.#writing = true
    this.index = index
    this.#writing = false
    this.#status()
    this.#motion.wake()
    if (old !== index) emit(this, 'change', { index })
  }
  #restore(item) {
    const { inert, hidden, values } = this.#styles.get(item)
    item.inert = inert
    if (hidden === null) item.removeAttribute('aria-hidden')
    else item.setAttribute('aria-hidden', hidden)
    for (const [name, value] of values) item.style.setProperty(name, value)
    this.#styles.delete(item)
  }
  #sync() {
    if (!this.isConnected) return
    this.#cancel()
    const next = this.#slot.assignedElements()
    for (const item of this.#styles.keys()) if (!next.includes(item)) this.#restore(item)
    this.#tiles = next
    for (const item of next)
      if (!this.#styles.has(item)) {
        const names = ['--g-orbit-pose', '--g-orbit-depth', '--g-orbit-alpha', '--g-orbit-blur']
        this.#styles.set(item, {
          inert: item.inert,
          hidden: item.getAttribute('aria-hidden'),
          values: names.map((name) => [name, item.style.getPropertyValue(name)])
        })
      }
    this.#position.x = this.#position.goal = this.index
    this.#position.velocity = 0
    this.#status()
    this.#draw()
  }
  #status() {
    this.#root.setAttribute('aria-label', this.label)
    this.#depth.goal = this.mode === 'inside' ? -1 : 1
    const active = this.#tiles[this.index]
    this.#tiles.forEach((item, i) => {
      const initial = this.#styles.get(item)
      item.inert = i !== this.index || initial.inert
      if (i !== this.index) item.setAttribute('aria-hidden', 'true')
      else if (initial.hidden === null) item.removeAttribute('aria-hidden')
      else item.setAttribute('aria-hidden', initial.hidden)
    })
    this.#caption.querySelector('strong').textContent =
      active?.getAttribute('data-label') ||
      active?.getAttribute('alt') ||
      active?.getAttribute('aria-label') ||
      ''
    this.#caption.querySelector('span').textContent = this.count
      ? this.index + 1 + ' / ' + this.count
      : msg(this, '暂无内容')
    for (const button of this.#root.querySelectorAll('button')) button.disabled = this.count < 2
  }
  #render(dt, snap) {
    if (this.#dragging) return false
    const moving = this.#position.step(dt, snap, 205, 24)
    const turning = this.#depth.step(dt, snap, 132, 22)
    this.#draw()
    return moving || turning
  }
  #draw() {
    const n = this.count
    if (!n) return
    const depth = this.#depth.x,
      outer = clamp((depth + 1) * 0.5)
    const angle = tau / Math.max(n, 7)
    const radius = this.#stride() / Math.sin(angle)
    const dir = direction(this)
    this.#stage.style.setProperty('--depth', 540 + 620 * outer + 'px')
    this.#tiles.forEach((item, i) => {
      const offset = wrap(i - this.#position.x + n / 2, n) - n / 2
      const phase = offset * angle * dir
      const distance = 1 - Math.cos(phase)
      const x = Math.sin(phase) * radius
      const z = -Math.min(250, distance * radius) * depth
      const rotation = clamp(phase, -1.7, 1.7) * depth * 39
      const fade = clamp((n / 2 - Math.abs(offset)) * 3) * clamp((Math.PI / 2 - Math.abs(phase)) / 0.32)
      const alpha = n === 1 ? 1 : fade * clamp(1 - distance * 0.46, 0.08, 1)
      const style = item.style
      style.setProperty(
        '--g-orbit-pose',
        'translate3d(calc(-50% + ' + x + 'px),-50%,' + z + 'px) rotateY(' + rotation + 'deg)'
      )
      style.setProperty('--g-orbit-alpha', String(alpha))
      style.setProperty('--g-orbit-blur', Math.min(10, distance * 3.6 * outer) + 'px')
      style.setProperty('--g-orbit-depth', String(Math.round(500 + z)))
    })
  }
}
define('grow-orbit', GrowOrbit)

const segments = globalThis.Intl?.Segmenter
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null
function graphemes(text) {
  if (segments) return Array.from(segments.segment(text), (part) => part.segment)
  const units = []
  for (const point of text) {
    if (
      units.length &&
      (/^[\p{Mark}\u200d\uFE0F\u{1F3FB}-\u{1F3FF}]$/u.test(point) || units.at(-1).endsWith('\u200d'))
    )
      units[units.length - 1] += point
    else units.push(point)
  }
  return units
}

export class GrowStream extends HTMLElement {
  #output
  #stable
  #queue = []
  #position = 0
  #credit = 0
  #deadline = 0
  #lastWrite = 0
  #received = ''
  #shown = ''
  #streaming = false
  #initialized = false
  #motion = frames(this, (dt, snap) => this.#draw(dt, snap))
  constructor() {
    super()
    const r = mount(
      this,
      '<span part="output" aria-live="polite" aria-atomic="true"></span>',
      `
      :host{display:block;min-inline-size:0;color:var(--grow-fg);line-height:1.75;
        white-space:pre-wrap;overflow-wrap:anywhere;text-align:start}
      [part=output]{white-space:inherit}
      [part=fragment]{animation:soft 210ms var(--grow-ease) both}
      :host([effect=rise]) [part=fragment]{position:relative;animation-name:rise}
      :host([effect=blur]) [part=fragment]{animation-name:clear}
      :host([effect=plain]) [part=fragment]{animation:none}
      @keyframes soft{from{color:var(--grow-focus);opacity:.25}to{color:inherit;opacity:1}}
      @keyframes rise{from{top:2px;opacity:.15}to{top:0;opacity:1}}
      @keyframes clear{from{filter:blur(2px);opacity:.38}to{filter:blur(0);opacity:1}}
    `
    )
    this.#output = r.querySelector('[part=output]')
    this.#stable = this.ownerDocument.createTextNode('')
    this.#output.append(this.#stable)
  }
  connectedCallback() {
    if (!this.#initialized && this.textContent) this.reset(this.textContent)
    this.#motion.connect()
  }
  disconnectedCallback() {
    this.#motion.disconnect()
  }
  get speed() {
    return numeric(this, 'speed', 60, 5, 500)
  }
  set speed(v) {
    this.setAttribute('speed', String(v))
  }
  get effect() {
    return this.getAttribute('effect') || 'soft'
  }
  set effect(v) {
    this.setAttribute('effect', v)
  }
  get text() {
    return this.#received
  }
  set text(value) {
    this.reset(value)
  }
  get displayedText() {
    return this.#shown
  }
  get streaming() {
    return this.#streaming
  }
  get pending() {
    return this.#queue.length - this.#position
  }
  write(chunk) {
    if (typeof chunk !== 'string') throw new TypeError('grow-stream.write expects a string')
    if (!chunk) return
    this.#initialized = this.#streaming = true
    this.#deadline = 0
    this.#lastWrite = performance.now()
    this.#received += chunk
    this.#output.setAttribute('aria-busy', 'true')
    // Re-segment the last two pending clusters. A transport may split a
    // surrogate pair, a combining mark or a multi-person emoji across writes.
    const retained = Math.min(2, this.pending)
    const tail = retained ? this.#queue.splice(-retained).join('') : ''
    for (const part of graphemes(tail + chunk)) this.#queue.push(part)
    this.#motion.wake()
  }
  finish() {
    if (!this.#streaming || this.#deadline) return
    this.#deadline = performance.now() + 300
    this.#motion.wake()
  }
  cancel() {
    if (!this.#streaming) return
    this.#received = this.#shown
    this.#end('cancel')
  }
  reset(text = '') {
    if (typeof text !== 'string') throw new TypeError('grow-stream.reset expects a string')
    this.#initialized = true
    this.#end()
    this.#shown = this.#received = this.#stable.data = text
  }
  #end(type) {
    this.#motion.stop()
    this.#streaming = false
    this.#queue = []
    this.#position = this.#credit = this.#deadline = 0
    this.#settle(Infinity)
    this.#output.removeAttribute('aria-busy')
    if (type) emit(this, type, { text: this.#shown })
  }
  #settle(now) {
    let node = this.#stable.nextSibling
    while (node && node.readyAt <= now) {
      this.#stable.appendData(node.textContent)
      node.remove()
      node = this.#stable.nextSibling
    }
  }
  #draw(dt, snap) {
    const now = performance.now()
    this.#settle(snap ? Infinity : now)
    if (!this.#streaming) return false
    const instant = snap || !!(this.#deadline && this.#deadline <= now)
    const broken = !this.#deadline && /[\uD800-\uDBFF\u200d]$/.test(this.#queue.at(-1) ?? '')
    const held = broken
      ? Math.min(2, this.pending)
      : !instant && !this.#deadline && now - this.#lastWrite < 80 && this.pending
        ? 1
        : 0
    const available = this.pending - held
    const seconds = this.#deadline ? Math.max(0.001, (this.#deadline - now) / 1000) : 0.4
    this.#credit += dt * Math.max(this.speed, this.pending / seconds)
    let take = instant ? available : Math.min(available, Math.floor(this.#credit))
    if (take) {
      while (take < available && /^[，。？！、；：…）」』】,.!?]$/u.test(this.#queue[this.#position + take]))
        take++
      const text = this.#queue.slice(this.#position, this.#position + take).join('')
      this.#shown += text
      this.#credit = Math.max(0, this.#credit - take)
      this.#position += take
      if (this.#position > 1024 || !this.pending) {
        this.#queue = this.#queue.slice(this.#position)
        this.#position = 0
      }
      if (instant || this.effect === 'plain') {
        this.#settle(Infinity)
        this.#stable.appendData(text)
      } else {
        const fragment = make(this.#output, 'span', 'fragment')
        fragment.textContent = text
        fragment.readyAt = now + 220
      }
    }
    if (this.#deadline && !this.pending) {
      this.#end('finish')
      return false
    }
    if (!this.pending) this.#credit = 0
    return !!this.#stable.nextSibling || (this.pending > 0 && (!broken || this.pending > held))
  }
}
define('grow-stream', GrowStream)

const labels = {
  thinking: '思考中',
  working: '处理中',
  waiting: '等待确认',
  done: '已完成',
  error: '处理失败'
}
const curves = new Map()
const samples = 240

// Sample by arc length so the head travels at a consistent speed through
// tight curves. Equal counts also allow a direct morph between two states.
function curve(shape, petals) {
  const key = shape + petals
  if (curves.has(key)) return curves.get(key)
  const raw = []
  let length = 0
  for (let i = 0; i <= samples * 3; i++) {
    const a = (tau * i) / (samples * 3)
    let x, y
    if (shape === 'knot') {
      x = 32 + 16 * Math.sin(a) - 8 * Math.sin((petals - 1) * a)
      y = 32 - 16 * Math.cos(a) - 8 * Math.cos((petals - 1) * a)
    } else {
      const radius =
        shape === 'ripple'
          ? 20 + 4 * Math.cos((petals + 1) * a)
          : 4 + 20 * (0.5 + 0.5 * Math.cos(petals * a)) ** 0.72
      x = 32 + Math.sin(a) * radius
      y = 32 - Math.cos(a) * radius
    }
    if (i) length += Math.hypot(x - raw[i - 1].x, y - raw[i - 1].y)
    raw.push({ x, y, length })
  }
  const points = new Float32Array(samples * 2)
  let j = 1
  for (let i = 0; i < samples; i++) {
    const target = (length * i) / samples
    while (raw[j].length < target) j++
    const a = raw[j - 1],
      b = raw[j],
      u = (target - a.length) / (b.length - a.length || 1)
    points[i * 2] = a.x + (b.x - a.x) * u
    points[i * 2 + 1] = a.y + (b.y - a.y) * u
  }
  const data = { points, length }
  curves.set(key, data)
  return data
}
function drawCurve(points) {
  let d = 'M'
  for (let i = 0; i < points.length; i += 2) d += points[i].toFixed(2) + ' ' + points[i + 1].toFixed(2) + ' '
  return d + 'Z'
}
export class GrowLoader extends HTMLElement {
  static observedAttributes = ['state', 'shape', 'label', 'size', 'paused']
  #motion = frames(this, (dt, snap) => this.#draw(dt, snap))
  #label
  #path
  #head
  #track
  #result
  #from
  #to
  #now
  #progress = 1
  #phase = 0
  #finish = 0
  #terminal = false
  #velocity = 60
  #speed = 60
  constructor() {
    super()
    const root = mount(
      this,
      `
      <span part="status" role="status" aria-atomic="true">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <g><path part="track" opacity=".24" stroke-width="2.8"/><path part="head" pathLength="1" stroke-width="5.2" stroke-dasharray=".22 .78"/></g>
          <path part="result" data-grow-icon transform="translate(2 2) scale(2.5)" stroke-width="var(--grow-icon-stroke,1.75)"
            stroke-linecap="var(--grow-icon-cap,round)" stroke-linejoin="var(--grow-icon-join,round)" stroke-miterlimit="2" pathLength="1" stroke-dasharray="1"/>
        </svg>
        <span part="label"></span>
      </span>`,
      `
      :host{display:inline-flex;min-width:0;max-width:100%;font:inherit;color:var(--grow-fg)}
      [part=status]{display:inline-flex;align-items:center;gap:.58em;max-width:100%;line-height:1.5}
      [part=label]{overflow-wrap:anywhere}
      svg{display:block;flex:none;color:var(--grow-focus);inline-size:var(--size,1.65em);block-size:var(--size,1.65em)}
      :host([state=error]) [part=status],:host([state=error]) svg{color:var(--grow-danger)}
      :host([state=waiting]) svg{color:var(--grow-muted)}
      @media(forced-colors:active){svg{stroke:CanvasText}}
    `
    )
    this.#label = root.querySelector('[part=label]')
    this.#path = root.querySelector('[part=track]')
    this.#head = root.querySelector('[part=head]')
    this.#track = root.querySelector('g')
    this.#result = root.querySelector('[part=result]')
  }
  get state() {
    const v = this.getAttribute('state')
    return Object.hasOwn(labels, v) ? v : 'thinking'
  }
  set state(v) {
    this.setAttribute('state', v)
  }
  get shape() {
    const v = this.getAttribute('shape')
    return ['knot', 'ripple'].includes(v) ? v : 'rose'
  }
  set shape(v) {
    this.setAttribute('shape', v)
  }
  get label() {
    return this.getAttribute('label') || msg(this, labels[this.state])
  }
  set label(v) {
    if (v) this.setAttribute('label', v)
    else this.removeAttribute('label')
  }
  get paused() {
    return this.hasAttribute('paused')
  }
  set paused(v) {
    this.toggleAttribute('paused', !!v)
  }
  get size() {
    return this.hasAttribute('size')
      ? numeric(this, 'size', 24, 12, 128)
      : (parseFloat(getComputedStyle(this).fontSize) || 16) * 1.65
  }
  set size(v) {
    this.setAttribute('size', String(v))
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    this.#sync()
    this.#draw(0, true)
    this.#motion.connect()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#motion.disconnect()
  }
  attributeChangedCallback(name, old, next) {
    if (!this.isConnected || old === next) return
    this.#sync(name === 'state')
  }
  #sync(changed = false) {
    if (this.#label.textContent !== this.label) this.#label.textContent = this.label
    this.#track.ownerSVGElement.style.setProperty(
      '--size',
      this.hasAttribute('size') ? this.size + 'px' : '1.65em'
    )
    const state = this.state
    const wasTerminal = this.#terminal
    this.#terminal = state === 'done' || state === 'error'
    if (this.#terminal) {
      if (changed) this.#finish = wasTerminal ? 0.24 : 0
      this.#result.setAttribute('d', (state === 'done' ? check : close)[0])
    } else {
      this.#speed = { thinking: 60, working: 96, waiting: 26 }[state]
      const next = curve(this.shape, { thinking: 3, working: 5, waiting: 4 }[state])
      if (next !== this.#to) {
        this.#from = this.#now ?? next
        this.#to = next
        this.#progress = 0
      }
    }
    this.#motion.wake()
  }
  #draw(dt, snap) {
    if (this.#terminal) {
      this.#finish = snap || this.paused ? 0.66 : Math.min(0.66, this.#finish + dt)
      this.#track.style.opacity = String(clamp(1 - this.#finish / 0.24))
      this.#result.style.opacity = this.#finish >= 0.24 ? '1' : '0'
      this.#result.style.strokeDashoffset = String(1 - ease((this.#finish - 0.24) / 0.42))
      return this.#finish < 0.66
    }
    this.#track.style.opacity = '1'
    this.#result.style.opacity = '0'
    if (this.#progress < 1) {
      this.#progress = snap || this.paused ? 1 : clamp(this.#progress + dt / 0.52)
      const u = ease(this.#progress),
        a = this.#from,
        b = this.#to
      this.#now =
        u === 1
          ? b
          : {
              length: a.length + (b.length - a.length) * u,
              points: a.points.map((v, i) => v + (b.points[i] - v) * u)
            }
      const d = drawCurve(this.#now.points)
      this.#path.setAttribute('d', d)
      this.#head.setAttribute('d', d)
    }
    if (!this.paused && !snap) {
      this.#velocity += (this.#speed - this.#velocity) * (1 - Math.exp(-dt * 9))
      this.#phase = wrap(this.#phase + (this.#velocity * dt) / this.#now.length, 1)
    }
    this.#head.style.strokeDashoffset = String(-this.#phase)
    return !this.paused
  }
}
define('grow-loader', GrowLoader)

let listId = 0
export class GrowSortable extends HTMLElement {
  static observedAttributes = ['label', 'disabled', 'horizontal', 'dir']
  #list
  #line
  #status
  #rows = []
  #drag
  #scrollFrame = 0
  #prefix = 'grow-sort-' + ++listId + '-'
  #serial = 0
  #motion = matchMedia('(prefers-reduced-motion: reduce)')
  #observer = new MutationObserver((changes) =>
    this.#sync(changes.some((e) => e.type === 'attributes' && e.target.parentElement === this))
  )
  constructor() {
    super()
    const root = mount(
      this,
      `
      <div part="list" role="list"><i part="line" hidden aria-hidden="true"></i></div>
      <span class="sr" role="status" aria-atomic="true"></span>
      <span class="sr" id="help">按空格拿起，用方向键移动，再按空格放下。Esc 取消。</span>
    `,
      common +
        `
      [part=list]{display:flex;flex-direction:column;gap:8px;position:relative;isolation:isolate;min-inline-size:0}
      [part=row]{position:relative;display:grid;grid-template-columns:44px minmax(0,1fr) 44px 44px;
        gap:0;align-items:center;min-block-size:56px;border-radius:var(--grow-radius-control);
        background:var(--grow-surface);border:1px solid var(--grow-line)}
      slot{display:block;padding:6px 2px;overflow-wrap:anywhere}
      button{width:44px;height:44px;color:var(--grow-muted)}
      [part=handle]{cursor:grab;touch-action:pan-x pinch-zoom;user-select:none;-webkit-touch-callout:none}
      [part=handle]:active{cursor:grabbing}
      button:disabled{opacity:.38}
      [part=handle][aria-pressed=true]{color:var(--grow-focus);background:var(--grow-soft)}
      [part=handle][aria-pressed=true] svg{transform:scale(.92)}
      [data-moving]>[part=row]{transition:transform var(--grow-time-spring) var(--grow-spring) var(--wait,0ms)}
      [data-moving]>[part=row][data-held]{z-index:2;transition:none;box-shadow:0 6px 18px -4px #06101d35;cursor:grabbing}
      [data-moving]{user-select:none}
      [part=line]{display:block;position:absolute;inset-inline:4px;inset-block-start:0;height:2px;
        border-radius:2px;background:var(--grow-focus);pointer-events:none;z-index:1;
        transition:transform 125ms var(--grow-ease),scale 125ms var(--grow-ease)}
      [part=line]::after{content:'';display:block;position:absolute;inset-inline-start:-3px;top:-2px;
        width:6px;height:6px;background:inherit;border-radius:50%}
      @starting-style{[part=line]:not([hidden]){scale:0 1}:host([horizontal]) [part=line]:not([hidden]){scale:1 0}}
      :host([horizontal]) [part=list]{flex-direction:row;overflow:auto;overscroll-behavior-x:contain;
        padding:12px 0 5px;scrollbar-width:thin}
      :host([horizontal]) [part=row]{flex:none;grid-template-columns:44px 44px;align-content:center;
        justify-content:center;text-align:center}
      :host([horizontal]) [part=handle],:host([horizontal]) slot{grid-column:span 2;justify-self:center}
      :host([horizontal]) [part=handle]{touch-action:pan-y pinch-zoom}
      :host([horizontal]) [part=handle] svg{transform:rotate(90deg)}
      :host([horizontal]) [part=line]{inset:16px auto 8px 0;width:2px;height:auto}
      :host([horizontal]) [part=line]::after{inset-inline-start:-2px}
      .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      @media(forced-colors:active){[part=line]{background:Highlight}[part=row]{border-color:CanvasText}}
    `
    )
    this.#list = root.querySelector('[part=list]')
    this.#line = root.querySelector('i')
    this.#status = root.querySelector('[role=status]')
    this.#list.addEventListener('keydown', (e) => this.#key(e))
  }
  get label() {
    return this.getAttribute('label') || msg(this, '可排序列表')
  }
  set label(v) {
    this.setAttribute('label', v)
  }
  get horizontal() {
    return this.hasAttribute('horizontal')
  }
  set horizontal(v) {
    this.toggleAttribute('horizontal', !!v)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  get items() {
    return Array.from(this.children)
  }
  connectedCallback() {
    bindLanguage(this, () => this.#translate())
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-label', 'data-label']
    })
    this.#motion.addEventListener('change', this.#motionChange)
    this.#sync(true)
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#motion.removeEventListener('change', this.#motionChange)
    this.#observer.disconnect()
    this.#release()
    this.#stop()
    for (const entry of this.#rows) this.#restore(entry)
    this.#rows = []
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#sync(true)
  }
  #motionChange = () => {
    this.#stop()
    if (this.#drag?.active) this.#preview()
  }
  #stop() {
    for (const { row } of this.#rows) for (const animation of row.getAnimations()) animation.cancel()
  }
  #restore(entry) {
    if (entry.item.slot === entry.slot) {
      if (entry.before === null) entry.item.removeAttribute('slot')
      else entry.item.slot = entry.before
    }
    entry.row.remove()
  }
  #build(item) {
    const row = make(this.#list, 'div', 'row')
    row.setAttribute('role', 'listitem')
    row.innerHTML = `<button type="button" part="handle" aria-pressed="false" aria-describedby="help">${icon('grip')}</button>
      <slot></slot><button type="button" part="previous"></button><button type="button" part="next"></button>`
    const [handle, prev, next] = row.querySelectorAll('button')
    const slot = this.#prefix + this.#serial++
    const record = { item, row, handle, prev, next, slot, before: item.getAttribute('slot'), label: '' }
    row.querySelector('slot').name = slot
    item.slot = slot
    let suppress = false
    handle.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || this.disabled) return
      suppress = false
      this.cancel()
      this.#begin(record, e)
      try {
        handle.setPointerCapture(e.pointerId)
      } catch {
        /* Synthetic pointer */
      }
    })
    handle.addEventListener('pointermove', (e) => {
      const drag = this.#drag
      if (!drag || drag.id !== e.pointerId || drag.entry !== record) return
      const x = e.clientX - drag.x,
        y = e.clientY - drag.y
      if (!drag.active) {
        if (Math.max(Math.abs(x), Math.abs(y)) < 6) return
        if (Math.abs(x) > Math.abs(y) !== this.horizontal) {
          suppress = true
          return this.cancel()
        }
        drag.active = suppress = true
      }
      e.preventDefault()
      drag.event = e
      this.#track()
    })
    handle.addEventListener('pointerup', (e) => {
      const drag = this.#drag
      if (!drag || drag.id !== e.pointerId || drag.entry !== record) return
      if (!drag.active) return this.#release()
      const r = this.#list.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        return this.cancel()
      this.move(drag.from, drag.to)
    })
    for (const type of ['pointercancel', 'lostpointercapture'])
      handle.addEventListener(type, (e) => {
        if (this.#drag?.id === e.pointerId) this.cancel()
      })
    handle.onclick = (e) => {
      if (suppress && e.detail) {
        suppress = false
        return
      }
      if (this.#drag?.keyboard && this.#drag.entry === record) this.move(this.#drag.from, this.#drag.to)
      else this.#begin(record)
    }
    handle.onblur = () => {
      if (this.#drag?.keyboard && this.#drag.entry === record) this.cancel()
    }
    prev.onclick = () => this.#step(record, -1)
    next.onclick = () => this.#step(record, 1)
    return record
  }
  #step(entry, amount) {
    const from = this.#rows.indexOf(entry)
    this.move(from, from + amount)
  }
  #announcement
  #say(phrase, value, position) {
    this.#announcement = [phrase, value, position]
    this.#status.textContent =
      position == null
        ? msg(this, phrase, value)
        : msg(this, phrase) + value + msg(this, ' 移到第 {} 位', position)
  }
  #translate() {
    // Updating labels must not cancel a hand- or keyboard-held row.
    this.#list.setAttribute('aria-label', this.label)
    this.#rows.forEach((entry, i) => this.#buttons(entry, i, this.#rows.length))
    if (this.#announcement) this.#say(...this.#announcement)
  }
  #buttons(entry, i, length) {
    const { item } = entry
    const label =
      item.getAttribute('data-label') ||
      item.getAttribute('aria-label') ||
      item.textContent.trim() ||
      msg(this, '第 {} 项', i + 1)
    entry.label = label
    entry.handle.disabled = this.disabled || length < 2
    entry.handle.setAttribute('aria-label', msg(this, '调整 {} 的顺序', label))
    const rtl = this.horizontal && direction(this) < 0
    for (const [btn, up] of [
      [entry.prev, true],
      [entry.next, false]
    ]) {
      const key = this.horizontal ? (up !== rtl ? 'left' : 'right') : up ? 'up' : 'down'
      btn.innerHTML = icon(key)
      btn.setAttribute(
        'aria-label',
        msg(this, { left: '左移', right: '右移', up: '上移', down: '下移' }[key]) + ' ' + label
      )
      btn.disabled = this.disabled || (up ? i === 0 : i === length - 1)
    }
  }
  #sync(force = false) {
    const items = this.items
    if (!force && items.length === this.#rows.length && this.#rows.every((x, i) => x.item === items[i]))
      return
    this.#release()
    this.#list.setAttribute('aria-label', this.label)
    const existing = new Map(this.#rows.map((x) => [x.item, x]))
    const rows = items.map((item, i) => {
      const entry = existing.get(item) ?? this.#build(item)
      existing.delete(item)
      this.#buttons(entry, i, items.length)
      if (entry.row !== this.#list.children[i + 1])
        this.#list.insertBefore(entry.row, this.#list.children[i + 1] || null)
      return entry
    })
    for (const entry of existing.values()) this.#restore(entry)
    this.#rows = rows
  }
  #key(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return
    const entry = this.#rows.find((x) => x.handle === e.target)
    if (!entry || this.disabled) return
    if (e.key === 'Escape' && this.#drag) {
      e.preventDefault()
      return this.cancel()
    }
    const from = this.#rows.indexOf(entry)
    const drag = this.#drag
    const base = drag?.keyboard ? drag.to : from
    const keys = this.horizontal
      ? { ArrowLeft: base - direction(this), ArrowRight: base + direction(this) }
      : { ArrowUp: base - 1, ArrowDown: base + 1 }
    const target = { ...keys, Home: 0, End: this.#rows.length - 1 }[e.key]
    if (typeof target !== 'number') return
    e.preventDefault()
    if (drag?.keyboard) {
      drag.to = clamp(target, 0, this.#rows.length - 1)
      this.#preview()
      this.#say('准备移到第 {} 位', drag.to + 1)
    } else this.move(from, target)
  }
  #begin(entry, e) {
    this.cancel()
    this.#stop()
    const from = this.#rows.indexOf(entry),
      horizontal = this.horizontal
    const sign = horizontal ? direction(this) : 1
    const leading = (r) => (horizontal ? (sign > 0 ? r.left : -r.right) : r.top)
    const main = (event) => (horizontal ? event.clientX * sign : event.clientY)
    const base = () =>
      leading(this.#list.getBoundingClientRect()) - (horizontal ? this.#list.scrollLeft * sign : 0)
    const left = base()
    const sizes = this.#rows.map(({ row }) => {
      const rect = row.getBoundingClientRect()
      const size = horizontal ? rect.width : rect.height
      const start = leading(rect) - left
      return { size, start, mid: start + size / 2 }
    })
    const controller = new AbortController()
    let scroller = this.#list
    if (!horizontal) {
      for (; scroller; scroller = scroller.parentElement || scroller.getRootNode().host) {
        if (
          /auto|scroll|overlay/.test(getComputedStyle(scroller).overflowY) &&
          scroller.scrollHeight > scroller.clientHeight
        )
          break
      }
      scroller ??= this.ownerDocument.scrollingElement
    }
    this.#drag = {
      entry,
      scroller,
      from,
      to: from,
      id: e?.pointerId,
      keyboard: !e,
      active: !e,
      x: e?.clientX,
      y: e?.clientY,
      main,
      base,
      sign,
      sizes,
      initial: e ? main(e) - left : 0,
      controller,
      offset: 0
    }
    this.ownerDocument.defaultView.addEventListener('blur', () => this.cancel(), {
      signal: controller.signal
    })
    this.ownerDocument.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape' && this.#drag) {
          event.preventDefault()
          event.stopPropagation()
          this.cancel()
        }
      },
      { capture: true, signal: controller.signal }
    )
    if (!e) {
      this.#say('已拿起 {}。用方向键移动，空格放下，Esc 取消。', entry.label)
      this.#preview()
    }
  }
  #track() {
    cancelAnimationFrame(this.#scrollFrame)
    const drag = this.#drag
    if (!drag?.event) return
    const { event, main, base, initial, sizes, from } = drag
    drag.offset = main(event) - base() - initial
    const center = sizes[from].mid + drag.offset
    drag.to = sizes.reduce(
      (nearest, item, i) =>
        Math.abs(center - item.mid) < Math.abs(center - sizes[nearest].mid) ? i : nearest,
      0
    )
    this.#preview()
    // Auto-scroll only while the grip itself is being dragged near a visible edge.
    const el = drag.scroller
    const r =
      el === this.ownerDocument.scrollingElement
        ? { top: 0, bottom: innerHeight }
        : el.getBoundingClientRect()
    const start = this.horizontal ? Math.max(0, r.left) : Math.max(0, r.top)
    const end = this.horizontal ? Math.min(innerWidth, r.right) : Math.min(innerHeight, r.bottom)
    const coord = this.horizontal ? event.clientX : event.clientY
    const distance = coord < start + 28 ? coord - start - 28 : coord > end - 28 ? coord - end + 28 : 0
    if (!distance) return
    const prop = this.horizontal ? 'scrollLeft' : 'scrollTop'
    const old = el[prop]
    el[prop] += clamp(distance * 0.35, -12, 12)
    if (Math.abs(old - el[prop]) > 0.1) this.#scrollFrame = requestAnimationFrame(() => this.#track())
  }
  #preview() {
    const { entry, from, to, offset, sizes, sign, keyboard } = this.#drag
    const horizontal = this.horizontal
    const quiet = reduced()
    this.#list.setAttribute('data-moving', '')
    entry.handle.setAttribute('aria-pressed', 'true')
    entry.row.setAttribute('data-held', '')
    let position = 0,
      rank = 0,
      line = 0
    this.#rows.forEach(({ row }, i) => {
      const style = row.style
      if (i === from) {
        const shift = keyboard ? sizes[to].start - sizes[i].start : offset
        style.transform = quiet
          ? 'none'
          : (horizontal ? 'translate(' + shift * sign + 'px,-10px)' : 'translate(6%,' + shift + 'px)') +
            ' scale(.91)'
        return
      }
      const n = rank < to ? to - rank - 1 : rank - to
      const push = from === to ? 0 : (rank < to ? -1 : 1) * (horizontal ? 10 : 8) * 0.7 ** n
      if (rank === to) line = position - 4
      style.setProperty('--wait', Math.min(n, 5) * 24 + 'ms')
      style.transform = quiet
        ? 'none'
        : (horizontal ? 'translateX(' : 'translateY(') + sign * (position - sizes[i].start + push) + 'px)'
      position += sizes[i].size + 8
      rank++
    })
    if (to === rank) line = position - 4
    if (quiet) line = to > from ? sizes[to].start + sizes[to].size + 1 : sizes[to].start - 2
    line = Math.max(1, line)
    this.#line.hidden = from === to
    if (horizontal && sign < 0) line = this.#list.clientWidth - line
    this.#line.style.transform = (horizontal ? 'translateX(' : 'translateY(') + line + 'px)'
  }
  #release() {
    const d = this.#drag
    if (!d) return
    this.#drag = null
    cancelAnimationFrame(this.#scrollFrame)
    d.controller.abort()
    if (d.id != null && d.entry.handle.hasPointerCapture(d.id)) d.entry.handle.releasePointerCapture(d.id)
    if (!d.active) return
    this.#list.removeAttribute('data-moving')
    this.#line.hidden = true
    d.entry.handle.setAttribute('aria-pressed', 'false')
    d.entry.row.removeAttribute('data-held')
    for (const { row } of this.#rows) {
      row.style.transform = ''
      row.style.removeProperty('--wait')
    }
  }
  #measure() {
    return new Map(this.#rows.map(({ row }) => [row, row.getBoundingClientRect()]))
  }
  #settle(before) {
    if (reduced() || !this.isConnected) return
    const easing = getComputedStyle(this).getPropertyValue('--grow-spring').trim() || 'ease-out'
    const after = this.#measure()
    for (const [row, first] of before) {
      const last = after.get(row)
      if (!last || !last.width) continue
      const x = first.left - last.left + (first.width - last.width) / 2
      const y = first.top - last.top + (first.height - last.height) / 2
      if (Math.abs(x) + Math.abs(y) < 0.01 && first.width === last.width) continue
      row.animate(
        [
          { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + first.width / last.width + ')' },
          { transform: 'none' }
        ],
        { duration: 240, easing }
      )
    }
  }
  cancel() {
    if (!this.#drag) return
    const before = this.#drag.active ? this.#measure() : null
    this.#release()
    if (before) {
      this.#settle(before)
      this.#say('已取消排序')
    }
  }
  move(from, to) {
    if (!this.isConnected) return false
    this.#sync()
    const n = this.#rows.length
    if (
      this.disabled ||
      !Number.isInteger(from) ||
      !Number.isInteger(to) ||
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= n ||
      to >= n
    ) {
      this.cancel()
      return false
    }
    const before = this.#measure(),
      entry = this.#rows[from]
    const focus = entry.row.matches(':focus-within') || this.#drag?.keyboard
    this.#release()
    this.#stop()
    const detail = { from, to, item: entry.item }
    if (
      !this.dispatchEvent(
        new CustomEvent('beforechange', { detail, cancelable: true, bubbles: true, composed: true })
      )
    ) {
      this.#settle(before)
      this.#say('已取消排序')
      return false
    }
    if (!this.isConnected || this.children[from] !== entry.item || this.children[to] !== this.#rows[to]?.item)
      return false
    const reference = from < to ? this.children[to].nextSibling : this.children[to]
    if (this.moveBefore) this.moveBefore(entry.item, reference)
    else this.insertBefore(entry.item, reference)
    this.#sync()
    this.#settle(before)
    if (focus) entry.handle.focus()
    this.#say('已将 ', entry.label, to + 1)
    emit(this, 'change', { ...detail, order: this.items })
    return true
  }
}
define('grow-sortable', GrowSortable)
