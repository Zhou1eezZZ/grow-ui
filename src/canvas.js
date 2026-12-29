import { svg } from '../icons/internal.js'
import { minus, plus, replay, spark } from '../icons/paths/core.js'
import { edit, photo } from '../icons/paths/more.js'
import { undo } from '../icons/paths/ui.js'
import { define, emit, mount, bindLanguage, message as msg } from './core.js'

const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n))
const finite = (value, fallback) =>
  value === null || !Number.isFinite(Number(value)) ? fallback : Number(value)
const pixels = (n, fallback) => Math.round(clamp(finite(n, fallback), 1, 2048))
const tau = 2 * Math.PI
function upgrade(el, keys) {
  for (const key of keys)
    if (Object.hasOwn(el, key)) {
      const value = el[key]
      delete el[key]
      el[key] = value
    }
}
function surface(host, width, height = width) {
  const canvas = host.ownerDocument.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}
function encode(el, canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error(msg(el, '无法生成图片，请减小导出尺寸。')))
    }, 'image/png')
  )
}
const icons = {
  image: svg(photo, 18),
  reset: svg(replay, 18),
  minus: svg(minus, 18),
  plus: svg(plus, 18),
  undo: svg(undo, 18),
  pen: svg(edit, 18),
  star: svg(spark, 18)
}
const css = `
  :host{display:block;inline-size:min(100%,var(--grow-canvas-width,360px));max-inline-size:100%;min-inline-size:0;
    color:var(--grow-fg);font-size:14px;line-height:1.5}
  button{display:inline-flex;align-items:center;justify-content:center;gap:6px;
    border:0;background:transparent;cursor:pointer;color:var(--grow-fg);font-weight:570;
    min-height:44px;min-width:44px;padding:6px 10px;border-radius:var(--grow-radius-control);
    touch-action:manipulation;transition:transform var(--grow-time-press) var(--grow-ease),background-color var(--grow-time-color)}
  button:disabled{opacity:.5;cursor:default}
  button:not(:disabled):active{transform:translateY(1px)}
  @media(hover:hover){button:not(:disabled):hover{background:var(--grow-soft)}}
  button:focus-visible,canvas:focus-visible{outline-offset:-3px}
  svg{display:block;pointer-events:none;flex:none}
  canvas{display:block;inline-size:100%;block-size:100%;position:absolute;inset:0;
    user-select:none;-webkit-touch-callout:none;touch-action:none}
  :host([disabled]) canvas{touch-action:auto;pointer-events:none}
  [part=frame]{position:relative;isolation:isolate;overflow:clip;border-radius:var(--grow-radius-panel);background:var(--grow-soft)}
  [part=tools]{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px}
  [part=status]{font-size:13px;color:var(--grow-muted);text-align:center;overflow-wrap:anywhere}
  [part=status]:empty{display:none}
  [part=status][data-error]{color:var(--grow-danger)}
  @media(prefers-reduced-motion:reduce){button:active{transform:none!important}}
  @media(forced-colors:active){button,[part=frame]{border:1px solid ButtonText}}
`

// Work in local fractions; in-progress edits can be rolled back on a lost
// capture, visibility change, Escape or element removal.
function contacts(canvas, handlers, multi = false) {
  const points = new Map()
  let active
  const cancel = () => {
    if (!active) return
    active.abort()
    active = null
    const ids = [...points.keys()]
    points.clear()
    for (const id of ids) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
    handlers.cancel()
  }
  const point = (event, r = canvas.getBoundingClientRect()) => ({
    x: (event.clientX - r.left) / Math.max(1, r.width),
    y: (event.clientY - r.top) / Math.max(1, r.height),
    pressure: event.pressure,
    pen: event.pointerType === 'pen'
  })
  canvas.addEventListener('pointerdown', (event) => {
    if (
      event.button !== 0 ||
      handlers.blocked() ||
      points.has(event.pointerId) ||
      points.size >= (multi ? 2 : 1)
    )
      return
    const first = points.size === 0
    if (first) {
      active = new AbortController()
      const { signal } = active
      const doc = canvas.ownerDocument
      doc.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            cancel()
          }
        },
        { capture: true, signal }
      )
      doc.defaultView.addEventListener('blur', cancel, { signal })
      doc.addEventListener(
        'visibilitychange',
        () => {
          if (doc.hidden) cancel()
        },
        { signal }
      )
    }
    points.set(event.pointerId, point(event))
    try {
      canvas.setPointerCapture(event.pointerId)
    } catch {
      /* Already released */
    }
    handlers.start([...points.values()], first)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!points.has(e.pointerId)) return
    const rect = canvas.getBoundingClientRect()
    const samples = multi ? null : e.getCoalescedEvents?.()
    for (const ev of samples?.length ? samples : [e]) {
      if (!points.has(e.pointerId)) break
      points.set(e.pointerId, point(ev, rect))
      handlers.move([...points.values()])
    }
  })
  canvas.addEventListener('pointerup', (e) => {
    if (!points.has(e.pointerId)) return
    const previous = points.get(e.pointerId)
    const last = point(e)
    if (Math.abs(last.x - previous.x) + Math.abs(last.y - previous.y) > 0.001) {
      last.pressure = previous.pressure
      points.set(e.pointerId, last)
      handlers.move([...points.values()])
    }
    // An input listener may synchronously reset or remove the component.
    if (!active || !points.has(e.pointerId)) return
    points.delete(e.pointerId)
    if (points.size) handlers.start([...points.values()], false)
    else {
      active.abort()
      active = null
      handlers.end()
    }
  })
  for (const type of ['pointercancel', 'lostpointercapture'])
    canvas.addEventListener(type, (e) => {
      if (points.has(e.pointerId)) cancel()
    })
  return cancel
}

