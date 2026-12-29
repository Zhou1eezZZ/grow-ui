// Loaded only by the website's native code panel. Convert SVG geometry here
// so the exported classes require neither an SVG parser nor a network request.
const pi = Math.PI

// SVG endpoint-to-center conversion in a translated, unrotated unit circle.
// A tangent-length factor of 4/3 tan(Δ/4) gives a cubic for each quarter-turn.
function arc(out, [x, y], [X, Y], rx, ry, rotation, large, sweep) {
  if (x === X && y === Y) return
  if (!rx || !ry) return out.push(['L', X, Y])
  rx = Math.abs(rx)
  ry = Math.abs(ry)
  const radians = ((rotation % 360) * pi) / 180
  const cos = Math.cos(radians),
    sin = Math.sin(radians)
  let u = ((x - X) * cos + (y - Y) * sin) / (2 * rx)
  let v = ((y - Y) * cos - (x - X) * sin) / (2 * ry)
  const length = Math.hypot(u, v)
  // A radius smaller than half the chord must expand to fit both endpoints.
  if (length > 1) {
    rx *= length
    ry *= length
    u /= length
    v /= length
  }
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, 1 / (length * length) - 1))
  const cx = k * v,
    cy = -k * u
  const start = Math.atan2(v - cy, u - cx)
  let delta = Math.atan2(-v - cy, -u - cx) - start
  if (sweep && delta < 0) delta += 2 * pi
  if (!sweep && delta > 0) delta -= 2 * pi
  const n = Math.max(1, Math.ceil(Math.abs(delta) / (pi / 2) - 1e-10))
  const step = delta / n,
    tangent = (4 / 3) * Math.tan(step / 4)
  const point = (a, t = 0) => {
    const p = rx * (cx + Math.cos(a) - t * Math.sin(a))
    const q = ry * (cy + Math.sin(a) + t * Math.cos(a))
    return [(x + X) / 2 + cos * p - sin * q, (y + Y) / 2 + sin * p + cos * q]
  }
  for (let i = 0; i < n; i++) {
    const a = start + i * step,
      b = a + step
    out.push(['C', ...point(a, tangent), ...point(b, -tangent), ...(i === n - 1 ? [X, Y] : point(b))])
  }
}

