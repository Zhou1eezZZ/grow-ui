import assert from 'node:assert/strict'
import test from 'node:test'
import { spring, inertia, tween, magnet, rubber, snap } from 'grow-motion/physics'
import { tracker } from 'grow-motion/gesture'

const close = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' vs ' + expected)

test('18 px switch matches the reference from the motion guide', () => {
  const curve = spring(0, 18)
  for (const [ms, x] of [
    [0, 0],
    [40, 7.58],
    [80, 15.35],
    [120, 18.18],
    [148, 18.51],
    [200, 18.22],
    [240, 18.04]
  ]) {
    close(curve.at(ms).value, x, 0.005)
  }
  close(curve.at(80).velocity, 126.7132789275)
  const peak = (Math.PI / Math.sqrt(448)) * 1000
  close(curve.at(peak).velocity, 0)
  assert.equal(curve.target, 18)
  assert.deepEqual(curve.at(0), { value: 0, velocity: 0 })
})

test('analytic springs cover critical damping, distinct real roots and very stiff decay', () => {
  const noFriction = spring(1, 0, { stiffness: 9, damping: 0 })
  close(noFriction.at((Math.PI / 3) * 1000).value, -1)
  const critical = spring(1, 0, { stiffness: 9, damping: 6 })
  const over = spring(1, 0, { stiffness: 9, damping: 10 })
  for (const t of [0, 0.0005, 0.01, 0.2, 0.9, 10]) {
    close(critical.at(1000 * t).value, (1 + 3 * t) * Math.exp(-3 * t))
    close(critical.at(1000 * t).velocity, -9 * t * Math.exp(-3 * t))
    close(over.at(1000 * t).value, (9 * Math.exp(-t) - Math.exp(-9 * t)) / 8)
    close(over.at(1000 * t).velocity, (9 / 8) * (Math.exp(-9 * t) - Math.exp(-t)))
    for (const damping of [6 - 1e-10, 6 + 1e-10]) {
      const nearby = spring(1, 0, { stiffness: 9, damping }).at(1000 * t)
      close(nearby.value, critical.at(1000 * t).value)
      close(nearby.velocity, critical.at(1000 * t).velocity)
    }
  }
  const slow = spring(1, 0, { stiffness: 100, damping: 100000 })
  close(slow.at(20000).value, Math.exp(-0.02), 2e-8)
  assert.ok(slow.at(20000).velocity < 0)
  assert.deepEqual(slow.at(1e10), { value: 0, velocity: 0 })
})

test('retargeting preserves displacement and velocity without accumulating frame drift', () => {
  for (const damping of [9, 48, 64, 90, 350]) {
    const curve = spring(5, -11, { velocity: 317, damping })
    const at = curve.at(76.28)
    const reversed = curve.retarget(76.28, 240)
    assert.deepEqual(reversed.at(0), at)
    assert.equal(curve.target, -11)
    assert.equal(reversed.target, 240)
    const h = 0.0001
    close(((reversed.at(h).value - at.value) * 1000) / h, at.velocity, 0.022)
    for (const fps of [24, 30, 60, 90, 120, 144]) {
      let next = curve
      for (let f = 0; f < fps; f++) next = next.retarget(1000 / fps, -11)
      close(next.at(0).value, curve.at(1000).value, 1e-8)
      close(next.at(0).velocity, curve.at(1000).velocity, 1e-8)
    }
  }
})

test('damping only removes energy, independent of sample cadence and mass', () => {
  for (const mass of [0.1, 1, 3, 30])
    for (const damping of [1, 5, 12, 80, 120]) {
      const s = spring(-2, 3, { mass, velocity: -50, damping, stiffness: 36 })
      let energy = Infinity
      for (let ms = 0; ms <= 9000; ms += 17) {
        const { value, velocity } = s.at(ms)
        const current = (mass * velocity ** 2) / 2 + 18 * (value - 3) ** 2
        assert.ok(current <= energy + 1e-8)
        energy = current
      }
    }
})

test('coasting and bounce meet at the time of impact, even between frames', () => {
  const t = (-Math.log(0.2) / 6) * 1000
  for (const sign of [-1, 1]) {
    const coast = inertia(0, 600 * sign, { friction: 6 })
    const smooth = inertia(0, 600 * sign, { friction: 6, min: -80, max: 80 })
    const hard = inertia(0, 600 * sign, { friction: 6, min: -80, max: 80, edge: 'clamp' })
    assert.equal(coast.target, 100 * sign)
    assert.equal(smooth.target, 80 * sign)
    assert.deepEqual(smooth.at(40), coast.at(40))
    close(smooth.at(t).value, 80 * sign)
    close(smooth.at(t).velocity, 120 * sign)
    close(smooth.at(t + 1e-5).velocity, smooth.at(t - 1e-5).velocity, 1e-4)
    assert.deepEqual(hard.at(t + 1), { value: 80 * sign, velocity: 0 })
    assert.ok(smooth.at(t + 50).value * sign > 80)
    assert.ok(smooth.at(t + 50).velocity * sign < 0)
    assert.deepEqual(smooth.retarget(t + 50, 0).at(0), smooth.at(t + 50))
    close(smooth.at(2000).value, 80 * sign)
  }
})