const frameRatio = 0.82
const thumb =
  'appearance:none;width:20px;height:20px;box-sizing:border-box;border:1px solid var(--grow-border);border-radius:50%;background:var(--grow-surface);box-shadow:0 1px 4px #07142526'

function measure([a, b = a]) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(0.001, Math.hypot(b.x - a.x, b.y - a.y)) }
}
export class GrowCropper extends HTMLElement {
  static observedAttributes = ['src', 'shape', 'zoom', 'disabled', 'label']
  #canvas
  #file
  #img
  #source
  #pending
  #info
  #range
  #value
  #cancel
  #resize = new ResizeObserver(() => this.#draw())
  #error = ''
  #x = 0.5
  #y = 0.5
  #guard = false

  constructor() {
    super()
    const r = mount(
      this,
      `
      <div part="tools">
        <button part="choose" type="button">${icons.image}选择图片</button>
        <input part="file" type="file" accept="image/*" hidden>
        <button part="reset" type="button">${icons.reset}重置</button>
      </div>
      <div part="frame">
        <canvas part="canvas" role="group" tabindex="0" aria-describedby="directions"></canvas>
        <div part="mask" aria-hidden="true"></div>
        <span part="status" dir="auto" role="status"></span>
      </div>
      <div part="zoom">
        <button type="button" part="minus" aria-label="缩小">${icons.minus}</button>
        <div part="rail">
          <div part="track" aria-hidden="true"><i></i></div>
          <input type="range" min="1" max="5" step="0.01" value="1" aria-label="图片缩放">
        </div>
        <span part="value" aria-hidden="true"></span>
        <button type="button" part="plus" aria-label="放大">${icons.plus}</button>
      </div>
      <span id="directions" hidden>按方向键移动裁剪中心，加减键缩放，按 0 重置。</span>
    `,
      css +
        `
      [part=tools]{margin-bottom:6px}
      [part=choose]{color:var(--grow-focus)}
      [part=frame]{aspect-ratio:1;display:grid;place-items:center}
      [part=frame]:has(canvas:focus-visible){outline:2px solid var(--grow-focus);outline-offset:3px}
      [part=frame][data-ready]{background:#152639}
      [part=frame][data-ready] canvas{cursor:grab}
      [part=frame][data-drag] canvas{cursor:grabbing}
      [part=frame]:not([data-ready]) canvas{touch-action:auto}
      canvas:focus-visible{outline:none}
      [part=mask]{position:absolute;pointer-events:none;inset:9%;box-shadow:0 0 0 100vmax #030b1699;
        border:1.5px solid #fffffff0;overflow:hidden}
      :host([shape=circle]) [part=mask]{border-radius:50%}
      [part=frame]:not([data-ready]) [part=mask]{display:none}
      [part=mask]::before{content:'';position:absolute;inset:0;opacity:0;transition:opacity .14s;
        background:linear-gradient(transparent calc(100% - 1px),#ffffff82 0) 0 0 / 100% 33.333%,
          linear-gradient(to right,transparent calc(100% - 1px),#ffffff82 0) 0 0 / 33.333% 100%}
      [data-drag] [part=mask]::before,[part=frame]:focus-within [part=mask]::before{opacity:1}
      [part=status]{padding:20px;pointer-events:none}
      [part=zoom]{display:flex;align-items:center;gap:6px;margin-top:6px}
      [part=rail]{display:grid;align-items:center;min-width:0;flex:1;position:relative}
      [part=track]{position:absolute;inset-inline:10px;block-size:6px;border-radius:9px;background:var(--grow-line);
        box-shadow:inset 0 0 0 1px var(--grow-border);pointer-events:none}
      [part=track] i{display:block;block-size:100%;background:var(--grow-accent);
        box-shadow:inset 0 0 0 1px var(--grow-active);border-radius:inherit}
      [part=zoom] input{min-width:0;width:100%;height:44px;position:relative;padding:0;
        appearance:none;background:transparent;cursor:pointer;touch-action:pan-y pinch-zoom;border-radius:10px}
      [part=zoom] input::-webkit-slider-runnable-track{height:6px;background:transparent}
      [part=zoom] input::-moz-range-track{height:6px;background:transparent}
      [part=zoom] input::-webkit-slider-thumb{${thumb};margin-top:-7px}
      [part=zoom] input::-moz-range-thumb{${thumb}}
      @media(forced-colors:active){
        [part=track]{background:CanvasText;forced-color-adjust:none}
        [part=track] i{background:Highlight}
        [part=zoom] input::-webkit-slider-thumb{border-color:ButtonText;background:Canvas}
        [part=zoom] input::-moz-range-thumb{border-color:ButtonText;background:Canvas}
      }
      [part=value]{min-width:44px;text-align:end;font-variant-numeric:tabular-nums;font-size:13px}
      :host([disabled]) :is([part=tools],[part=zoom]){display:none}
    `
    )
    this.#canvas = r.querySelector('canvas')
    this.#file = r.querySelector('[type=file]')
    this.#range = r.querySelector('[type=range]')
    this.#info = r.querySelector('[role=status]')
    this.#value = r.querySelector('[part=value]')
    r.querySelector('[part=choose]').onclick = () => this.#file.click()
    this.#file.oninput = (e) => e.stopPropagation()
    this.#file.onchange = (e) => {
      e.stopPropagation()
      const file = this.#file.files[0]
      this.#file.value = ''
      if (file) this.load(file)
    }
    this.#range.oninput = (e) => {
      e.stopPropagation()
      this.zoom = Number(this.#range.value)
      this.#notify('input')
    }
    this.#range.onchange = (e) => {
      e.stopPropagation()
      this.#notify('change')
    }
    r.querySelector('[part=minus]').onclick = () => this.#step(this.zoom - 0.1)
    r.querySelector('[part=plus]').onclick = () => this.#step(this.zoom + 0.1)
    r.querySelector('[part=reset]').onclick = () => this.#step(1, 0.5, 0.5)
    this.#canvas.onkeydown = (e) => {
      if (this.disabled || !this.ready || e.altKey || e.ctrlKey || e.metaKey) return
      const step = (e.shiftKey ? 0.01 : 0.06) * this.#side()
      const { naturalWidth: w, naturalHeight: h } = this.#img
      const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (delta) this.#step(this.zoom, this.#x + (delta[0] * step) / w, this.#y + (delta[1] * step) / h)
      else if (e.key === '+' || e.key === '=') this.#step(this.zoom + 0.1)
      else if (e.key === '-') this.#step(this.zoom - 0.1)
      else if (e.key === '0' || e.key === 'Home') this.#step(1, 0.5, 0.5)
      else return
      e.preventDefault()
    }
    let original, anchor, moved
    this.#cancel = contacts(
      this.#canvas,
      {
        blocked: () => this.disabled || !this.ready,
        start: (points, first) => {
          if (first) {
            original = { zoom: this.zoom, x: this.#x, y: this.#y }
            moved = false
            this.#canvas.parentElement.setAttribute('data-drag', '')
          } else moved = true
          anchor = { ...measure(points), cx: this.#x, cy: this.#y, zoom: this.zoom }
        },
        move: (points) => {
          const m = measure(points)
          if (!moved && Math.hypot(anchor.x - m.x, anchor.y - m.y) * this.#canvas.clientWidth < 4) return
          moved = true
          const w = this.#img.naturalWidth,
            h = this.#img.naturalHeight
          const zoom = clamp((anchor.zoom * m.d) / anchor.d, 1, 5)
          const shift = (a, b, dimension) =>
            ((a - 0.5) * this.#side(anchor.zoom) - (b - 0.5) * this.#side(zoom)) / (frameRatio * dimension)
          this.#position(zoom, anchor.cx + shift(anchor.x, m.x, w), anchor.cy + shift(anchor.y, m.y, h))
          this.#notify('input')
        },
        end: () => {
          this.#canvas.parentElement.removeAttribute('data-drag')
          if (!moved) {
            const factor = this.#side() / frameRatio
            this.setCenter(
              anchor.cx + ((anchor.x - 0.5) * factor) / this.#img.naturalWidth,
              anchor.cy + ((anchor.y - 0.5) * factor) / this.#img.naturalHeight
            )
          }
          if (this.#x !== original.x || this.#y !== original.y || this.zoom !== original.zoom)
            this.#notify('change')
        },
        cancel: () => {
          this.#canvas.parentElement.removeAttribute('data-drag')
          const changed = this.#x !== original.x || this.#y !== original.y || this.zoom !== original.zoom
          this.#position(original.zoom, original.x, original.y)
          if (changed && this.isConnected) this.#notify('input')
        }
      },
      true
    )
  }
  get src() {
    return this.getAttribute('src') || ''
  }
  set src(url) {
    this.load(String(url ?? ''))
  }
  get shape() {
    return this.getAttribute('shape') === 'circle' ? 'circle' : 'square'
  }
  set shape(value) {
    this.setAttribute('shape', value === 'circle' ? 'circle' : 'square')
  }
  get label() {
    return this.getAttribute('label') || ''
  }
  set label(value) {
    this.setAttribute('label', value)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(value) {
    this.toggleAttribute('disabled', !!value)
  }
  get zoom() {
    return clamp(finite(this.getAttribute('zoom'), 1), 1, 5)
  }
  set zoom(value) {
    this.setAttribute('zoom', String(clamp(finite(value, 1), 1, 5)))
  }
  get center() {
    return { x: this.#x, y: this.#y }
  }
  get ready() {
    return !!this.#img
  }
  get loading() {
    return !!this.#pending
  }
  get error() {
    return msg(this, this.#error)
  }
  connectedCallback() {
    bindLanguage(this, () => this.#draw())
    upgrade(this, ['label', 'disabled', 'shape', 'zoom', 'src'])
    this.#resize.observe(this.#canvas.parentElement)
    if (!this.ready && !this.loading && (this.#source || this.src)) this.#read(this.#source || this.src)
    else this.#draw()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#cancel()
    this.#resize.disconnect()
    this.#pending?.()
  }
  attributeChangedCallback(name, old, value) {
    if (this.#guard || old === value) return
    if (name === 'src') {
      this.#source = null
      if (this.isConnected) this.#read(this.src)
      else {
        this.#pending?.()
        this.#img = null
      }
    } else {
      if (this.disabled) this.#cancel()
      this.#position(this.zoom, this.#x, this.#y)
    }
  }
  load(source) {
    this.#guard = true
    if (typeof source === 'string') {
      this.#source = null
      if (source) this.setAttribute('src', source)
      else this.removeAttribute('src')
    } else {
      this.#source = source
      this.removeAttribute('src')
    }
    this.#guard = false
    return this.#read(source)
  }
  clear() {
    this.load('')
  }
  #read(source) {
    this.#cancel()
    this.#pending?.()
    this.#img = null
    this.#error = ''
    this.#x = this.#y = 0.5
    if (!source) {
      this.#draw()
      return Promise.resolve(false)
    }
    return new Promise((resolve) => {
      const image = new Image()
      let local
      const complete = (status) => {
        image.onload = image.onerror = null
        if (local) URL.revokeObjectURL(local)
        this.#pending = null
        if (status === 'cancel') {
          image.removeAttribute('src')
          resolve(false)
          return
        }
        if (status === 'success') this.#img = image
        else this.#error = '图片无法读取。请换一张本地图片，或使用允许跨域读取的地址。'
        this.#draw()
        if (this.ready) emit(this, 'ready', { width: image.naturalWidth, height: image.naturalHeight })
        else emit(this, 'grow-error', { message: this.error })
        resolve(status === 'success')
      }
      this.#pending = () => complete('cancel')
      this.#draw()
      image.onload = () => {
        try {
          if (!image.naturalWidth || !image.naturalHeight) return complete('error')
          const sample = surface(this, 1).getContext('2d')
          sample.drawImage(image, 0, 0, 1, 1)
          sample.getImageData(0, 0, 1, 1)
        } catch {
          return complete('error')
        }
        complete('success')
      }
      image.onerror = () => complete('error')
      try {
        image.crossOrigin = 'anonymous'
        if (typeof source === 'string') {
          const url = new URL(source, this.ownerDocument.baseURI)
          if (!['https:', 'http:', 'blob:', 'data:'].includes(url.protocol)) return complete('error')
          image.src = url.href
        } else {
          local = URL.createObjectURL(source)
          image.src = local
        }
        emit(this, 'grow-loadstart')
      } catch {
        complete('error')
      }
    })
  }
  #side(zoom = this.zoom) {
    return Math.min(this.#img.naturalWidth, this.#img.naturalHeight) / zoom
  }
  #position(zoom, x, y) {
    if (zoom !== this.zoom) {
      this.#guard = true
      this.zoom = zoom
      this.#guard = false
    }
    if (this.#img) {
      const half = this.#side() / 2
      const rx = half / this.#img.naturalWidth,
        ry = half / this.#img.naturalHeight
      this.#x = clamp(x, rx, 1 - rx)
      this.#y = clamp(y, ry, 1 - ry)
    }
    this.#draw()
  }
  setCenter(x, y) {
    this.#position(this.zoom, finite(x, 0.5), finite(y, 0.5))
  }
  reset() {
    this.#cancel()
    this.#position(1, 0.5, 0.5)
  }
  #notify(type) {
    emit(this, type, { zoom: this.zoom, center: this.center, shape: this.shape })
  }
  #step(zoom, x = this.#x, y = this.#y) {
    const before = [this.zoom, this.#x, this.#y]
    this.#position(clamp(zoom, 1, 5), x, y)
    if (before[0] === this.zoom && before[1] === this.#x && before[2] === this.#y) return
    this.#notify('input')
    this.#notify('change')
  }
  #draw() {
    const canvas = this.#canvas
    const root = this.shadowRoot
    const locked = this.disabled || !this.ready
    root.querySelector('[part=choose]').disabled = this.#file.disabled = this.disabled
    root.querySelector('[part=reset]').disabled = this.#range.disabled = locked
    root.querySelector('[part=plus]').disabled = locked || this.zoom >= 5
    root.querySelector('[part=minus]').disabled = locked || this.zoom <= 1
    this.#range.value = String(this.zoom)
    root.querySelector('[part=track] i').style.width = (this.zoom - 1) * 25 + '%'
    this.#value.textContent = Math.round(this.zoom * 100) + '%'
    this.#range.setAttribute('aria-valuetext', this.#value.textContent)
    canvas.tabIndex = locked ? -1 : 0
    canvas.setAttribute('aria-label', this.getAttribute('label') || msg(this, '裁剪区域'))
    canvas.parentElement.toggleAttribute('data-ready', this.ready)
    this.#info.toggleAttribute('data-error', !!this.#error)
    this.#info.textContent = this.loading
      ? msg(this, '正在读取图片…')
      : this.error || (this.ready ? '' : msg(this, '请选择本地图片'))
    const size = Math.min(1280, Math.max(1, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio))))
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, size, size)
    if (!this.ready) return
    const img = this.#img
    const factor = (size * frameRatio) / this.#side()
    const w = img.naturalWidth * factor,
      h = img.naturalHeight * factor
    ctx.drawImage(img, size / 2 - this.#x * w, size / 2 - this.#y * h, w, h)
  }
  async toBlob(size = 512) {
    if (!this.ready) throw new DOMException(msg(this, '请先选择可读取的图片。'), 'InvalidStateError')
    const n = pixels(size, 512)
    const canvas = surface(this, n)
    const ctx = canvas.getContext('2d')
    const img = this.#img,
      side = this.#side()
    if (this.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(n / 2, n / 2, n / 2, 0, tau)
      ctx.clip()
    }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(
      img,
      this.#x * img.naturalWidth - side / 2,
      this.#y * img.naturalHeight - side / 2,
      side,
      side,
      0,
      0,
      n,
      n
    )
    return encode(this, canvas)
  }
}
define('grow-cropper', GrowCropper)

// Store each stroke in a 512 × 256 logical coordinate system. Repaint the
// same vectors for screen, undo, theme changes and full-resolution export.
function midpoint(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}
function segment(ctx, points, i) {
  const c = points[i]
  ctx.beginPath()
  if (!i) {
    ctx.arc(c.x, c.y, c.width / 2, 0, tau)
    ctx.fill()
    return
  }
  const b = points[i - 1],
    a = points[i - 2] || b
  const start = midpoint(a, b),
    end = midpoint(b, c)
  ctx.lineWidth = (a.width + b.width * 2 + c.width) / 4
  ctx.moveTo(start.x, start.y)
  ctx.quadraticCurveTo(b.x, b.y, end.x, end.y)
  ctx.stroke()
}
function tail(ctx, points) {
  const end = points.at(-1)
  if (points.length < 2) return
  const start = midpoint(points.at(-2), end)
  ctx.beginPath()
  ctx.lineWidth = end.width
  ctx.moveTo(start.x, start.y)
  ctx.lineTo(end.x, end.y)
  ctx.stroke()
}

export class GrowSignature extends HTMLElement {
  static observedAttributes = ['label', 'mode', 'disabled', 'pressure']
  #strokes = []
  #pending
  #canvas
  #ctx
  #input
  #status
  #placeholder
  #cancel
  #theme = new MutationObserver(() => this.#redraw())
  #scheme = matchMedia('(prefers-color-scheme: dark)')
  constructor() {
    super()
    const r = mount(
      this,
      `
      <div part="modes" role="group" aria-label="签名方式">
        <button type="button" part="draw">${icons.pen}手写</button>
        <button type="button" part="type">输入姓名</button>
      </div>
      <div part="frame">
        <canvas width="1024" height="512" tabindex="0" part="canvas" role="group" aria-keyshortcuts="Control+Z Meta+Z" aria-describedby="help"></canvas>
        <span part="placeholder"></span>
      </div>
      <input part="name" type="text" maxlength="48" placeholder="输入姓名" aria-label="姓名"
        autocomplete="off" autocapitalize="off" spellcheck="false" hidden>
      <div part="tools">
        <span part="status" dir="auto" role="status"></span>
        <button type="button" part="undo">${icons.undo}撤销</button>
        <button type="button" part="clear">清空</button>
      </div>
      <span id="help" hidden>可用鼠标、触控笔或手指书写。不便手写时，选择输入姓名。</span>
    `,
      css +
        `
      [part=modes]{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:10px;
        background:var(--grow-soft);padding:4px;border-radius:17px}
      [part=modes] button{color:var(--grow-muted)}
      [part=modes] button[aria-pressed=true]{color:var(--grow-fg);background:var(--grow-surface);
        box-shadow:0 1px 3px #081b2515,inset 0 0 0 1px var(--grow-line)}
      [part=frame]{aspect-ratio:2;border:1px solid var(--grow-line);display:grid;place-items:center;
        background:radial-gradient(circle,var(--grow-line) 1px,transparent 1px) 0 0/15px 15px,var(--grow-surface)}
      [part=frame]::before{content:'';position:absolute;inset-inline:8%;bottom:21%;border-bottom:1px dashed var(--grow-border);opacity:.6}
      [part=placeholder]{pointer-events:none;color:var(--grow-muted);font-size:14px;letter-spacing:.08em}
      canvas{cursor:crosshair}
      :host([mode=text]) canvas{pointer-events:none;touch-action:auto;cursor:auto}
      :host([mode=text]) [part=frame]::before{display:none}
      input{margin-top:10px;inline-size:100%;min-height:44px;border:1px solid var(--grow-border);
        background:var(--grow-surface);border-radius:var(--grow-radius-control);padding:9px 12px;font-size:16px}
      [part=tools]{margin-top:4px;justify-content:end}
      [part=status]{margin-inline-end:auto}
      :host([disabled]) :is([part=tools],[part=modes],input){display:none!important}
      @media(forced-colors:active){[aria-pressed=true]{outline:2px solid Highlight;outline-offset:-3px}}
    `
    )
    this.#canvas = r.querySelector('canvas')
    this.#ctx = this.#canvas.getContext('2d')
    this.#input = r.querySelector('input')
    this.#placeholder = r.querySelector('[part=placeholder]')
    this.#status = r.querySelector('[role=status]')
    for (const name of ['draw', 'type'])
      r.querySelector('[part=' + name + ']').onclick = () => {
        const mode = name === 'draw' ? 'draw' : 'text'
        if (mode === this.mode) return
        this.mode = mode
        this.#notify()
        if (mode === 'text') this.#input.focus()
      }
    r.querySelector('[part=undo]').onclick = () => this.undo()
    r.querySelector('[part=clear]').onclick = () => this.clear()
    this.#input.oninput = (e) => {
      e.stopPropagation()
      this.#redraw()
      this.#notify('input')
    }
    this.#input.onchange = (e) => {
      e.stopPropagation()
      this.#notify()
    }
    this.#canvas.onkeydown = (e) => {
      if (!this.disabled && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault()
        this.undo()
      }
    }
    this.#cancel = contacts(this.#canvas, {
      blocked: () => this.disabled || this.mode !== 'draw',
      start: ([p]) => {
        this.#pending = []
        this.#placeholder.hidden = true
        this.#append(p)
      },
      move: ([p]) => this.#append(p),
      end: () => {
        tail(this.#ctx, this.#pending)
        this.#strokes.push(this.#pending)
        this.#pending = null
        this.#sync()
        this.#notify()
      },
      cancel: () => {
        this.#pending = null
        this.#redraw()
      }
    })
  }
  get mode() {
    return this.getAttribute('mode') === 'text' ? 'text' : 'draw'
  }
  set mode(v) {
    this.setAttribute('mode', v === 'text' ? 'text' : 'draw')
  }
  get text() {
    return this.#input.value
  }
  set text(v) {
    this.#input.value = Array.from(String(v ?? ''))
      .slice(0, 48)
      .join('')
    this.#redraw()
  }
  get pressure() {
    return this.hasAttribute('pressure')
  }
  set pressure(v) {
    this.toggleAttribute('pressure', !!v)
  }
  get label() {
    return this.getAttribute('label') || ''
  }
  set label(value) {
    this.setAttribute('label', value)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  get empty() {
    return this.mode === 'text' ? !this.text.trim() : this.strokeCount === 0
  }
  get strokeCount() {
    return this.#strokes.length
  }
  get canUndo() {
    return this.mode === 'draw' && this.strokeCount > 0
  }
  connectedCallback() {
    bindLanguage(this, () => this.#sync())
    upgrade(this, ['label', 'disabled', 'pressure', 'mode', 'text'])
    for (let el = this; el; el = el.assignedSlot || el.parentElement || el.getRootNode().host)
      this.#theme.observe(el, { attributes: true, attributeFilter: ['data-grow-theme'] })
    this.#scheme.addEventListener('change', this.#redraw)
    this.#redraw()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#cancel()
    this.#theme.disconnect()
    this.#scheme.removeEventListener('change', this.#redraw)
  }
  attributeChangedCallback(name, old, next) {
    if (!this.isConnected || old === next) return
    if (name === 'mode' || this.disabled) this.#cancel()
    this.#redraw()
  }
  #append(p) {
    if (!this.#pending) return
    const x = clamp(p.x) * 512,
      y = clamp(p.y) * 256
    const width = this.pressure && p.pen && p.pressure > 0 ? 1.6 + 5.8 * clamp(p.pressure) : 4.2
    const last = this.#pending.at(-1)
    if (last && Math.hypot(last.x - x, last.y - y) < 0.4) return
    this.#pending.push({ x, y, width })
    segment(this.#ctx, this.#pending, this.#pending.length - 1)
  }
  #paint(canvas, ink, preview = false) {
    const ctx = canvas.getContext('2d')
    ctx.setTransform(canvas.width / 512, 0, 0, canvas.height / 256, 0, 0)
    ctx.clearRect(0, 0, 512, 256)
    ctx.strokeStyle = ctx.fillStyle = ink
    ctx.lineCap = ctx.lineJoin = 'round'
    if (this.mode === 'text') {
      ctx.font = '600 68px serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const text = this.text.trim()
      const size = Math.min(68, (68 * 456) / Math.max(1, ctx.measureText(text).width))
      ctx.font = '600 ' + size + 'px serif'
      ctx.fillText(text, 256, 128, 456)
      return
    }
    for (const stroke of this.#strokes) {
      stroke.forEach((_, i) => segment(ctx, stroke, i))
      tail(ctx, stroke)
    }
    if (preview) this.#pending?.forEach((_, i) => segment(ctx, this.#pending, i))
  }
  #redraw = () => {
    this.#paint(this.#canvas, getComputedStyle(this).color || '#132434', true)
    this.#sync()
  }
  #sync() {
    const r = this.shadowRoot,
      typed = this.mode === 'text'
    const draw = r.querySelector('[part=draw]'),
      type = r.querySelector('[part=type]')
    draw.setAttribute('aria-pressed', String(!typed))
    type.setAttribute('aria-pressed', String(typed))
    draw.disabled = type.disabled = this.#input.disabled = this.disabled
    this.#input.hidden = !typed
    this.#canvas.tabIndex = typed || this.disabled ? -1 : 0
    this.#canvas.setAttribute(
      'aria-label',
      typed ? msg(this, '文字预览') : this.getAttribute('label') || msg(this, '手写签名区')
    )
    this.#placeholder.hidden = !this.empty || !!this.#pending
    this.#placeholder.textContent = typed
      ? msg(this, '姓名预览')
      : this.disabled
        ? msg(this, '手写或输入姓名')
        : msg(this, '在此手写')
    const undo = r.querySelector('[part=undo]')
    undo.hidden = typed
    undo.disabled = this.disabled || !this.canUndo
    r.querySelector('[part=clear]').disabled = this.disabled || (!this.strokeCount && !this.text)
    const status = typed
      ? this.empty
        ? msg(this, '尚未输入')
        : msg(this, '已输入姓名')
      : msg(this, '已写 {} 笔', this.strokeCount)
    if (this.#status.textContent !== status) this.#status.textContent = status
  }
  #notify(type = 'change') {
    emit(this, type, { mode: this.mode, empty: this.empty, strokes: this.strokeCount })
  }
  undo() {
    this.#cancel()
    if (!this.canUndo) return false
    this.#strokes.pop()
    this.#redraw()
    this.#notify()
    return true
  }
  clear() {
    this.#cancel()
    if (!this.strokeCount && !this.text) return
    this.#strokes.length = 0
    this.#input.value = ''
    this.#redraw()
    this.#notify()
  }
  async toBlob(width = 960) {
    if (this.empty || this.#pending)
      throw new DOMException(msg(this, '请先完成手写或输入姓名。'), 'InvalidStateError')
    const w = pixels(width, 960)
    const output = surface(this, w, Math.max(1, Math.round(w / 2)))
    this.#paint(output, '#102431')
    return encode(this, output)
  }
}
define('grow-signature', GrowSignature)

