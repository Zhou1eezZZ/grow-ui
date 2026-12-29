// Loaded by grow-number only for explicit visual effects. Every persistent
// glyph is generated content on the aria-hidden face, never selectable text.
const css = `
  [data-number-layer],[data-glyph]{position:absolute;inset:0;white-space:pre}
  [data-glyph]::before{content:attr(data-glyph)}
  [data-column]{position:absolute;inset-block:0;overflow:hidden;text-align:center}
`
function element(parent, attr, value = '') {
  const el = parent.ownerDocument.createElement('span')
  el.setAttribute(attr, value)
  parent.append(el)
  return el
}
const layer = (parent) => element(parent, 'data-number-layer')
const glyph = (parent, value) => element(parent, 'data-glyph', value)
const blend = (a, b, p) => a + (b - a) * p
const numeric = (type) => type === 'integer' || type === 'fraction'

// Measure the formatter's actual runs, including bidi controls, non-ASCII
// digits and grouping. A transient probe is removed before returning.
function measure(host, parts, edge) {
  const tokens = parts.flatMap(({ type, value }) =>
    (numeric(type) ? Array.from(value) : [value]).map((text) => ({ type, text }))
  )
  const probe = host.ownerDocument.createElement('span')
  probe.style.cssText = 'display:inline-block;visibility:hidden;white-space:pre'
  probe.textContent = tokens.map((t) => t.text).join('')
  host.append(probe)
  const range = probe.ownerDocument.createRange()
  const bounds = probe.getBoundingClientRect()
  const scale = parseFloat(probe.ownerDocument.defaultView.getComputedStyle(probe).width) / bounds.width || 1
  const slots = new Map(),
    counts = {}
  let offset = probe.textContent.length
  for (const { type, text } of tokens.reverse()) {
    range.setStart(probe.firstChild, offset - text.length)
    range.setEnd(probe.firstChild, offset)
    offset -= text.length
    const rect = range.getBoundingClientRect()
    if (!rect.width) continue
    // Count from the units end, so a new separator cannot shift a fraction.
    const i = counts[type] ?? 0
    counts[type] = i + 1
    slots.set(type + i, { type, text, x: Math.abs(rect[edge] - bounds[edge]) * scale, w: rect.width * scale })
  }
  probe.remove()
  return { slots, width: bounds.width * scale }
}

function flip(cell, from, to) {
  const top = 'inset(0 0 50%)',
    bottom = 'inset(50% 0 0)'
  const upper = glyph(cell, to),
    lower = glyph(cell, from),
    sheet = glyph(cell, from)
  return (t) => {
    const old = t < 0.5
    // Reveal only the part uncovered by the rotating flap. A transparent
    // page would otherwise show a second set of digits through its glyphs.
    const fold = 50 * (1 - Math.cos(Math.PI * t))
    upper.style.clipPath = 'inset(0 0 ' + Math.max(50, 100 - fold) + '% 0)'
    lower.style.clipPath = 'inset(' + Math.max(50, fold) + '% 0 0)'
    sheet.dataset.glyph = old ? from : to
    sheet.style.clipPath = old ? top : bottom
    sheet.style.transform = 'perspective(300px) rotateX(' + (old ? -t : 1 - t) * 180 + 'deg)'
    sheet.style.opacity = 1 - 0.45 * Math.sin(t * Math.PI)
  }
}

function roll(cell, a, b, digits, sign, delay) {
  const steps = (sign * (b - a) + 10) % 10
  const row = Array.from({ length: steps + 1 }, (_, i) => digits[(a + sign * i + 10) % 10])
  const strip = glyph(cell, (sign > 0 ? row : row.reverse()).join('\n'))
  return (t) => {
    const u = Math.max(0, (t - delay) / (1 - delay))
    // The last 30% of time settles a small overshoot measured in one digit,
    // not a fraction of the distance travelled by the whole reel.
    const s =
      u < 0.7
        ? (steps + 0.1) * (1 - (1 - u / 0.7) ** 3)
        : steps + 0.05 * (1 + Math.cos((Math.PI * (u - 0.7)) / 0.3))
    strip.style.transform = 'translateY(' + 100 * (sign > 0 ? -s : s - steps) + '%)'
  }
}

