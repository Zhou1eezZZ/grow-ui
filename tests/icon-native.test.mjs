import assert from 'node:assert/strict'
import test from 'node:test'
import { collect } from '../icons/catalog.js'
import { nativeCode, normalizePath } from '../site/icon-native.js'

const round = (n) => +n.toFixed(4)
const geometry = (d) => normalizePath(d).map(([cmd, ...args]) => [cmd, ...args.map(round)])

test('Consecutive coordinates, relative subpaths and reflected controls use SVG cursor semantics', () => {
  assert.deepEqual(geometry('m1,2 3-1h.5v1e1Zl1.5-.5M3 4 5 6'), [
    ['M', 1, 2],
    ['L', 4, 1],
    ['L', 4.5, 1],
    ['L', 4.5, 11],
    ['Z'],
    ['L', 2.5, 1.5],
    ['M', 3, 4],
    ['L', 5, 6]
  ])
  assert.deepEqual(geometry('M1 1q2 3 4 0t4 0 4 0S16 1 16 3s1 1 2 1T19 5'), [
    ['M', 1, 1],
    ['Q', 3, 4, 5, 1],
    ['Q', 7, -2, 9, 1],
    ['Q', 11, 4, 13, 1],
    ['C', 13, 1, 16, 1, 16, 3],
    ['C', 16, 5, 17, 4, 18, 4],
    ['Q', 18, 4, 19, 5]
  ])
})

test('Arcs retain direction, radii correction, rotation and the exact endpoint', () => {
  assert.deepEqual(geometry('M1 0A1 1 0 010 1'), [
    ['M', 1, 0],
    ['C', 1, 0.5523, 0.5523, 1, 0, 1]
  ])
  assert.deepEqual(geometry('M0 4A4 2 90 0 1-2 0'), [
    ['M', 0, 4],
    ['C', -1.1046, 4, -2, 2.2091, -2, 0]
  ])
  const long = geometry('M1 0a1 1 0 10-1 1')
  assert.equal(long.length, 4)
  assert.deepEqual(long[1].slice(-2), [0, -1])
  assert.deepEqual(long.at(-1).slice(-2), [0, 1])
  const expanded = geometry('M0 0A1 1 0 0 1 6 0S7 0 8 0')
  assert.deepEqual(expanded[1].slice(-2), [3, -3])
  // The emitted cubic for the arc has no bearing on a following S.
  assert.deepEqual(expanded.at(-1), ['C', 6, 0, 7, 0, 8, 0])
  assert.deepEqual(geometry('M1 2a0 4 0 0 0 3 1a2 2 0 0 1 0 0'), [
    ['M', 1, 2],
    ['L', 4, 3]
  ])
})

// Swift spells out the endpoint before its control points. Reconstruct the
// command stream from both outputs to catch swapped controls and lost moves.
function swiftSegments(source) {
  const names = { move: 'M', addLine: 'L', addCurve: 'C', addQuadCurve: 'Q', closeSubpath: 'Z' }
  const steps = source.matchAll(/(?:base|detail)\.(\w+)\((.*)\)/g)
  return Array.from(steps, ([, method, args]) => {
    const points = Array.from(args.matchAll(/CGPoint\(x: ([^,]+), y: ([^)]+)\)/g), ([, x, y]) => [+x, +y])
    if (points.length > 1) points.push(points.shift())
    return [names[method], ...points.flat()]
  })
}
function androidSegments(source) {
  const names = { moveTo: 'M', lineTo: 'L', cubicTo: 'C', quadTo: 'Q', close: 'Z' }
  const steps = source.matchAll(/^\s*(moveTo|lineTo|cubicTo|quadTo|close)\((.*)\)$/gm)
  return Array.from(steps, ([, method, args]) => [
    names[method],
    ...args
      .split(', ')
      .filter(Boolean)
      .map((v) => Number(v.slice(0, -1)))
  ])
}

test('All catalog paths round-trip from both static native exports', async () => {
  const icons = await collect()
  const types = new Set()
  for (const icon of icons) {
    const options = { label: icon.label, duotone: true }
    const swift = nativeCode('swift', icon, options)
    const kotlin = nativeCode('kotlin', icon, options)
    const type = swift.match(/struct (Grow\w+)Icon: View/)[1]
    assert.ok(!types.has(type), type)
    types.add(type)
    assert.ok(kotlin.includes('class ' + type + 'Drawable('), icon.name)
    const expected = icon.paths.flatMap(geometry)
    assert.deepEqual(swiftSegments(swift), expected, icon.name)
    assert.deepEqual(androidSegments(kotlin), expected, icon.name)
    assert.equal(swift.match(/context\.stroke\(/g).length, icon.paths.length)
    assert.equal(kotlin.match(/canvas\.drawPath\(/g).length, icon.paths.length)
    assert.doesNotMatch(swift + kotlin, /WebView|https?:|NaN|Infinity|undefined/)
  }
})

test('Native output carries both colors, sizing, accessibility and the dots cap exception', () => {
  const options = {
    label: '图标 "左" $name \\(value)\n',
    size: 32,
    color: '#123456',
    accent: '#ABCDEF',
    stroke: 2,
    corner: 'sharp',
    duotone: true
  }
  const glyph = { name: 'eye-off', paths: ['M4 7h8', 'M1 1L2 2'] }
  const swift = nativeCode('swift', glyph, options)
  const android = nativeCode('kotlin', glyph, options)
  assert.match(swift, /GrowEyeOffIcon: View/)
  assert.match(swift, /size: CGFloat = 32/)
  assert.match(swift, /lineWidth: 2, lineCap: \.square, lineJoin: \.miter, miterLimit: 2/)
  assert.match(swift, /red: 0xAB \/ 255/)
  assert.ok(swift.includes('图标 \\"左\\" $name \\\\(value)\\u{a}'))
  assert.match(android, /GrowEyeOffDrawable\(resources: Resources, sizeDp: Float = 32f\)/)
  assert.ok(android.includes('图标 \\"左\\" \\$name \\\\(value)\\u000a'))
  assert.match(android, /paint\.color = 0xFF123456\.toInt\(\)/)
  assert.match(android, /paint\.color = 0xFFABCDEF\.toInt\(\)/)
  assert.match(android, /Paint\.Cap\.SQUARE/)
  assert.match(android, /Paint\.Join\.MITER/)
  assert.match(nativeCode('swift', glyph), /accessibilityHidden\(true\)/)
  assert.doesNotMatch(nativeCode('kotlin', glyph, { ...options, duotone: false }), /ABCDEF/)
  const dots = nativeCode(
    'swift',
    { name: 'dots', paths: ['M4 12h.1M12 12h.1M20 12h.1'] },
    { ...options, corner: 'bevel' }
  )
  assert.match(dots, /lineWidth: 3.3, lineCap: \.round, lineJoin: \.bevel/)
})

test('Invalid path and style fragments cannot become executable statements', () => {
  for (const d of ['', 'L1 2', 'M1', 'M2 3Z1', 'M1 1A1 1 0 2 0 1 5', 'M1 1vNaN', 'M1 1;return']) {
    assert.throws(() => normalizePath(d), SyntaxError, d)
  }
  const glyph = { name: 'check', paths: ['M2 3L4 5'] }
  for (const options of [
    { size: Infinity },
    { stroke: 0 },
    { accent: ';run()' },
    { color: '#123;run()' },
    { corner: 'test()' }
  ]) {
    assert.throws(() => nativeCode('kotlin', glyph, options))
  }
  assert.throws(() => nativeCode('swift', { ...glyph, name: 'check{}' }))
  assert.throws(() => nativeCode('html', glyph))
})
