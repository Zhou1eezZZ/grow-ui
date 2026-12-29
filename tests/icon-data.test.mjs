import assert from 'node:assert/strict'
import { test } from 'node:test'
import { collect, sections } from '../icons/catalog.js'
import { registerIcons } from '../icons/element.js'
import { iconStyle, toSVG } from '../icons/svg.js'
import { motionFor, motionLabels } from '../icons/meaning.js'
import core from '../icons/core.js'
import more from '../icons/more.js'

test('Icon names stay unique and every symbol has a specific motion', async () => {
  const list = await collect()
  assert.ok(list.length >= 504)
  assert.deepEqual(new Set(list.map((i) => i.category)), new Set(Object.keys(sections)))
  assert.equal(new Set(list.map((i) => i.name)).size, list.length)
  assert.equal(Object.keys(core).length, 36)
  assert.equal(Object.keys(more).length, 48)
  const registered = new Set()
  for (const { name, label, paths } of list) {
    const motion = motionFor(name)
    assert.ok(label && motionLabels[motion] && motion !== 'press', name)
    registered.add(motion)
    assert.equal(registerIcons({ name, paths, motion }), undefined)
  }
  assert.ok(registered.size >= 102)
})

test('SVG export, appearance and size settings work without a DOM', () => {
  const cart = { name: 'cart', paths: more.cart }
  const options = { size: 32, stroke: 2, corner: 'bevel', accent: '#fd8310' }
  assert.deepEqual(iconStyle(options), {
    '--grow-icon-stroke': '2',
    '--grow-icon-cap': 'butt',
    '--grow-icon-join': 'bevel',
    '--grow-icon-accent': '#fd8310',
    '--grow-icon-size': '32px'
  })
  const svg = toSVG(cart, { ...options, duotone: true, label: '账户 & "我的" <收藏>' })
  assert.ok(svg.includes('aria-label="账户 &amp; &quot;我的&quot; &lt;收藏&gt;"'))
  assert.ok(svg.includes('stroke="#fd8310"'))
  assert.ok(!toSVG(cart).includes('#fd8310'))
  assert.ok(toSVG(cart).includes('aria-hidden="true"'))
  assert.ok(toSVG({ name: 'heart', paths: core.heart }, { filled: true }).includes('fill="currentColor"'))
  assert.ok(toSVG(cart, { stroke: 4 }).includes('viewBox="-1 -1 26 26"'))
  for (const options of [
    { stroke: NaN },
    { size: 0 },
    { size: Infinity },
    { color: 'url(file)' },
    { accent: 'red" foo="x' },
    { corner: 'wide' }
  ])
    assert.throws(() => toSVG(cart, options))
  assert.ok(!toSVG({ paths: ['M1 2"/><image href="data:'] }).includes('<image'))
})
