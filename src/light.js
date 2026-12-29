import { define, mount } from './core.js'

const palettes = {
  tide: ['#14d5be', '#428cff'],
  dusk: ['#9172ff', '#ff82bf'],
  ember: ['#fa813e', '#ef3e6a'],
  dawn: ['#9756df', '#ffb021'],
  ice: ['#1a9dd9', '#54d7ae'],
  grove: ['#a34def', '#8ec227']
}
// Blend from the current pair so rapidly switching tone never snaps back.
function mix(from, to, k) {
  const ease = 1 - Math.pow(1 - k, 3)
  return from.map(
    (color, i) =>
      '#' +
      [1, 3, 5]
        .map((j) => {
          const x = parseInt(color.slice(j, j + 2), 16)
          const y = parseInt(to[i].slice(j, j + 2), 16)
          return Math.round(x + (y - x) * ease)
            .toString(16)
            .padStart(2, '0')
        })
        .join('')
  )
}
const limit = (v, min, max) => Math.max(min, Math.min(max, v))
const number = (el, k, def, min, max) => {
  const n = el.getAttribute(k)
  return n === null || n.trim() === '' || !Number.isFinite(+n) ? def : limit(+n, min, max)
}
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// Project a radial vector onto the rounded perimeter. This keeps a moving
// highlight on the surface even when the same card changes its aspect ratio.
function rim(w, h, r, a) {
  const dx = Math.cos(a),
    dy = Math.sin(a)
  let dist = Math.min(w / Math.abs(dx), h / Math.abs(dy))
  if (Math.abs(dx) * dist > w - r && Math.abs(dy) * dist > h - r) {
    const vx = w - r,
      vy = h - r
    const dot = vx * Math.abs(dx) + vy * Math.abs(dy)
    dist = dot + Math.sqrt(Math.max(0, dot * dot - vx * vx - vy * vy + r * r))
  }
  return [w + dist * dx, h + dist * dy]
}

