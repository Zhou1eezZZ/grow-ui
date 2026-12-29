import { spring, inertia, tween, motionValue, shared, tracker, feedback } from 'grow-motion'
import type { MotionResult, MotionState, MotionClock } from 'grow-motion'
import { rubber, snap, magnet } from 'grow-motion/physics'

const initial: MotionState = spring(0, 1, { damping: 64 }).retarget(14, 0).at(8)
const v = tracker().push(initial.value, 20)
const c: MotionClock = { now: () => 0, request: (fn) => 1, cancel: (id) => {} }
const x = motionValue(0, (value) => void value, { clock: c, view: null })
x.set(magnet(rubber(initial.value, 0, 50), 10), v)
const completed: Promise<MotionResult> = x.to(snap(x.value, [0, 50]))
const next = inertia(4, v, { edge: 'clamp' }).retarget(20, tween(2, 10).target)
const ssr: Promise<MotionResult> = shared(null, () => {})
feedback().destroy()
// @ts-expect-error Non-numeric targets must not type-check
spring(0, '1')
// @ts-expect-error This is a continuous retarget. The model retains the current velocity.
next.retarget(10, 2, { velocity: 12 })