// The opaque film is generated locally. Erasure is measured on a smaller
// alpha mask, so retracing a mark never counts a second time.
const filmCache = new WeakMap()
function film(host) {
  if (filmCache.has(host.ownerDocument)) return filmCache.get(host.ownerDocument)
  const tile = surface(host, 640, 400)
  const ctx = tile.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 640, 400)
  for (const [at, c] of [
    [0, '#152348'],
    [0.35, '#163458'],
    [0.76, '#074452'],
    [1, '#0a766d']
  ])
    g.addColorStop(at, c)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 640, 400)
  const shine = ctx.createRadialGradient(148, 0, 0, 148, 0, 390)
  shine.addColorStop(0, '#6189ff70')
  shine.addColorStop(1, '#1687be00')
  ctx.fillStyle = shine
  ctx.fillRect(0, 0, 640, 400)
  for (let i = 0; i < 70; i++) {
    const t = i / 69
    ctx.beginPath()
    ctx.moveTo(-6, 286 + 172 * t)
    ctx.bezierCurveTo(194, 414 - 248 * t, 380, 120 + 510 * t, 648, 234 + 98 * t)
    ctx.strokeStyle = 'rgba(127,251,228,' + (0.12 + 0.34 * Math.sin(t * Math.PI)) + ')'
    ctx.lineWidth = i % 8 ? 0.85 : 1.6
    ctx.stroke()
  }
  for (let i = 0; i < 148; i++) {
    const x = (i * 317 + 21 * i * i) % 640,
      y = (i * i * 19 + 113 * i) % 394
    ctx.fillStyle = i % 5 ? '#bbf2ff64' : '#ffffffb0'
    ctx.beginPath()
    ctx.arc(x, y, i % 6 ? 0.85 : 1.9, 0, tau)
    ctx.fill()
  }
  ctx.strokeStyle = '#b4fafa55'
  ctx.lineWidth = 1.5
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.ellipse(530, 42, 120 + i * 26, 54 + i * 12, -0.53, 0, tau)
    ctx.stroke()
  }
  filmCache.set(host.ownerDocument, tile)
  return tile
}