export class GrowGlowCard extends HTMLElement {
  static observedAttributes = [
    'active',
    'paused',
    'tone',
    'intensity',
    'spread',
    'speed',
    'guard',
    'radius',
    'dots'
  ]
  #canvas
  #context
  #panel
  #rect
  #visible = false
  #over = false
  #pressed = false
  #frame = 0
  #last = 0
  #brightness = 0
  #phase = 0.45
  #colors = palettes.tide
  #pair = palettes.tide
  #source
  #fade = 1
  #point = [0.8, 0.2]
  #dark = true
  #preferences = matchMedia('(prefers-reduced-motion: reduce)')
  #system = matchMedia('(prefers-color-scheme: dark)')
  #contrast = matchMedia('(forced-colors: active)')
  #size = new ResizeObserver(() => this.#measure())
  #theme = new MutationObserver(() => this.#measure())
  #view = new IntersectionObserver(([entry]) => {
    this.#visible = entry.isIntersecting
    this.#update()
  })

  constructor() {
    super()
    const root = mount(
      this,
      '<canvas part="canvas" aria-hidden="true"></canvas><div part="content"><slot></slot></div>',
      `
      :host{position:relative;display:block;box-sizing:border-box;width:100%;min-width:0;color:var(--grow-fg);isolation:isolate;
        padding:var(--grow-light-pad,14px);--_radius:26px;line-height:1.5}
      :host::before{position:absolute;z-index:-2;inset:var(--grow-light-pad,14px);
        background:var(--grow-surface);border:1px solid var(--grow-line);
        border-radius:var(--_radius);content:'';pointer-events:none}
      canvas{position:absolute;inset:0;z-index:-1;pointer-events:none;width:100%;height:100%}
      div{padding:var(--grow-light-inset,24px);overflow-wrap:anywhere;position:relative;
        border-radius:var(--_radius);min-width:0}
      @media(forced-colors:active){canvas{display:none}:host::before{border-color:CanvasText}}
    `
    )
    this.#canvas = root.querySelector('canvas')
    this.#context = this.#canvas.getContext('2d')
    this.#panel = root.querySelector('div')
    const track = (e) => {
      const box = this.#panel.getBoundingClientRect()
      this.#point = [
        limit((e.clientX - box.left) / box.width, 0, 1),
        limit((e.clientY - box.top) / box.height, 0, 1)
      ]
    }
    this.addEventListener('pointerenter', (e) => {
      this.#over = e.pointerType !== 'touch'
      track(e)
      this.#update()
    })
    this.addEventListener('pointermove', track, { passive: true })
    this.addEventListener('pointerdown', (e) => {
      this.#pressed = true
      track(e)
      this.#update()
    })
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
      this.addEventListener(type, () => {
        this.#pressed = false
        if (type !== 'pointerup') this.#over = false
        this.#update()
      })
    this.addEventListener('focusin', this.#update)
    this.addEventListener('focusout', () => queueMicrotask(this.#update))
  }
  get active() {
    return this.hasAttribute('active')
  }
  set active(v) {
    this.toggleAttribute('active', !!v)
  }
  get paused() {
    return this.hasAttribute('paused')
  }
  set paused(v) {
    this.toggleAttribute('paused', !!v)
  }
  get tone() {
    const val = this.getAttribute('tone')
    return !val || val === 'theme' ? 'theme' : Object.hasOwn(palettes, val) ? val : 'tide'
  }
  set tone(v) {
    this.setAttribute('tone', v)
  }
  get intensity() {
    return number(this, 'intensity', 75, 0, 100)
  }
  set intensity(v) {
    this.setAttribute('intensity', v)
  }
  connectedCallback() {
    this.#colors = this.#pair
    this.#fade = 1
    this.#size.observe(this)
    this.#size.observe(this.#panel)
    this.#view.observe(this)
    for (let owner = this; owner; owner = owner.parentElement || owner.getRootNode().host)
      this.#theme.observe(owner, {
        attributes: true,
        attributeFilter: ['data-grow-theme', 'data-grow-palette', 'style']
      })
    for (const q of [this.#preferences, this.#system, this.#contrast])
      q.addEventListener('change', this.#measure)
    document.addEventListener('visibilitychange', this.#update)
    this.#measure()
  }
  disconnectedCallback() {
    this.#view.disconnect()
    this.#size.disconnect()
    this.#theme.disconnect()
    this.#over = this.#pressed = this.#visible = false
    cancelAnimationFrame(this.#frame)
    this.#frame = this.#last = 0
    for (const q of [this.#preferences, this.#system, this.#contrast])
      q.removeEventListener('change', this.#measure)
    document.removeEventListener('visibilitychange', this.#update)
  }
  attributeChangedCallback(name, old, value) {
    if (!this.isConnected || old === value) return
    if (name === 'tone') {
      this.#source = this.#colors
      this.#fade = 0
    }
    this.#measure()
  }
  #measure = () => {
    if (!this.isConnected) return
    const radius = number(this, 'radius', 26, 0, 96)
    if (this.style.getPropertyValue('--_radius') !== radius + 'px')
      this.style.setProperty('--_radius', radius + 'px')
    const area = this.getBoundingClientRect()
    const panel = this.#panel.getBoundingClientRect()
    const w = area.width,
      h = area.height
    if (!w || !h) return
    const scale = Math.min(devicePixelRatio, 2, 1350 / Math.max(w, h))
    const cw = Math.ceil(w * scale),
      ch = Math.ceil(h * scale)
    if (cw !== this.#canvas.width || ch !== this.#canvas.height) {
      this.#canvas.width = cw
      this.#canvas.height = ch
    }
    this.#rect = {
      w,
      h,
      scale,
      x: panel.left - area.left,
      y: panel.top - area.top,
      width: panel.width,
      height: panel.height,
      radius: Math.min(radius, panel.width / 2, panel.height / 2)
    }
    const color = getComputedStyle(this, '::before').backgroundColor
    const computed = getComputedStyle(this)
    const raw = computed.getPropertyValue('--grow-surface').trim()
    const pair =
      this.tone === 'theme'
        ? ['--grow-glow', '--grow-secondary'].map((key, i) => {
            const color = computed.getPropertyValue(key).trim()
            return /^#[0-9a-f]{6}$/i.test(color) ? color : palettes.tide[i]
          })
        : palettes[this.tone]
    if (pair.some((c, i) => c !== this.#pair[i])) {
      this.#pair = pair
      this.#source = this.#colors
      this.#fade = 0
    }
    const rgb = /^#[0-9a-f]{6}$/i.test(raw)
      ? raw
          .slice(1)
          .match(/../g)
          .map((v) => parseInt(v, 16))
      : color.match(/\d+/g)?.map(Number)
    this.#dark = rgb?.length >= 3 ? rgb[0] + rgb[1] + rgb[2] < 384 : this.#system.matches
    this.#update()
  }
  #update = () => {
    if (!this.#context || !this.#rect || !this.isConnected) return
    cancelAnimationFrame(this.#frame)
    this.#frame = this.#last = 0
    if (this.#contrast.matches || document.hidden || !this.#visible) return
    const show = this.#target()
    if (this.paused || this.#preferences.matches) {
      this.#brightness = show
      this.#colors = this.#pair
      this.#fade = 1
      this.#draw()
    } else if (show || this.#brightness) {
      this.#frame = requestAnimationFrame(this.#tick)
    } else this.#context.clearRect(0, 0, this.#canvas.width, this.#canvas.height)
  }
  #target() {
    return this.active || this.#over || this.#pressed || this.matches(':focus-within')
      ? this.intensity / 100
      : 0
  }
  #tick = (now) => {
    if (!this.#visible || document.hidden || !this.isConnected) return
    const elapsed = this.#last ? now - this.#last : 34
    if (elapsed >= 31) {
      this.#last = now
      const goal = this.#target()
      const dt = Math.min(80, elapsed)
      const speed = number(this, 'speed', 1, 0, 3)
      this.#phase += dt * 0.00042 * speed
      if (this.#fade < 1) {
        this.#fade = Math.min(this.#fade + dt / 280, 1)
        this.#colors = mix(this.#source, this.#pair, this.#fade)
      }
      this.#brightness += (goal - this.#brightness) * (1 - Math.exp(-dt / (goal > 0.01 ? 160 : 320)))
      if (Math.abs(this.#brightness - goal) < 0.002) this.#brightness = goal
      this.#draw()
      if (!this.#brightness || (this.#brightness === goal && speed === 0 && this.#fade === 1)) {
        this.#frame = this.#last = 0
        return
      }
    }
    this.#frame = requestAnimationFrame(this.#tick)
  }
  #draw() {
    const ctx = this.#context
    ctx.resetTransform()
    ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height)
    if (this.#brightness <= 0) return
    const { x, y, width: w, height: h, radius: r, scale } = this.#rect
    if (w < 3 || h < 3) return
    const t = this.#phase,
      [a, b] = this.#colors
    const spread = number(this, 'spread', 60, 16, 128)
    const guard = number(this, 'guard', 55, 0, 100) / 100
    const strength = this.#brightness * (this.#dark ? 1 : 0.8)
    const primary = this.#point[0] * w,
      secondary = this.#point[1] * h
    const alpha = (level) => Math.min(1, strength * level)
    ctx.save()
    ctx.scale(scale, scale)
    ctx.translate(x, y)
    const frame = new Path2D()
    frame.roundRect(0.75, 0.75, w - 1.5, h - 1.5, Math.min(r, (Math.min(w, h) - 1.5) / 2))
    const radial = (u, v, d, color) => {
      const g = ctx.createRadialGradient(u, v, 0, u, v, d)
      g.addColorStop(0, color)
      g.addColorStop(1, color + '00')
      return g
    }
    const spots = [rim(w / 2, h / 2, r, t), rim(w / 2, h / 2, r, t + Math.PI)]
    const halo = [rim(w / 2, h / 2, r, t * 6), rim(w / 2, h / 2, r, t * 6 + Math.PI)]
    ctx.lineWidth = 1.45
    for (const [i, [u, v]] of spots.entries()) {
      const color = i ? b : a
      ctx.globalAlpha = alpha(0.76)
      ctx.shadowBlur = 12 * scale
      ctx.shadowColor = color
      ctx.strokeStyle = radial(u, v, spread * 2.3, color)
      ctx.stroke(frame)
    }
    ctx.shadowBlur = 0
    const cell = Math.max(this.#dark ? 5 : 3.5, Math.max(w, h) / 170)
    const dots = this.hasAttribute('dots')
    if (dots) {
      // Outside the card, place subtle ordered points in a bounded bleed.
      for (let i = -x + 3; i < w + x; i += 8) {
        for (let j = -y + 3; j < h + y; j += 8) {
          if (i > 0 && i < w && j > 0 && j < h) continue
          const level = (0.5 + 0.5 * Math.cos(Math.hypot(i - primary, j - secondary) * 0.12 - 5 * t)) ** 2
          ctx.globalAlpha = alpha(0.13 + 0.55 * level)
          ctx.fillStyle = i < w / 2 ? a : b
          ctx.fillRect(i, j, 1.6, 1.6)
        }
      }
    }
    ctx.save()
    ctx.clip(frame)
    const W = w / 2,
      H = h / 2
    const dx = Math.max(0, W - r),
      dy = Math.max(0, H - r)
    const pitch = Math.max(cell, Math.min(w, h) / 94)
    for (let i = 0; i < w; i += pitch) {
      const u = i + pitch * 0.5,
        ax = Math.abs(u - W) - dx
      for (let j = 0; j < h; j += pitch) {
        const v = j + pitch * 0.5,
          ay = Math.abs(v - H) - dy
        const d = r - Math.hypot(Math.max(0, ax), Math.max(0, ay)) - Math.min(Math.max(ax, ay), 0)
        if (d < -pitch || d > spread * 1.75) continue
        const edge = Math.atan2(v - H, u - W)
        const wave =
          0.76 + 0.18 * Math.sin(4 * edge - 2.4 * t) + 0.06 * Math.sin(0.049 * u + 0.031 * v - 3 * t)
        const band = Math.max(0, 1 - Math.max(0, d) / (wave * spread))
        const field = Math.cos(edge - t)
        const color = field > 0 ? a : b
        const luminance =
          band * band * (0.26 + 0.74 * Math.abs(field)) * (1 - guard * Math.min(1, Math.max(0, d) / 24))
        if (luminance < 0.004) continue
        ctx.globalAlpha = alpha(0.45 * luminance)
        ctx.fillStyle = color
        ctx.fillRect(i, j, pitch + 0.5, pitch + 0.5)
        if (
          dots &&
          luminance > (bayer[4 * (Math.round(i / pitch) % 4) + (Math.round(j / pitch) % 4)] + 1) / 25
        ) {
          ctx.globalAlpha = alpha(0.24 * band)
          ctx.fillRect(i + 1, j + 1, pitch - 2, pitch - 2)
        }
      }
    }
    for (const [i, [u, v]] of [[primary, secondary], ...halo].entries()) {
      const color = i === 2 ? b : a
      const range = spread * (i ? 1.12 : 1.5)
      ctx.globalAlpha = alpha(i ? 0.31 : 0.19 * (1 - guard))
      ctx.fillStyle = radial(u, v, range, color)
      ctx.fillRect(u - range, v - range, range * 2, range * 2)
      ctx.globalAlpha = alpha(i ? 0.82 : 1)
      ctx.strokeStyle = radial(u, v, spread * 1.6, this.#dark && i ? '#f4ffff' : color)
      ctx.stroke(frame)
    }
    ctx.restore()
    ctx.restore()
  }
}
define('grow-glow-card', GrowGlowCard)