// One absolute segment per record. Preserve the original command for S/T:
// a cubic emitted for an arc must never supply a reflected control point.
export function normalizePath(d) {
  if (typeof d !== 'string') throw new TypeError('Expected SVG path data')
  const out = []
  const number = /[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/iy
  let i = 0,
    cmd = '',
    prev = '',
    cursor = [0, 0],
    start = cursor,
    control
  const invalid = () => {
    throw new SyntaxError('Invalid SVG path at ' + i)
  }
  const skip = () => {
    while (i < d.length && /[\s,]/.test(d[i])) i++
  }
  function take(flag = false) {
    skip()
    // Arc flags are single tokens, even when flags and coordinates touch.
    if (flag) {
      if (d[i] !== '0' && d[i] !== '1') invalid()
      return +d[i++]
    }
    number.lastIndex = i
    const token = number.exec(d)
    if (!token || !Number.isFinite(+token[0])) invalid()
    i = number.lastIndex
    return +token[0]
  }
  skip()
  while (i < d.length) {
    if (/[A-Za-z]/.test(d[i])) cmd = d[i++]
    const op = cmd.toUpperCase()
    if (!out.length && op !== 'M') invalid()
    const [x, y] = cursor
    const [dx, dy] = cmd === op ? [0, 0] : cursor
    const pair = () => [dx + take(), dy + take()]
    const mirror = () => [2 * x - control[0], 2 * y - control[1]]
    if (op === 'M') {
      cursor = start = pair()
      out.push(['M', ...cursor])
      cmd = cmd === 'm' ? 'l' : 'L'
    } else if (op === 'L' || op === 'H' || op === 'V') {
      cursor = op === 'H' ? [dx + take(), y] : op === 'V' ? [x, dy + take()] : pair()
      out.push(['L', ...cursor])
    } else if (op === 'C' || op === 'S') {
      const a = op === 'C' ? pair() : prev === 'S' || prev === 'C' ? mirror() : cursor
      control = pair()
      cursor = pair()
      out.push(['C', ...a, ...control, ...cursor])
    } else if (op === 'Q' || op === 'T') {
      control = op === 'Q' ? pair() : prev === 'T' || prev === 'Q' ? mirror() : cursor
      cursor = pair()
      out.push(['Q', ...control, ...cursor])
    } else if (op === 'A') {
      const rx = take(),
        ry = take(),
        rotation = take(),
        large = take(true),
        sweep = take(true)
      const end = pair()
      arc(out, cursor, end, rx, ry, rotation, large, sweep)
      cursor = end
    } else if (op === 'Z') {
      out.push(['Z'])
      cursor = start
      cmd = ''
    } else invalid()
    prev = op
    skip()
  }
  if (!out.length) invalid()
  return out
}

function decimal(n) {
  if (!Number.isFinite(n)) throw new RangeError('Invalid SVG coordinate')
  return String(+n.toFixed(4))
}

function quoted(text, swift) {
  // Escape template markers and control characters in the target language.
  return (
    '"' +
    text.replace(/["\\$\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069\ud800-\udfff]/gu, (ch) => {
      if (ch === '$' && swift) return ch
      if (ch === '"' || ch === '\\' || ch === '$') return '\\' + ch
      const code = ch.charCodeAt(0)
      const hex = (code >= 0xd800 && code <= 0xdfff ? 0xfffd : code).toString(16)
      return swift ? '\\u{' + hex + '}' : '\\u' + hex.padStart(4, '0')
    }) +
    '"'
  )
}

function swiftLine(name, [op, ...coords]) {
  const v = coords.map(decimal)
  const point = (i) => `CGPoint(x: ${v[i]}, y: ${v[i + 1]})`
  const end = point(v.length - 2)
  const call =
    op === 'M'
      ? `move(to: ${end})`
      : op === 'L'
        ? `addLine(to: ${end})`
        : op === 'C'
          ? `addCurve(to: ${end}, control1: ${point(0)}, control2: ${point(2)})`
          : op === 'Q'
            ? `addQuadCurve(to: ${end}, control: ${point(0)})`
            : 'closeSubpath()'
  return `            ${name}.${call}`
}

function swift({ type, size, width, cap, join, grid, label, layers }) {
  const code = layers
    .map(({ name, segments, color }) => {
      const [r, g, b] = color.slice(1).match(/../g)
      const paint = `Color(.sRGB, red: 0x${r} / 255, green: 0x${g} / 255, blue: 0x${b} / 255)`
      return `            var ${name} = Path()
${segments.map((segment) => swiftLine(name, segment)).join('\n')}
            context.stroke(${name}, with: .color(${paint}), style: stroke)`
    })
    .join('\n\n')
  return `import SwiftUI

struct ${type}Icon: View {
    var size: CGFloat = ${size}

    var body: some View {
        Canvas { context, bounds in
            let scale = min(bounds.width, bounds.height) / ${grid}
            context.translateBy(x: bounds.width / 2 - 12 * scale, y: bounds.height / 2 - 12 * scale)
            context.scaleBy(x: scale, y: scale)
            let stroke = StrokeStyle(lineWidth: ${width}, lineCap: .${cap}, lineJoin: .${join}, miterLimit: 2)

${code}
        }
        .frame(width: size, height: size)
        ${label ? '.accessibilityElement(children: .ignore)\n        .accessibilityLabel(Text(verbatim: ' + quoted(label, true) + '))' : '.accessibilityHidden(true)'}
    }
}`
}

const methods = { M: 'moveTo', L: 'lineTo', C: 'cubicTo', Q: 'quadTo', Z: 'close' }
function kotlin({ type, size, width, cap, join, grid, label, layers }) {
  const paths = layers
    .map(({ name, segments }) => {
      const steps = segments.map(
        ([op, ...args]) => `        ${methods[op]}(${args.map((n) => decimal(n) + 'f').join(', ')})`
      )
      return `    private val ${name} = Path().apply {
${steps.join('\n')}
    }`
    })
    .join('\n')
  const draws = layers
    .map(({ name, color }, i) => {
      // setColor() replaces alpha; always restore the caller's alpha afterwards.
      const paint =
        i && color === layers[0].color
          ? ''
          : `            paint.color = 0xFF${color.slice(1)}.toInt()
            paint.alpha = iconAlpha
`
      return paint + `            canvas.drawPath(${name}, paint)`
    })
    .join('\n')
  return `import android.content.res.Resources
import android.graphics.Canvas
import android.graphics.ColorFilter
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PixelFormat
import android.graphics.drawable.Drawable
import kotlin.math.roundToInt

class ${type}Drawable(resources: Resources, sizeDp: Float = ${size}f) : Drawable() {
    val label: String? = ${label ? quoted(label, false) : 'null'}
    private val side = (sizeDp * resources.displayMetrics.density).roundToInt().coerceAtLeast(1)
    private var iconAlpha = 255
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = ${width}f
        strokeCap = Paint.Cap.${cap.toUpperCase()}
        strokeJoin = Paint.Join.${join.toUpperCase()}
        strokeMiter = 2f
    }
${paths}

    override fun draw(canvas: Canvas) {
        val box = bounds
        val scale = minOf(box.width(), box.height()) / ${grid}f
        if (scale <= 0f) return
        val saved = canvas.save()
        try {
            canvas.translate(box.exactCenterX() - 12f * scale, box.exactCenterY() - 12f * scale)
            canvas.scale(scale, scale)
${draws}
        } finally {
            canvas.restoreToCount(saved)
        }
    }

    override fun getIntrinsicWidth() = side
    override fun getIntrinsicHeight() = side
    override fun getAlpha() = iconAlpha
    override fun setAlpha(alpha: Int) {
        iconAlpha = alpha.coerceIn(0, 255)
        invalidateSelf()
    }
    override fun getColorFilter() = paint.colorFilter
    override fun setColorFilter(colorFilter: ColorFilter?) {
        paint.colorFilter = colorFilter
        invalidateSelf()
    }
    @Deprecated("Required for compatibility with Drawable")
    override fun getOpacity() = PixelFormat.TRANSLUCENT
}

// val icon = ${type}Drawable(imageView.resources)
// imageView.setImageDrawable(icon)
// imageView.contentDescription = icon.label`
}

export function nativeCode(
  language,
  { name, paths },
  {
    label = '',
    size = 24,
    stroke = 1.75,
    corner = 'round',
    color = '#142421',
    accent = '#5576ee',
    duotone = false
  } = {}
) {
  if (language !== 'swift' && language !== 'kotlin') throw new TypeError('Expected swift or kotlin')
  if (
    typeof name !== 'string' ||
    !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) ||
    !Array.isArray(paths) ||
    ![1, 2].includes(paths.length)
  )
    throw new TypeError('Expected a named Grow icon with one or two paths')
  if (
    !Number.isFinite(size) ||
    size < 1 ||
    size > 4096 ||
    !Number.isFinite(stroke) ||
    stroke < 0.5 ||
    stroke > 4
  )
    throw new RangeError('Invalid icon measurement')
  if (
    !['round', 'bevel', 'sharp'].includes(corner) ||
    typeof label !== 'string' ||
    ![color, accent].every((c) => typeof c === 'string' && /^#[\da-f]{6}$/i.test(c))
  )
    throw new TypeError('Invalid icon style')
  const dots = name === 'dots'
  const spec = {
    type:
      'Grow' +
      name
        .split('-')
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .join(''),
    label,
    size: decimal(size),
    width: dots ? String(+(stroke * 1.65).toFixed(3)) : decimal(stroke),
    cap: dots || corner === 'round' ? 'round' : corner === 'sharp' ? 'square' : 'butt',
    join: corner === 'sharp' ? 'miter' : corner,
    grid: decimal(24 + 2 * Math.max(0, stroke - 3)),
    layers: paths.map((d, i) => ({
      name: i ? 'detail' : 'base',
      color: i && duotone ? accent : color,
      segments: normalizePath(d)
    }))
  }
  return language === 'swift' ? swift(spec) : kotlin(spec)
}
