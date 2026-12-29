import assert from 'node:assert/strict'
import test from 'node:test'
import * as motion from 'grow-motion'
import { motionValue } from 'grow-motion/value'
import { shared } from 'grow-motion/shared'
import { feedback } from 'grow-motion/feedback'

function frameClock() {
  let now = 4500,
    id = 0
  const tasks = new Map()
  return {
    now: () => now,
    request(fn) {
      const handle = id++
      tasks.set(handle, fn)
      return handle
    },
    cancel: (handle) => tasks.delete(handle),
    advance(ms) {
      now += ms
    },
    tick(ms) {
      now += ms
      const run = [...tasks.values()]
      tasks.clear()
      for (const fn of run) fn()
    },
    get size() {
      return tasks.size
    },
    get next() {
      return tasks.values().next().value
    }
  }
}

test('all entry points import in Node, with a synchronous static fallback', async () => {
  assert.equal(globalThis.document, undefined)
  assert.equal(motion.shared, shared)
  assert.equal(motion.motionValue, motionValue)
  assert.equal(motion.feedback, feedback)
  const writes = []
  const x = motionValue(10, (v) => writes.push(v))
  assert.equal(await x.to(3), 'finished')
  assert.deepEqual(writes, [3])
  assert.equal(x.active, false)
  let changed = 0
  assert.equal(
    await shared(null, () => {
      changed++
    }),
    'finished'
  )
  assert.equal(changed, 1)
  const quiet = feedback()
  assert.equal(quiet.enabled, false)
  assert.equal(quiet.enable(new Event('click'), { sound: true, haptics: true }), false)
  assert.equal(quiet.play(new Event('click')), false)
  quiet.destroy()
})

test('retargeting uses the time of the new command, including between frames', async () => {
  const clock = frameClock(),
    writes = []
  const x = motionValue(0, (value, velocity) => writes.push({ value, velocity }), { clock })
  const original = motion.spring(0, 18)
  const a = x.to(18)
  assert.equal(clock.size, 1)
  assert.deepEqual(writes, [{ value: 0, velocity: 0 }])
  clock.tick(0)
  assert.equal(x.value, 0)
  clock.tick(80)
  assert.deepEqual(writes.at(-1), original.at(80))
  const stale = clock.next
  clock.advance(4.75)
  const b = x.to(0)
  assert.equal(await a, 'cancelled')
  assert.deepEqual(writes.at(-1), original.at(84.75))
  const oldLength = writes.length
  stale()
  assert.equal(writes.length, oldLength)
  assert.equal(clock.size, 1)
  clock.tick(3)
  assert.deepEqual(writes.at(-1), original.retarget(84.75, 0).at(3))
  clock.tick(1000)
  assert.equal(await b, 'finished')
  assert.equal(x.value, 0)
  assert.equal(x.velocity, 0)
  assert.equal(x.target, 0)
  assert.equal(clock.size, 0)
})

test('manual velocity carries into release. Regrabbing cancels only the previous run', async () => {
  const clock = frameClock()
  const x = motionValue(0, () => {}, { clock })
  x.set(75, 380)
  const p = x.to(80)
  clock.tick(15)
  assert.equal(x.value, motion.spring(75, 80, { velocity: 380 }).at(15).value)
  x.set(79, 400)
  assert.equal(await p, 'cancelled')
  assert.equal(clock.size, 0)
  const coast = x.glide(400, { min: 0, max: 100 })
  clock.tick(80)
  assert.ok(x.value > 100)
  const pos = x.value,
    speed = x.velocity
  const next = x.to(30)
  assert.equal(await coast, 'cancelled')
  assert.equal(x.value, pos)
  assert.equal(x.velocity, speed)
  x.stop()
  assert.equal(await next, 'cancelled')
  assert.equal(x.value, pos)
  assert.equal(x.velocity, 0)
  assert.equal(x.active, false)
  assert.equal(clock.size, 0)
})