test('hard and elastic edges cover a held overscroll, stationary release and extreme throws', () => {
  const fixed = inertia(9, 0, { min: 0, max: 4, edge: 'clamp' })
  assert.deepEqual(fixed.at(0), { value: 4, velocity: 0 })
  for (const velocity of [-1e5, -4, 0, 10, 1e5]) {
    const s = inertia(120, velocity, { min: 0, max: 100, limit: 8 })
    assert.deepEqual(s.at(0), { value: 120, velocity })
    for (let t = 0; t < 1000; t += 0.5) assert.ok(s.at(t).value >= 100 && s.at(t).value <= 128)
    assert.equal(s.target, 100)
  }
  const fast = inertia(100, 10000, { min: 0, max: 100, limit: 12 })
  close(fast.at((1000 * Math.E * 12) / 10000).value, 112)
  assert.deepEqual(inertia(-1, -20, { min: 3, max: 3, edge: 'clamp' }).at(40), { value: 3, velocity: 0 })
})

test('duration-based values are monotone, preserve compatible speed and cannot overshoot', () => {
  for (const target of [2, -2])
    for (const velocity of [-100, -5, 0, 5, 100]) {
      const s = tween(0, target, { velocity, duration: 200 })
      let last = 0
      for (let t = 0; t <= 200; t++) {
        const p = s.at(t).value * Math.sign(target)
        assert.ok(p >= last - 1e-12 && p <= 2 + 1e-12)
        last = p
      }
      assert.deepEqual(s.at(200), { value: target, velocity: 0 })
    }
  close(tween(0, 2, { velocity: 4 }).at(0).velocity, 4)
  assert.equal(tween(0, 2, { duration: 0 }).at(0).value, 2)
})

test('rubber is continuous at the edge, magnetic attraction fades smoothly, snapping is deterministic', () => {
  for (const value of [0, 1, 99, 100]) assert.equal(rubber(value, 0, 100), value)
  close((rubber(100.0001, 0, 100) - 100) / 0.0001, 1, 0.00001)
  assert.equal(rubber(-64, 0, 100, 64), -32)
  assert.ok(rubber(1e6, 0, 100, 64) < 164)
  for (const value of [9, 10, 11]) assert.ok(Math.abs(magnet(value, 10) - 10) <= Math.abs(value - 10))
  assert.equal(magnet(30, 10, 20), 30)
  close((30 - magnet(29.9999, 10, 20)) / 0.0001, 1, 2e-5)
  assert.equal(snap(5, [10, 0]), 0)
  assert.equal(snap(5, [0, 10], { velocity: 1, projection: 0 }), 10)
  assert.equal(snap(7, [0, 25, 80], { velocity: 500 }), 80)
  assert.equal(snap(7, [0, 25, 80], { velocity: 500, radius: 10 }), 7)
  assert.equal(snap(7, []), 7)
})

test('tracking rejects stale samples and stops momentum on reversal or a hold', () => {
  const x = tracker()
  assert.equal(x.value, undefined)
  const start = 1767000000000
  for (const t of [0, 5, 18, 22, 40]) x.push(2 * t, t + start)
  assert.equal(x.velocity, 2000)
  assert.equal(x.push(80, start + 40), 2000)
  assert.equal(x.push(-500, start + 10), 2000)
  assert.equal(x.value, 80)
  assert.equal(x.push(78, start + 44), -500)
  assert.equal(x.push(78, start + 144), 0)
  x.reset()
  assert.equal(x.velocity, 0)
  assert.equal(x.value, undefined)
})

test('invalid parameters fail before sampling', () => {
  for (const make of [
    () => spring(0, 1, { mass: 0 }),
    () => spring(0, 1, { stiffness: Infinity }),
    () => spring(0, 1, { damping: -2 }),
    () => spring(0, 1).at(-1),
    () => inertia(0, 1, { friction: 0 }),
    () => inertia(0, 1, { min: 2, max: 0 }),
    () => rubber(1, 3, 2),
    () => magnet(0, 1, 0),
    () => magnet(0, 1, 3, 1.1),
    () => snap(0, [NaN]),
    () => tracker(0),
    () => tracker().push(0, NaN),
    () => tween(1, 3, { duration: -1 })
  ])
    assert.throws(make, RangeError)
  assert.throws(() => inertia(0, 1, { edge: 'free' }), TypeError)
})
