// Plain ESM. A path definition and the serializer also work in Node, without a DOM.
const escape = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
const paint = (value) => {
  if (
    typeof value !== 'string' ||
    !/^(?:currentColor|transparent|#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8})$/i.test(value)
  )
    throw new TypeError('Use a hex color or currentColor')
  return value
}
const number = (value, min, max) => {
  if (!Number.isFinite(value) || value < min || value > max) throw new RangeError('Invalid icon measurement')
  return value
}

// Keep cap and join choices paired, so a single setting can style a whole
// product or one contained set of controls without rewriting any paths.
export function iconStyle({ stroke, corner, accent, size } = {}) {
  const props = {}
  if (stroke !== undefined) props['--grow-icon-stroke'] = String(number(stroke, 0.5, 4))
  if (corner !== undefined) {
    if (!['round', 'bevel', 'sharp'].includes(corner)) throw new TypeError('Invalid corner style')
    props['--grow-icon-cap'] = corner === 'sharp' ? 'square' : corner === 'bevel' ? 'butt' : 'round'
    props['--grow-icon-join'] = corner === 'sharp' ? 'miter' : corner
  }
  if (accent !== undefined) props['--grow-icon-accent'] = paint(accent)
  if (size !== undefined) props['--grow-icon-size'] = number(size, 1, 4096) + 'px'
  return props
}

export function toSVG(
  { name, paths },
  {
    size = 24,
    stroke = 1.75,
    corner = 'round',
    color = 'currentColor',
    accent = '#5576ee',
    duotone = false,
    filled = false,
    label
  } = {}
) {
  const style = iconStyle({ size, stroke, corner, accent })
  const dots = name === 'dots'
  const cap = dots ? 'round' : style['--grow-icon-cap']
  const join = style['--grow-icon-join']
  const width = dots ? +(stroke * 1.65).toFixed(3) : stroke
  const a11y = label ? 'role="img" aria-label="' + escape(label) + '"' : 'aria-hidden="true"'
  // The 24-unit grid supports up to a 3-unit stroke. Reserve extra
  // room for a sharp join when exporting oversized strokes.
  const pad = Math.max(0, stroke - 3)
  const main = paint(color)
  const body = paths
    .map((d, i) => {
      const fill = filled && !i ? ' fill="' + main + '"' : ''
      const tone = i && duotone ? ' stroke="' + accent + '"' : ''
      return '<path d="' + escape(d) + '"' + fill + tone + '/>'
    })
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${24 + 2 * pad} ${24 + 2 * pad}" width="${size}" height="${size}" fill="none" stroke="${main}" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="${join}" stroke-miterlimit="2" ${a11y}>${body}</svg>`
}
