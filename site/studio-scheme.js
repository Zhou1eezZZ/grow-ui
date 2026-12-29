import {
  applyPalette,
  resetPalette,
  checkPalette,
  createPalette,
  paletteKeys,
  palettePresets
} from './colors.js'
import { spring } from './motion/physics.js'

// Only the explicit Save action writes this key. A draft or an import is local
// to its editor. The two appearances are generated from a single pair of seeds.
const storage = 'grow-ui:studio:v1'
const fonts = {
  sans: 'Manrope, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  rounded: 'MuseoModerno, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  serif: 'Georgia, "Songti SC", "STSong", "SimSun", serif'
}
const corners = {
  round: ['round', 'round'],
  bevel: ['butt', 'bevel'],
  sharp: ['square', 'miter']
}
export const studioDefaults = Object.freeze({
  version: 1,
  primary: palettePresets[0].primary,
  secondary: palettePresets[0].secondary,
  font: 'sans',
  radius: 18,
  spacing: 16,
  iconStroke: 1.75,
  iconCorner: 'round',
  elasticity: 50,
  intensity: 75
})
export const studioRanges = Object.freeze({
  radius: Object.freeze([4, 28, 1, '圆角']),
  spacing: Object.freeze([10, 22, 1, '间距']),
  iconStroke: Object.freeze([1, 3, 0.25, '图标粗细']),
  elasticity: Object.freeze([0, 100, 1, '弹性']),
  intensity: Object.freeze([0, 100, 1, '动效强度'])
})
const keys = Object.keys(studioDefaults)
const hex = /^#[a-f0-9]{6}$/i
const cache = new Map()
function colors({ primary, secondary }) {
  const key = primary + secondary
  if (!cache.has(key)) {
    const palette = createPalette({ primary, secondary })
    if (checkPalette(palette).length) throw Error('主色或辅助色对比度不足，请调整后再试。')
    if (cache.size >= 12) cache.delete(cache.keys().next().value)
    cache.set(key, palette)
  }
  return cache.get(key)
}

export function validateStudioScheme(data) {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).length !== keys.length ||
    keys.some((key) => !Object.hasOwn(data, key))
  )
    throw Error('方案字段缺失或不受支持，请对照导出的 JSON。')
  if (data.version !== 1) throw Error('暂时只支持版本 1 的 Grow Studio 方案。')
  for (const key of ['primary', 'secondary']) {
    if (typeof data[key] !== 'string' || !hex.test(data[key]))
      throw Error('主色和辅助色需要使用 # 加六位十六进制颜色值。')
  }
  if (typeof data.font !== 'string' || !Object.hasOwn(fonts, data.font)) throw Error('不支持这种字体。')
  if (typeof data.iconCorner !== 'string' || !Object.hasOwn(corners, data.iconCorner))
    throw Error('不支持这种图标边角。')
  for (const [key, [min, max, step, title]] of Object.entries(studioRanges)) {
    const value = data[key]
    if (!Number.isFinite(value) || value < min || value > max || !Number.isInteger((value - min) / step)) {
      throw Error(`${title}需在 ${min} 至 ${max} 之间，步长为 ${step}。`)
    }
  }
  const result = Object.fromEntries(keys.map((k) => [k, data[k]]))
  result.primary = result.primary.toLowerCase()
  result.secondary = result.secondary.toLowerCase()
  colors(result)
  return Object.freeze(result)
}
export function parseStudioScheme(text) {
  if (typeof text !== 'string' || !text.trim()) throw Error('请粘贴方案 JSON 或选择文件。')
  if (text.length > 16384 || new TextEncoder().encode(text).length > 16384)
    throw Error('仅支持 16 KB 以内的方案。')
  let data
  try {
    data = JSON.parse(text.trim())
  } catch {
    throw Error('JSON 格式有误，请检查引号和逗号。')
  }
  return validateStudioScheme(data)
}
export function readStudioScheme() {
  try {
    return parseStudioScheme(localStorage.getItem(storage))
  } catch {
    return null
  }
}
export function saveStudioScheme(scheme) {
  const checked = validateStudioScheme(scheme)
  localStorage.setItem(storage, JSON.stringify(checked))
  return checked
}

// One physical description drives both the live animation and its CSS samples.
export function studioMotion(scheme) {
  const { elasticity, intensity } = validateStudioScheme(scheme)
  const amount = intensity / 100
  const frequency = 32 / (0.58 + 0.56 * amount)
  const tuning = { mass: 1, stiffness: frequency ** 2, damping: 2 * frequency * (1 - elasticity / 200) }
  const curve = spring(0, 1, tuning)
  let last = 0
  for (let t = 0; t < 1200; t += 4) {
    const { value, velocity } = curve.at(t)
    if (Math.abs(value - 1) > 0.005 || Math.abs(velocity) > 0.15) last = t + 4
  }
  const duration = Math.max(20, Math.ceil(last / 20) * 20)
  const points = Array.from({ length: 25 }, (_, i) =>
    i === 24 ? 1 : +curve.at((i * duration) / 24).value.toFixed(4)
  )
  return { curve, tuning, amount, duration: amount ? duration : 0, points }
}

const noMotion = {
  '--grow-time-press': '0ms',
  '--grow-time-move': '0ms',
  '--grow-time-spring': '0ms',
  '--grow-time-shadow': '0ms',
  '--grow-time-color': '0ms',
  '--grow-motion-amount': '0'
}