function columns(view, oldParts, newParts, mode, format, sign, ms) {
  const edge = view.ownerDocument.defaultView.getComputedStyle(view).direction === 'rtl' ? 'left' : 'right'
  const old = measure(view, oldParts, edge),
    next = measure(view, newParts, edge)
  const digits = Array.from(
    { length: 10 },
    (_, i) => format.formatToParts(i).find((p) => p.type === 'integer').value
  )
  const frames = []
  let rank = 0
  for (const key of new Set([...next.slots.keys(), ...old.slots.keys()])) {
    const a = old.slots.get(key),
      b = next.slots.get(key)
    const cell = element(view, 'data-column', key)
    const left = a?.x ?? Math.min(b.x, old.width)
    const right = b?.x ?? Math.min(a.x, next.width)
    const place = (p) => {
      cell.style[edge] = blend(left, right, p) + 'px'
      cell.style.width = blend(a?.w ?? 0, b?.w ?? 0, p) + 'px'
    }
    place(0)
    if (left !== right || a?.w !== b?.w) frames.push((_, p) => place(p))
    if (!a || !b) {
      glyph(cell, (a || b).text)
      frames.push((_, p) => {
        cell.style.opacity = a ? 1 - p : p
      })
      continue
    }
    const start = digits.indexOf(a.text),
      end = digits.indexOf(b.text)
    if (start < 0 || end < 0 || start === end) glyph(cell, b.text)
    else if (mode === 'flip') frames.push(flip(cell, a.text, b.text))
    else frames.push(roll(cell, start, end, digits, sign, Math.min(0.45, (rank++ * 45) / ms)))
  }
  return (t, p) => {
    for (const draw of frames) draw(t, p)
  }
}

function whole(view, mode, from, to, sign) {
  const next = glyph(view, to)
  if (mode === 'pop')
    return (t) => {
      next.style.transform = 'scale(' + (1 + 0.21 * Math.sin(Math.PI * (2 * t - t * t))) + ')'
    }
  const old = glyph(view, from)
  const slide = mode === 'slide'
  const blur = Math.min(
    slide ? 2 : 6,
    parseFloat(view.ownerDocument.defaultView.getComputedStyle(view).fontSize) * 0.14
  )
  if (slide) view.style.overflow = 'hidden'
  return (_, p) => {
    for (const [node, phase] of [
      [old, -p],
      [next, 1 - p]
    ]) {
      const hidden = Math.abs(phase)
      node.style.transform = slide
        ? 'translateY(' + phase * 70 * sign + '%)'
        : 'scale(' + (1 + phase * 0.06) + ')'
      node.style.filter = 'blur(' + hidden * blur + 'px)'
      node.style.opacity = 1 - hidden
    }
  }
}

export function createDigits(face, mode, format, from, to, ms) {
  const root = face.getRootNode()
  if (!root.querySelector('style[data-number-motion]')) {
    const style = face.ownerDocument.createElement('style')
    style.setAttribute('data-number-motion', '')
    style.textContent = css
    root.append(style)
  }
  const prior = face.firstElementChild
  face.dataset.first = ''
  const group = layer(face)
  const view = layer(group)
  const old = format.formatToParts(from),
    next = format.formatToParts(to)
  const signs = (parts) =>
    parts
      .filter(({ type }) => !numeric(type) && type !== 'group')
      .map((p) => p.value)
      .join('')
  const sign = to >= from ? 1 : -1
  const useColumns = (mode === 'roll' || mode === 'flip') && signs(old) === signs(next)
  const draw = useColumns
    ? columns(view, old, next, mode, format, sign, ms)
    : whole(view, mode, format.format(from), format.format(to), sign)
  // Transfer the last painted layer on a rapid retarget, including a folded
  // half-page or a fractional reel position. Retire it in at most 90 ms.
  if (prior) group.append(prior)
  const render = (t, p) => {
    if (prior?.parentNode) {
      const f = Math.min(1, t * Math.max(2, ms / 90))
      prior.style.opacity = 1 - f
      view.style.opacity = f
      if (f === 1) prior.remove()
    }
    draw(t, p)
  }
  render(0, 0)
  return render
}
