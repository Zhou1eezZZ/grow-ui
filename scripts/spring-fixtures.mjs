import assert from 'node:assert/strict'
import { spring } from '../motion/src/physics.js'

export const times = [
  0,
  0.125,
  4,
  1000 / 60,
  40,
  79.999,
  80,
  80.001,
  100,
  120,
  148,
  200,
  240,
  500,
  1000,
  10000
]
export const turn = 80
export const cases = [
  ['default', 0, 18, {}],
  ['critical', 1, 0, { stiffness: 9, damping: 6 }],
  ['overdamped', 1, 0, { stiffness: 9, damping: 10 }],
  ['near-critical-below', 5, -11, { velocity: 317, damping: 63.99999999 }],
  ['near-critical-above', 5, -11, { velocity: 317, damping: 64.00000001 }],
  ['high damping', 1, 0, { stiffness: 100, damping: 100000 }],
  ['moving start', -7, 14, { velocity: -66, stiffness: 280, damping: 25, mass: 1.7 }],
  ['undamped', 0, 1, { stiffness: 9, damping: 0 }]
]

export function checkSamples(rows) {
  assert.equal(rows.length, cases.length * times.length)
  let worst = 0
  for (const [name, from, to, options] of cases) {
    const curve = spring(from, to, options)
    const next = curve.retarget(turn, from)
    assert.deepEqual(next.at(0), curve.at(turn))
    for (const ms of times) {
      const a = curve.at(ms),
        b = next.at(ms)
      const actual = rows.shift().trim().split(/\s+/).map(Number)
      assert.equal(actual.length, 4)
      for (const [i, expected] of [a.value, a.velocity, b.value, b.velocity].entries()) {
        const delta = Math.abs(actual[i] - expected)
        worst = Math.max(worst, delta)
        assert.ok(
          delta <= 1e-9 * Math.max(1, Math.abs(expected)),
          `${name} at ${ms}ms [${i}] ${actual[i]} vs ${expected}`
        )
      }
    }
  }
  console.log(cases.length, 'springs,', times.length * cases.length * 2, 'samples, max absolute error', worst)
}