test('stopping, finishing and destroying settle outstanding promises exactly once', async () => {
  const clock = frameClock()
  const ac = new AbortController()
  const x = motionValue(4, () => {}, { clock, signal: ac.signal })
  const first = x.to(8)
  clock.advance(43)
  x.stop()
  assert.equal(await first, 'cancelled')
  assert.equal(x.value, motion.spring(4, 8).at(43).value)
  const second = x.tween(20, { duration: 450 })
  clock.tick(52)
  x.finish()
  assert.equal(await second, 'finished')
  assert.equal(x.value, 20)
  assert.equal(x.velocity, 0)
  const last = x.to(80)
  ac.abort()
  assert.equal(await last, 'cancelled')
  x.destroy()
  x.set(99)
  assert.equal(await x.to(1), 'cancelled')
  assert.equal(x.value, 20)
  assert.equal(clock.size, 0)
  const expired = motionValue(4, () => assert.fail('aborted update'), { clock, signal: ac.signal })
  assert.equal(await expired.to(0), 'cancelled')
})

test('zero duration and identical endpoints do not schedule frames', async () => {
  const clock = frameClock()
  const x = motionValue(3, () => {}, { clock })
  assert.equal(await x.to(3), 'finished')
  assert.equal(await x.tween(3), 'finished')
  assert.equal(await x.tween(7, { duration: 0 }), 'finished')
  assert.equal(x.value, 7)
  const next = x.tween(20, { duration: 200 })
  clock.tick(199)
  assert.ok(x.active && x.value < 20)
  clock.tick(1)
  assert.equal(await next, 'finished')
  assert.equal(clock.size, 0)
})

test('time never rewinds, late frames are sampled directly, safety horizon bounds very slow motion', async () => {
  const clock = frameClock()
  const x = motionValue(0, () => {}, { clock, maxDuration: 2000 })
  const first = x.to(90, { damping: 0.1 })
  clock.tick(92)
  const before = x.value
  clock.tick(-50)
  assert.equal(x.value, before)
  clock.tick(1129)
  assert.equal(x.value, motion.spring(0, 90, { damping: 0.1 }).at(1171).value)
  clock.tick(1200)
  assert.equal(await first, 'finished')
  assert.equal(x.value, 90)
})

test('a reentrant update can replace an animation without leaking another frame', async () => {
  const clock = frameClock()
  let replacement
  const x = motionValue(
    0,
    (v) => {
      if (v > 0 && x.target === 90) replacement = x.to(25)
    },
    { clock }
  )
  const first = x.to(90)
  clock.tick(50)
  assert.equal(await first, 'cancelled')
  assert.equal(clock.size, 1)
  clock.tick(1300)
  assert.equal(await replacement, 'finished')
  assert.equal(x.value, 25)
  assert.equal(clock.size, 0)
})

test('invalid commands leave a running path intact and update errors release the scheduler', async () => {
  const clock = frameClock()
  const x = motionValue(
    0,
    (v) => {
      if (v > 0) throw new Error('paint failed')
    },
    { clock }
  )
  const first = x.to(10)
  assert.throws(() => x.to(NaN), RangeError)
  assert.throws(() => x.set(3, Infinity), RangeError)
  assert.equal(x.target, 10)
  assert.equal(clock.size, 1)
  clock.tick(8)
  await assert.rejects(first, /paint failed/)
  assert.equal(clock.size, 0)
  assert.equal(x.active, false)
})

test('a live preference change stops kinetic travel and settles committed targets', async () => {
  const clock = frameClock()
  const query = new EventTarget(),
    doc = new EventTarget()
  const view = { matchMedia: () => query, document: doc }
  const x = motionValue(10, () => {}, { view, clock })
  const a = x.glide(500, { min: 0, max: 500 })
  clock.tick(16)
  const point = x.value
  query.matches = true
  query.dispatchEvent(new Event('change'))
  assert.equal(await a, 'finished')
  assert.equal(x.value, point)
  assert.equal(clock.size, 0)
  x.set(524)
  await x.glide(30, { min: 0, max: 500 })
  assert.equal(x.value, 500)
  await x.to(90)
  assert.equal(x.value, 90)
  query.matches = false
  query.dispatchEvent(new Event('change'))
  assert.equal(clock.size, 0)
  const b = x.to(360)
  clock.tick(10)
  doc.hidden = true
  doc.dispatchEvent(new Event('visibilitychange'))
  assert.equal(await b, 'finished')
  assert.equal(x.value, 360)
  assert.equal(clock.size, 0)
})