export class GrowScratch extends HTMLElement {
  static observedAttributes = ['progress', 'threshold', 'disabled', 'label']
  #canvas
  #mask
  #ink
  #overlay
  #label
  #meter
  #button
  #content
  #cancel
  #saved
  #previous
  #frame = 0
  #start = 0
  #percent = 0
  #guard = false
  constructor() {
    super()
    const r = mount(
      this,
      `
      <div part="frame">
        <div part="content" id="postcard" inert aria-hidden="true"><slot></slot></div>
        <canvas part="canvas" width="640" height="400" aria-hidden="true"></canvas>
        <div part="prompt" aria-hidden="true">${icons.star}<span></span></div>
      </div>
      <div part="tools">
        <span part="meter" role="progressbar" aria-label="已刮开" aria-valuemin="0" aria-valuemax="100"></span>
        <button type="button" part="reveal" aria-controls="postcard"></button>
      </div>
      <span role="status" part="status"></span>
    `,
      css +
        `
      [part=frame]{display:grid;position:relative;aspect-ratio:16/10;align-items:stretch;min-block-size:120px}
      [part=content]{display:grid;align-items:center;min-block-size:0;min-inline-size:0;overflow:auto}
      ::slotted(img){display:block;inline-size:100%;block-size:100%;object-fit:cover}
      canvas{cursor:crosshair;transition:opacity var(--grow-time-move),transform var(--grow-time-spring) var(--grow-ease)}
      [part=prompt]{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;
        justify-content:center;gap:8px;padding:16px;font-weight:600;letter-spacing:.045em;text-align:center;
        color:#efffff;pointer-events:none;font-size:clamp(14px,1.6vw,19px);text-shadow:0 1px 6px #05142580;
        transition:opacity var(--grow-time-press)}
      [part=prompt] svg{width:26px;height:26px;color:#9affec}
      [data-started] [part=prompt]{opacity:0}
      [data-open] canvas{pointer-events:none;touch-action:auto;opacity:0;transform:scale(1.025)}
      [part=tools]{margin-top:6px}
      button{color:var(--grow-focus)}
      [part=meter]{font-size:13px;color:var(--grow-muted);font-variant-numeric:tabular-nums}
      [part=status]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
      :host([disabled]) [part=tools]{display:none}
      @media(forced-colors:active){[part=prompt] span{color:CanvasText;background:Canvas}}
    `
    )
    this.#content = r.getElementById('postcard')
    this.#canvas = r.querySelector('canvas')
    this.#label = r.querySelector('[part=prompt] span')
    this.#meter = r.querySelector('[role=progressbar]')
    this.#button = r.querySelector('button')
    this.#button.onclick = () => (this.revealed ? this.reset() : this.reveal())
    this.#mask = surface(this, 256, 160)
    this.#ink = this.#mask.getContext('2d', { willReadFrequently: true })
    this.#ink.lineWidth = 30
    this.#ink.lineCap = this.#ink.lineJoin = 'round'
    this.#cancel = contacts(this.#canvas, {
      blocked: () => this.disabled || this.revealed,
      start: ([point]) => {
        this.#saved = this.#ink.getImageData(0, 0, 256, 160)
        this.#start = this.progress
        this.#previous = null
        this.#ink.lineWidth = clamp((38 * 256) / Math.max(1, this.#canvas.clientWidth), 21, 56)
        this.#canvas.parentElement.setAttribute('data-started', '')
        this.#mark(point)
      },
      move: ([point]) => this.#mark(point),
      end: () => {
        const coverage = this.#measure()
        this.#saved = this.#previous = null
        this.#commit(coverage >= this.threshold ? 100 : this.progress, this.#start)
      },
      cancel: () => {
        cancelAnimationFrame(this.#frame)
        this.#frame = 0
        this.#ink.putImageData(this.#saved, 0, 0)
        this.#saved = this.#previous = null
        const changed = this.#percent !== this.#start
        this.#percent = this.#start
        this.#paint()
        if (changed && this.isConnected) emit(this, 'input', { progress: this.progress, revealed: false })
      }
    })
  }
  get progress() {
    return this.#percent
  }
  set progress(v) {
    this.setAttribute('progress', String(v))
  }
  get threshold() {
    return clamp(finite(this.getAttribute('threshold'), 55), 1, 100)
  }
  set threshold(v) {
    this.setAttribute('threshold', String(v))
  }
  get revealed() {
    return this.progress === 100
  }
  get label() {
    return this.getAttribute('label') || ''
  }
  set label(value) {
    this.setAttribute('label', value)
  }
  get disabled() {
    return this.hasAttribute('disabled')
  }
  set disabled(v) {
    this.toggleAttribute('disabled', !!v)
  }
  connectedCallback() {
    bindLanguage(this, () => this.#paint())
    this.#overlay ??= film(this)
    upgrade(this, ['label', 'disabled', 'threshold', 'progress'])
    this.#paint()
  }
  disconnectedCallback() {
    bindLanguage(this)
    this.#cancel()
    cancelAnimationFrame(this.#frame)
    this.#frame = 0
  }
  attributeChangedCallback(name, old, v) {
    if (this.#guard || old === v) return
    if (name === 'progress' && v !== null && +v === this.progress) return
    this.#cancel()
    if (name === 'progress') {
      const progress = Math.round(clamp(finite(v, 0), 0, 100))
      this.#percent = progress >= this.threshold ? 100 : progress
      this.#ink.clearRect(0, 0, 256, 160)
      if (this.#percent < 100) this.#ink.fillRect(0, 0, (256 * this.#percent) / 100, 160)
    } else if (name === 'threshold' && this.progress >= this.threshold) this.#percent = 100
    if (this.isConnected) this.#paint()
  }
  #mark(point) {
    const x = point.x * 256,
      y = point.y * 160
    const ctx = this.#ink
    ctx.beginPath()
    if (this.#previous) {
      ctx.moveTo(this.#previous.x, this.#previous.y)
      ctx.lineTo(x, y)
      ctx.stroke()
    } else {
      ctx.arc(x, y, ctx.lineWidth / 2, 0, tau)
      ctx.fill()
    }
    this.#previous = { x, y }
    if (!this.#frame) this.#frame = requestAnimationFrame(() => this.#measure())
  }
  #measure() {
    cancelAnimationFrame(this.#frame)
    this.#frame = 0
    const alpha = this.#ink.getImageData(0, 0, 256, 160).data
    let sum = 0
    for (let i = 3; i < alpha.length; i += 4) sum += alpha[i]
    const coverage = Math.round((sum / (255 * 256 * 160)) * 100)
    const next = Math.min(99, coverage)
    const changed = this.#percent !== next
    this.#percent = next
    this.#paint()
    if (changed) emit(this, 'input', { progress: next, revealed: false })
    return coverage
  }
  #paint() {
    if (!this.#overlay) return
    const ctx = this.#canvas.getContext('2d')
    ctx.globalCompositeOperation = 'source-over'
    ctx.drawImage(this.#overlay, 0, 0)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.drawImage(this.#mask, 0, 0, 640, 400)
    ctx.globalCompositeOperation = 'source-over'
    const frame = this.#canvas.parentElement
    frame.toggleAttribute('data-started', !!this.progress || !!this.#saved)
    frame.toggleAttribute('data-open', this.revealed)
    if (!this.revealed && this.#content.matches(':focus-within')) this.#button.focus({ preventScroll: true })
    this.#content.inert = !this.revealed
    this.#content.setAttribute('aria-hidden', String(!this.revealed))
    this.#meter.textContent = this.progress + '%'
    this.#meter.setAttribute('aria-valuenow', String(this.progress))
    this.#label.textContent = this.getAttribute('label') || msg(this, '刮开明信片')
    this.#button.disabled = this.disabled
    this.#button.textContent = this.revealed ? msg(this, '重新覆盖') : msg(this, '直接揭晓')
    this.#button.setAttribute('aria-expanded', String(this.revealed))
    this.shadowRoot.querySelector('[role=status]').textContent = this.revealed
      ? msg(this, '明信片已揭晓')
      : ''
  }
  #commit(percent, before) {
    this.#percent = percent
    this.#guard = true
    this.setAttribute('progress', String(percent))
    this.#guard = false
    if (this.isConnected) this.#paint()
    if (percent === before) return
    const detail = { progress: percent, revealed: this.revealed }
    emit(this, 'change', detail)
    if (percent === 100) emit(this, 'reveal', detail)
  }
  reveal() {
    this.#cancel()
    if (!this.revealed) this.#commit(100, this.progress)
  }
  reset() {
    this.#cancel()
    this.#ink.clearRect(0, 0, 256, 160)
    this.#commit(0, this.progress)
  }
}
define('grow-scratch', GrowScratch)
