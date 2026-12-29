// A browser-independent palette generator. Only applyPalette / resetPalette need a DOM.
import { ensureTokens, emit } from './core.js'
import { colorRules } from './palette.js'
import tokens from '../tokens.json' with { type: 'json' }

export const palettePresets = Object.freeze(
  [
    ['mint', '薄荷', '#39e6be', '#4685ff'],
    ['lagoon', '深海', '#2965e9', '#07b7ab'],
    ['iris', '鸢尾', '#8452dc', '#dc6998'],
    ['peach', '珊瑚', '#f76b56', '#e1a428'],
    ['pine', '松林', '#168461', '#88b530'],
    ['ink', '石墨', '#2b3039', '#8993ad']
  ].map(([id, name, primary, secondary]) => Object.freeze({ id, name, primary, secondary }))
)

export function normalizeColor(value) {
  if (typeof value !== 'string' || !/^#?(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim()))
    throw new TypeError('Expected a three- or six-digit hex color')
  const str = value.trim().replace('#', '').toLowerCase()
  return '#' + (str.length === 3 ? str.replace(/./g, (x) => x + x) : str)
}
const clamp = (x) => Math.max(0, Math.min(1, x))
const fromGamma = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
const toGamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)
const linear = (hex) =>
  normalizeColor(hex)
    .slice(1)
    .match(/../g)
    .map((x) => fromGamma(parseInt(x, 16) / 255))
function luminance(hex) {
  const [r, g, b] = linear(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrastRatio(colorA, colorB) {
  const x = luminance(colorA) + 0.05,
    y = luminance(colorB) + 0.05
  return Math.max(x / y, y / x)
}

// Oklab via linear sRGB. Keep the seed's hue while correcting out-of-gamut
// colors by reducing chroma. Reference https://www.w3.org/TR/css-color-4/
function lch(color) {
  const [r, g, b] = linear(color)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const c = Math.hypot(a, y)
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: c < 0.00001 ? 0 : c,
    h: c < 0.00001 ? 4.45 : Math.atan2(y, a)
  }
}
function color(light, chroma, hue) {
  const cos = Math.cos(hue),
    sin = Math.sin(hue)
  const rgb = (c) => {
    const a = c * cos,
      b = c * sin
    const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ]
  }
  const fits = (channels) => channels.every((n) => n >= -1e-7 && n <= 1.0000001)
  let channels = rgb(chroma)
  if (!fits(channels)) {
    let min = 0,
      max = chroma
    for (let i = 0; i < 14; i++) {
      const mid = (min + max) / 2
      if (fits(rgb(mid))) min = mid
      else max = mid
    }
    channels = rgb(min)
  }
  return (
    '#' +
    channels
      .map((x) =>
        Math.round(clamp(toGamma(x)) * 255)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  )
}
function ink(fill) {
  const nearBlack = '#09121b'
  if (contrastRatio(fill, nearBlack) >= 4.65) return nearBlack
  if (contrastRatio(fill, '#ffffff') >= 4.5) return '#ffffff'
  return '#000000'
}
function foreground(base, bg, dark, preferred, limit = 4.65) {
  const make = (l) => color(l, base.c, base.h)
  const target = make(preferred)
  if (contrastRatio(target, bg) >= limit) return target
  let safe = dark ? 1 : 0,
    fail = preferred
  for (let i = 0; i < 10; i++) {
    const mid = (safe + fail) / 2
    if (contrastRatio(make(mid), bg) >= limit) safe = mid
    else fail = mid
  }
  return make(safe)
}
export function suggestSecondary(primary) {
  const p = lch(primary)
  return p.c < 0.018 ? color(0.63, 0.046, 4.6) : color(0.64, Math.min(0.185, 0.065 + p.c * 0.72), p.h + 1.21)
}
export const paletteKeys = Object.freeze(Object.keys(tokens.color.light))
const modes = ['light', 'dark']
function verifiedMap(values, complete = false) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new TypeError('Invalid palette')
  const result = {}
  for (const key of Object.keys(values)) {
    if (!paletteKeys.includes(key)) throw new TypeError('Unknown palette color ' + key)
    result[key] = normalizeColor(values[key])
  }
  if (complete && Object.keys(result).length !== paletteKeys.length) throw new TypeError('Incomplete palette')
  return result
}

