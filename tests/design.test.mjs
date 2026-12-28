import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { solve, describe } from '../site/spring.js'
import { sampleSpring, tokenSheet } from '../src/palette.js'
import data from '../tokens.json' with { type: 'json' }

function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

test('foreground pairs retain readable contrast in both palettes', () => {
  for (const [mode, colors] of Object.entries(data.color)) {
    const contrast = (a, b, min) => {
      const l = luminance(colors[a]),
        r = luminance(colors[b])
      const ratio = (Math.max(l, r) + 0.05) / (Math.min(l, r) + 0.05)
      assert.ok(ratio >= min, mode + ' ' + a + '/' + b + ' = ' + ratio.toFixed(2) + ' expected ' + min)
    }
    for (const surface of ['surface', 'canvas', 'soft']) {
      contrast('fg', surface, 4.5)
      contrast('muted', surface, 4.5)
      contrast('focus', surface, 3)
      contrast('border', surface, 3)
      contrast('danger', surface, 4.5)
    }
    contrast('accent', 'on-accent', 4.5)
  }
})

test('the animated slider, UI tokens and spring lab share one curve', async () => {
  const { motion } = data
  const curve = sampleSpring(motion.spring, motion.durationMs.spring)
  const { points, peak, duration } = describe(motion.spring)
  assert.deepEqual(points, curve)
  assert.ok(Math.abs(peak - 0.0284) < 0.0001)
  assert.equal(duration, 240)
  assert.equal(await readFile('dist/tokens.css', 'utf8').catch(() => tokenSheet()), tokenSheet())
  for (let i = 0; i < 241; i++) {
    const current = solve(motion.spring, i / 1000)
    const reversed = solve(motion.spring, 0, current.x, current.v, 0)
    assert.ok(Math.abs(reversed.x - current.x) < 1e-9 && Math.abs(reversed.v - current.v) < 1e-9)
  }
})

test('motion playground stays bounded at critical damping and slider limits', () => {
  for (const mass of [0.5, 1, 2])
    for (const stiffness of [100, 400, 1024, 1400]) {
      for (const damping of [8, 40, 90, 2 * Math.sqrt(mass * stiffness)]) {
        const config = { mass, stiffness, damping }
        const { points, duration, peak } = describe(config)
        assert.equal(points[0], 0)
        assert.equal(points.at(-1), 1)
        assert.ok(points.every(Number.isFinite))
        assert.ok(peak >= 0 && peak < 1)
        assert.ok(Math.abs(solve(config, duration / 1000).x - 1) < 0.01)
      }
    }
})
