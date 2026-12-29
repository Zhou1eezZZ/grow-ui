import { define, mount, reduced } from './core.js'

const { sin, cos, PI, max, min, hypot } = Math
const tau = 2 * PI
const tint = (from, to, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(from.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
const clamp = (x) => min(1, max(0, x))
function smooth(x) {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}

// Grow two twisted surfaces from a common root. Each point is evaluated in
// object space before perspective projection. No textures, assets or WebGL.
function leaf(side, t, s, phase, open) {
  const right = side > 0
  const u = 1 - t
  const curve = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
  const derivative = (a, b, c, d) => 3 * u * u * (b - a) + 6 * t * u * (c - b) + 3 * t * t * (d - c)
  const rootY = right ? 258 : 274
  const tx = right ? derivative(4, 32, 116, 208) : derivative(-2, -38, -147, -216)
  const ty = right ? derivative(rootY, 112, 96, 40) : derivative(rootY, 136, 167, 119)
  const len = hypot(tx, ty)
  const width = (right ? 86 : 70) * (1.18 - 0.42 * t) * sin(PI * t) ** 0.89 * open
  const twist = (right ? -1.25 + 2.5 * t : 0.8 - 2.08 * t) + 0.38 * sin(phase * 0.72 + t * 4 + side)
  const crest = 0.48 * (1 - s * s) + 0.1 * sin(4 * t + phase * 0.5) * s
  const lateral = width * (s * cos(twist) + crest * sin(twist))
  const bend = t * t * (sin(phase * 0.67 + side) * 5 + 3 * sin(phase * 0.29 + 2 * t))
  const x = (right ? curve(4, 32, 116, 208) : curve(-2, -38, -147, -216)) - (lateral * ty) / len
  const y = (right ? curve(rootY, 112, 96, 40) : curve(rootY, 136, 167, 119)) + (lateral * tx) / len + bend
  const z = width * (s * sin(twist) - crest * cos(twist)) + side * t * 26 + 18 * sin(t * 5 + phase * 0.6) * t
  return [x, y, z]
}

function stalk(t, s, a, phase) {
  const r = (2.8 + 7.2 * sin(t * PI) ** 2 + 6 * (1 - t) ** 4) * s
  return [-9 * sin(PI * t) + 4 * t + cos(a + t * 4 + phase) * r, 382 - 124 * t, r * sin(a + t * 4 + phase)]
}

function randomSeq() {
  let seed = 48761
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

export class GrowBloom extends HTMLElement {
  static observedAttributes = ['paused', 'speed', 'tone']
  #canvas
  #ctx
  #time = 0
  #age = 0.82
  #last = 0
  #frame = 0
  #visible = false
  #started = false
  #pointer = [0, 0]
  #rotation = [0, 0]
  #velocity = [0, 0]
  #dark = false
  #inks
  #motion = matchMedia('(prefers-reduced-motion:reduce)')
  #scheme = matchMedia('(prefers-color-scheme:dark)')
  #dust
  #size = new ResizeObserver(() => this.#refresh())
  #theme = new MutationObserver(() => this.#refresh())
  #watch = new IntersectionObserver(([entry]) => {
    this.#visible = entry.isIntersecting
    this.#refresh()
  })

  constructor() {
    super()
    this.#canvas = mount(
      this,
      '<canvas part="canvas" aria-hidden="true"></canvas>',
      `
      :host{display:block;aspect-ratio:600/448;position:relative;contain:layout paint}
      canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
    `
    ).querySelector('canvas')
    this.#ctx = this.#canvas.getContext('2d')
    const rnd = randomSeq()
    this.#dust = Array.from({ length: 240 }, () => [rnd(), rnd(), rnd(), rnd(), rnd()])
    this.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || reduced()) return
      const r = this.getBoundingClientRect()
      this.#pointer = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5]
    })
    this.addEventListener('pointerleave', () => {
      this.#pointer = [0, 0]
    })
  }
  get paused() {
    return this.hasAttribute('paused')
  }
  set paused(v) {
    this.toggleAttribute('paused', Boolean(v))
  }
  get speed() {
    return max(0.1, min(3, Number(this.getAttribute('speed')) || 1))
  }
  set speed(v) {
    this.setAttribute('speed', String(v))
  }

  connectedCallback() {
    if (!this.#started && this.paused) this.#age = 3
    this.#started = true
    this.#size.observe(this)
    this.#watch.observe(this)
    for (let node = this; node; node = node.parentElement || node.getRootNode().host)
      this.#theme.observe(node, {
        attributes: true,
        attributeFilter: ['data-grow-theme', 'data-grow-palette', 'style']
      })
    this.#scheme.addEventListener('change', this.#refresh)
    this.#motion.addEventListener('change', this.#refresh)
    document.addEventListener('visibilitychange', this.#refresh)
    this.#refresh()
  }
  disconnectedCallback() {
    this.#size.disconnect()
    this.#watch.disconnect()
    this.#theme.disconnect()
    this.#motion.removeEventListener('change', this.#refresh)
    this.#scheme.removeEventListener('change', this.#refresh)
    document.removeEventListener('visibilitychange', this.#refresh)
    cancelAnimationFrame(this.#frame)
    this.#visible = false
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#refresh()
  }
  replay() {
    if (this.#motion.matches) return
    this.#age = 0
    this.paused = false
    this.#refresh()
  }
  #refresh = () => {
    cancelAnimationFrame(this.#frame)
    if (!this.isConnected || !this.#ctx) return
    const box = this.getBoundingClientRect()
    if (!box.width || !box.height) return
    const ratio = min(2, devicePixelRatio, 1600 / box.width)
    const w = Math.round(box.width * ratio),
      h = Math.round(box.height * ratio)
    if (this.#canvas.width !== w || this.#canvas.height !== h) {
      this.#canvas.width = w
      this.#canvas.height = h
    }
    let mode = this.getAttribute('tone')
    for (let el = this; el && !mode; el = el.parentElement || el.getRootNode().host)
      mode = el.getAttribute('data-grow-theme')
    this.#dark = mode === 'dark' || (mode !== 'light' && this.#scheme.matches)
    // Resolve inherited colors only when the theme or size changes. A paused
    // sculpture reuses its current geometry when the host recolors it.
    const style = getComputedStyle(this)
    const forced = this.hasAttribute('tone')
    const read = (role, fallback) => {
      const value = style
        .getPropertyValue('--grow-' + (forced ? (this.#dark ? 'dark-' : 'light-') : '') + role)
        .trim()
      return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback
    }
    const aqua = read(this.#dark ? 'glow' : 'active', this.#dark ? '#56efd9' : '#008b7d')
    const blue = read('secondary-active', this.#dark ? '#8284ff' : '#5453ee')
    this.#inks = [
      aqua,
      tint(aqua, blue, 0.61),
      read(this.#dark ? 'accent' : 'glow', this.#dark ? '#81ffd0' : '#00a576'),
      blue,
      this.#dark ? tint(aqua, '#ffffff', 0.69) : tint(aqua, blue, 0.35)
    ]
    if (this.#motion.matches) this.#age = 3
    this.#last = 0
    this.#paint()
    if (this.#visible && !this.paused && !document.hidden && !this.#motion.matches)
      this.#frame = requestAnimationFrame(this.#tick)
  }
  #tick = (now) => {
    if (!this.isConnected || this.paused || !this.#visible || this.#motion.matches || document.hidden) return
    this.#frame = requestAnimationFrame(this.#tick)
    if (this.#last && now - this.#last < 31) return
    const dt = this.#last ? min(0.05, (now - this.#last) / 1000) : 0
    this.#last = now
    this.#time += dt * this.speed
    this.#age += dt * this.speed
    // Semi-implicit spring, substeps limit numerical drift on slow devices.
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) {
        this.#velocity[i] +=
          (((this.#pointer[i] - this.#rotation[i]) * 125 - this.#velocity[i] * 18) * dt) / 3
        this.#rotation[i] += (this.#velocity[i] * dt) / 3
      }
    this.#paint()
  }

  #paint() {
    const ctx = this.#ctx,
      { width, height } = this.#canvas
    ctx.resetTransform()
    ctx.clearRect(0, 0, width, height)
    const scale = min(width / 600, height / 448)
    ctx.setTransform(scale, 0, 0, scale, width / 2, (height - 448 * scale) / 2)
    const t = this.#time,
      dark = this.#dark
    const yaw = sin(t * 0.37) * 0.089 + this.#rotation[0] * 0.65
    const pitch = this.#rotation[1] * 0.32
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch)
    const project = ([x, y, z]) => {
      const d = z * cy + x * sy
      const p = 900 / (900 + d * cp + (y - 250) * sp)
      return [(x * cy - z * sy) * p, 250 + ((y - 250) * cp - d * sp) * p]
    }
    const [aqua, cyan, mint, blue, light] = this.#inks
    const point = (x, y, r, color, alpha) => {
      ctx.globalAlpha = alpha
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, r, 0, tau)
      ctx.fill()
    }
    function glow(x, y, r, color, power) {
      const aura = ctx.createRadialGradient(x, y, 0, x, y, r)
      aura.addColorStop(0, color)
      aura.addColorStop(1, color + '00')
      ctx.globalAlpha = power
      ctx.fillStyle = aura
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    const gradient = (x0, y0, x1, y1, list) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1)
      list.forEach((color, i) => g.addColorStop(i / (list.length - 1), color))
      return g
    }
    const trace = (pts, stroke, weight, alpha) => {
      ctx.globalAlpha = alpha
      ctx.strokeStyle = stroke
      ctx.lineWidth = weight
      ctx.beginPath()
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.stroke()
    }
    const stage = this.#age
    const sprout = smooth(stage / 0.72)
    const lush = smooth((stage - 0.38) / 1.28)
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
    glow(80, 178, 178, aqua, (dark ? 0.06 : 0.046) * lush)
    glow(-100, 210, 140, cyan, (dark ? 0.055 : 0.044) * lush)
    // Ground plane. Orbiting motes carry the motion past the stem into the rings.
    ctx.save()
    ctx.translate(0, 382)
    ctx.scale(1, 0.21)
    glow(0, 0, 162, aqua, dark ? 0.18 : 0.095)
    for (const [r, weight, alpha] of [
      [54, 2, 0.5],
      [85, 1.4, 0.24],
      [134, 1.3, 0.34],
      [175, 1, 0.14],
      [207, 1, 0.09]
    ]) {
      ctx.lineWidth = weight
      ctx.strokeStyle = aqua
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, tau)
      ctx.stroke()
    }
    ctx.restore()
    for (let i = 0; i < 82; i++) {
      const a = t * 0.18 + (i * tau) / 82
      point(cos(a) * 177, 382 + sin(a) * 37.1, i % 10 === 0 ? 1.35 : 0.58, aqua, i % 10 === 0 ? 0.85 : 0.45)
    }
    const orbit = t * 0.55
    for (let i = 0; i < 4; i++) {
      const a = orbit + i * 1.9,
        r = i % 2 ? 85 : 134,
        x = r * cos(a),
        y = 382 + 0.21 * r * sin(a)
      glow(x, y, 7, cyan, 0.46)
      point(x, y, 1.6, light, 0.98)
    }
    // The particles are deterministic, so a pause, redraw or resize never reshuffles them.
    for (const [u, v, r, phase, wave] of this.#dust) {
      const k = (v + t * (0.01 + 0.018 * wave)) % 1
      const x = (u - 0.5) * (280 + 265 * sin(k * 2.9)) + sin(t * 0.65 + phase * 21) * 7
      const y = 394 - k * 359
      const alpha = (0.42 + 0.36 * sin(t * 1.25 + phase * 40)) * sin(PI * k) * (0.3 + 0.7 * r)
      point(x, y, r > 0.963 ? 1.6 : 0.4 + r * 0.52, x < 0 ? cyan : mint, alpha * (0.3 + 0.7 * lush))
      if (r > 0.963) glow(x, y, 6, aqua, alpha * 0.43)
    }
    const stemGradient = gradient(0, 385, 0, 243, [light, cyan, aqua])
    for (let i = 0; i < 17; i++) {
      const a = (i * tau) / 17
      const pts = Array.from({ length: 36 }, (_, j) =>
        project(stalk((j / 35) * sprout, 1 - (i % 3) * 0.22, a, t * 0.52))
      )
      trace(pts, stemGradient, i % 4 === 0 ? 1.15 : 0.65, 0.17 + 0.21 * (1 + sin(a + t)) * 0.5)
    }
    glow(0, 381, 31, aqua, dark ? 0.48 : 0.25)
    point(0, 381, 2.4, light, 1)

    for (const side of [-1, 1]) {
      const amount = smooth((stage - (side === 1 ? 0.44 : 0.54)) / 1.45)
      if (!amount) continue
      const phase = t * 0.86 + side * 0.8
      const color =
        side > 0
          ? gradient(0, 263, 182, 47, [cyan, aqua, mint])
          : gradient(0, 267, -198, 120, [aqua, cyan, blue])
      const get = (p, s) => project(leaf(side, p, s, phase, amount))
      // A few hundred longitudinal and cross-section samples form a twisting vein lattice.
      const columns = 58,
        steps = 68,
        lattice = []
      for (let i = 0; i <= columns; i++) {
        const a = i / columns
        const s = -cos(PI * a)
        const till = amount * (1 - (1 - amount) * 0.36 * Math.abs(s))
        const pts = []
        for (let j = 0; j <= steps; j++) pts.push(get((till * j) / steps, s))
        lattice.push(pts)
        const density = 0.082 + 0.106 * (1 + sin(a * 6.5 * PI - t * 0.75 + side)) * 0.5
        const border = i === 0 || i === columns
        trace(
          pts,
          color,
          border ? 1.22 : i % 5 === 1 ? 1.05 : 0.72,
          (border ? 0.7 : density) * (dark ? 1 : 1.25)
        )
        if (i % 2 === 0) {
          const front = ((t * 0.21 + i * 0.068 + side + 2) % 1) * 0.91 + 0.035
          const [x, y] = get(front * till, s)
          point(x, y, 0.65 + (i % 5) * 0.17, color, 0.8)
          if (i % 8 === 0) glow(x, y, 5, side > 0 ? mint : cyan, 0.43)
        }
      }
      for (let j = 1; j < steps; j++) {
        const row = lattice.map((line) => line[j])
        if (j % 3 === 0) trace(row, color, 0.52, 0.17)
        for (let i = 2; i < columns - 1; i += 2) {
          const [x, y] = row[i]
          const u = j / steps
          const ripple = (0.5 + 0.5 * cos(u * 13 - t * 1.7 + i * 0.037)) ** 4
          const amp = sin(PI * u) ** 0.55
          point(x, y, 0.38 + ripple * 0.46, color, (0.29 + 0.55 * ripple) * amp)
        }
      }
      const tip = get(amount, 0)
      if (amount < 1) {
        glow(...tip, 17, mint, 0.6)
        point(...tip, 2, light, 1)
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
}
define('grow-bloom', GrowBloom)