export function createPalette(input, options = {}) {
  const spec = typeof input === 'string' ? { primary: input, ...options } : input
  if (!spec || typeof spec !== 'object') throw new TypeError('Expected a primary color or palette options')
  const primary = normalizeColor(spec.primary)
  const secondary = normalizeColor(spec.secondary ?? suggestSecondary(primary))
  const p = lch(primary),
    s = lch(secondary)
  const n =
    spec.neutral != null
      ? lch(spec.neutral)
      : { h: p.c < 0.018 ? 4.46 : p.h + 0.31, c: p.c === 0 ? 0 : 0.035 }
  const base = (light, amount) => color(light, Math.min(0.065, n.c) * amount, n.h)
  const status = {
    success: lch(spec.success ?? '#188652'),
    warning: lch(spec.warning ?? '#b26b00'),
    danger: lch(spec.danger ?? '#cb2547'),
    info: lch(spec.info ?? secondary)
  }
  const result = {}
  for (const mode of modes) {
    const dark = mode === 'dark'
    const soft = base(dark ? 0.25 : 0.953, dark ? 0.39 : 0.21)
    const muted = foreground({ h: n.h, c: Math.min(n.c, 0.029) }, soft, dark, dark ? 0.75 : 0.49, 4.8)
    const strong = (seed, light, night) => foreground(seed, soft, dark, dark ? night : light)
    const accent = dark ? color(Math.max(0.755, Math.min(0.91, p.l + 0.052)), p.c * 0.9, p.h) : primary
    const second = dark ? color(Math.max(0.735, Math.min(0.89, s.l + 0.052)), s.c * 0.91, s.h) : secondary
    const patch = verifiedMap(spec[mode] ?? {})
    const colors = {
      canvas: base(dark ? 0.15 : 0.988, dark ? 0.21 : 0.076),
      surface: base(dark ? 0.195 : 1, dark ? 0.3 : 0),
      soft,
      fg: base(dark ? 0.969 : 0.196, dark ? 0.15 : 0.41),
      muted,
      line: base(dark ? 0.311 : 0.91, dark ? 0.4 : 0.32),
      border: foreground({ h: n.h, c: Math.min(0.025, n.c) }, soft, dark, dark ? 0.63 : 0.59, 3.1),
      accent: patch.accent ?? accent,
      'on-accent': ink(patch.accent ?? accent),
      active: strong(p, 0.508, 0.846),
      focus: strong(p, 0.449, 0.89),
      glow: color(dark ? 0.84 : 0.715, p.c, p.h),
      secondary: patch.secondary ?? second,
      'on-secondary': ink(patch.secondary ?? second),
      'secondary-active': strong(s, 0.485, 0.797),
      success: strong(status.success, 0.49, 0.802),
      warning: strong(status.warning, 0.48, 0.816),
      danger: strong(status.danger, 0.505, 0.795),
      info: strong(status.info, 0.48, 0.796),
      ...patch
    }
    result[mode] = colors
  }
  return result
}

function resolvedPalette(input) {
  if (typeof input === 'string' || input?.primary != null) return createPalette(input)
  return Object.fromEntries(modes.map((mode) => [mode, verifiedMap(input?.[mode], true)]))
}
export function checkPalette(input) {
  const palette = resolvedPalette(input)
  const issues = []
  for (const mode of modes) {
    const colors = palette[mode]
    const test = (foreground, background, minimum) => {
      const ratio = contrastRatio(colors[foreground], colors[background])
      if (ratio < minimum) issues.push({ mode, foreground, background, ratio, minimum })
    }
    for (const bg of ['canvas', 'surface', 'soft']) {
      for (const fg of [
        'fg',
        'muted',
        'active',
        'focus',
        'secondary-active',
        'success',
        'warning',
        'danger',
        'info'
      ])
        test(fg, bg, 4.5)
      test('border', bg, 3)
    }
    test('on-accent', 'accent', 4.5)
    test('on-secondary', 'secondary', 4.5)
  }
  return issues
}

// The portable CSS representation is readable without the runtime.
export function paletteCSS(input, mode = 'system') {
  const palette = resolvedPalette(input)
  const block = (selector, tone) =>
    selector +
    ' {\n' +
    paletteKeys.map((key) => '  --grow-' + key + ': ' + palette[tone][key] + ';').join('\n') +
    '\n}'
  if (modes.includes(mode)) return block(':root', mode)
  if (mode !== 'system') throw new TypeError('Invalid color mode')
  return (
    block(':root, [data-grow-theme="system"], [data-grow-theme="light"]', 'light') +
    '\n@media (prefers-color-scheme: dark) {\n' +
    block(':root:not([data-grow-theme="light"]), [data-grow-theme="system"]', 'dark') +
    '\n}\n' +
    block('[data-grow-theme="dark"]', 'dark')
  )
}

const key = Symbol.for('grow-ui.palette')
function event(target, palette) {
  emit(target, 'grow-palette-change', { palette })
}
export function applyPalette(input, target = document.documentElement) {
  const palette = resolvedPalette(input)
  const doc = target.ownerDocument
  if (!doc?.head || !target.style) throw new TypeError('Expected an HTML element')
  ensureTokens()
  const root = target.getRootNode()
  if (root.host && !root.querySelector('style[data-grow-colors]')) {
    const local = doc.createElement('style')
    local.setAttribute('data-grow-colors', '')
    local.textContent = colorRules()
    root.append(local)
  }
  const state = (target[key] ??= {
    before: new Map(),
    attr: target.getAttribute('data-grow-palette'),
    revision: 0
  })
  for (const mode of modes) {
    for (const role of paletteKeys) {
      const name = '--grow-' + mode + '-' + role
      const style = target.style
      const old = style.getPropertyValue(name)
      if (!state.before.has(name)) state.before.set(name, [old, style.getPropertyPriority(name)])
      const next = palette[mode][role]
      if (next !== old) style.setProperty(name, next)
    }
  }
  target.setAttribute('data-grow-palette', String(++state.revision))
  event(target, palette)
  return palette
}
export function resetPalette(target = document.documentElement) {
  const state = target[key]
  if (!state) return
  for (const [name, [old, priority]] of state.before) target.style.setProperty(name, old, priority)
  if (state.attr === null) target.removeAttribute('data-grow-palette')
  else target.setAttribute('data-grow-palette', state.attr)
  delete target[key]
  event(target, null)
}