function compile(input) {
  const scheme = validateStudioScheme(input)
  const palette = colors(scheme)
  const { radius, spacing, iconStroke, iconCorner, font } = scheme
  const [cap, join] = corners[iconCorner]
  const { duration, amount, points } = studioMotion(scheme)
  const time = (ms) => Math.round((ms * amount) / 0.75) + 'ms'
  const vars = {
    '--grow-font': fonts[font],
    '--grow-radius-small': Math.max(2, Math.round(radius * 0.44)) + 'px',
    '--grow-radius-control': Math.round(radius * 0.72) + 'px',
    '--grow-radius-panel': radius + 'px',
    '--grow-radius-large': Math.round(radius * 1.2) + 'px',
    '--grow-button-radius': 'var(--grow-radius-control)',
    '--grow-gap': 'var(--grow-space-2)',
    '--grow-pad': 'var(--grow-space-3)',
    '--grow-icon-stroke': String(iconStroke),
    '--grow-icon-cap': cap,
    '--grow-icon-join': join,
    '--grow-motion-amount': String(amount),
    '--grow-time-press': time(120),
    '--grow-time-move': time(200),
    '--grow-time-shadow': time(140),
    '--grow-time-color': time(160),
    '--grow-time-spring': duration + 'ms',
    '--grow-spring': 'linear(' + points.join(', ') + ')',
    'font-family': 'var(--grow-font)',
    color: 'var(--grow-fg)'
  }
  for (const [index, factor] of [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4].entries()) {
    vars['--grow-space-' + index] = spacing * factor + 'px'
  }
  // Grow UI's inherited day/night switches bind each role to its nearest
  // theme boundary, including within a scoped but otherwise unthemed block.
  for (const key of paletteKeys) {
    vars['--grow-' + key] =
      `var(--grow-day, var(--grow-light-${key})) var(--grow-night, var(--grow-dark-${key}))`
  }
  const brand = {}
  for (const tone of ['light', 'dark'])
    for (const key of paletteKeys) brand['--grow-' + tone + '-' + key] = palette[tone][key]
  return { palette, vars, brand }
}

export function studioCSS(scheme) {
  const { vars, brand } = compile(scheme)
  const block = (obj, indent = '  ') =>
    Object.entries(obj)
      .map(([key, v]) => indent + key + ': ' + v + ';')
      .join('\n')
  return [
    '/* Grow Studio · use with grow-ui tokens.css on a data-grow-studio container */',
    '[data-grow-studio] {',
    block(brand),
    block(vars),
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-grow-studio] {',
    block(noMotion, '    '),
    '  }',
    '}',
    ''
  ].join('\n')
}

const scopes = new WeakMap()

function attach(scope, { vars, brand }) {
  if (!scope?.ownerDocument?.head || !scope.style) throw new TypeError('需要一个 HTML 容器。')
  const css = scope.style
  const previous = new Map(
    Object.keys({ ...vars, ...brand }).map((k) => [k, [css.getPropertyValue(k), css.getPropertyPriority(k)]])
  )
  const attr = scope.getAttribute('data-grow-studio')
  const paletteAttr = scope.getAttribute('data-grow-palette')
  const hadStyle = scope.hasAttribute('style')
  const originalPalette =
    paletteAttr !== null && Object.keys(brand).every((k) => hex.test(css.getPropertyValue(k).trim()))
      ? Object.fromEntries(
          ['light', 'dark'].map((tone) => [
            tone,
            Object.fromEntries(
              paletteKeys.map((k) => [k, css.getPropertyValue('--grow-' + tone + '-' + k).trim()])
            )
          ])
        )
      : null
  const media = scope.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
  const layers = []
  let active
  function render() {
    const last = layers.at(-1)
    const declarations = media?.matches ? { ...last.vars, ...noMotion } : last.vars
    for (const [k, v] of Object.entries(declarations))
      if (css.getPropertyValue(k) !== v || css.getPropertyPriority(k)) css.setProperty(k, v)
    if (!scope.hasAttribute('data-grow-studio')) scope.setAttribute('data-grow-studio', '')
    if (active !== last.palette) {
      active = last.palette
      applyPalette(last.palette, scope)
    }
  }
  function restore() {
    media?.removeEventListener('change', render)
    scopes.delete(scope)
    for (const [key, [value, priority]] of previous)
      if (!Object.hasOwn(brand, key)) css.setProperty(key, value, priority)
    if (attr === null) scope.removeAttribute('data-grow-studio')
    else scope.setAttribute('data-grow-studio', attr)
    // Re-establish a prior scoped palette without consuming its reset handle.
    if (originalPalette) applyPalette(originalPalette, scope)
    else resetPalette(scope)
    for (const k of Object.keys(brand)) css.setProperty(k, ...previous.get(k))
    if (paletteAttr === null) scope.removeAttribute('data-grow-palette')
    else scope.setAttribute('data-grow-palette', paletteAttr)
    if (!hadStyle && !css.length && scope.getAttribute('style') !== null) scope.removeAttribute('style')
  }
  media?.addEventListener('change', render)
  const entry = { layers, render, restore }
  scopes.set(scope, entry)
  return entry
}

// Layers can be released out of order. Replacing a live draft never has to
// flash back to the global palette or discard unrelated inline declarations.
export function applyStudioScheme(scope, scheme) {
  const layer = compile(scheme)
  const { layers, render, restore } = scopes.get(scope) ?? attach(scope, layer)
  layers.push(layer)
  render()
  return () => {
    const i = layers.indexOf(layer)
    if (i === -1) return
    layers.splice(i, 1)
    if (i === layers.length) {
      if (i) render()
      else restore()
    }
  }
}
