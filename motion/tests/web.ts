import { motionValue } from 'grow-motion/value'
import { drag } from 'grow-motion/gesture'
import type { DragPoint } from 'grow-motion/gesture'
import { feedback } from 'grow-motion/feedback'
import { shared } from 'grow-motion/shared'
const button = document.createElement('button')
const { signal } = new AbortController()
const x = motionValue(
  0,
  (v, speed) => {
    button.style.translate = v + 'px'
  },
  { view: window, signal }
)
const stop: () => void = drag(button, {
  signal,
  axis: 'x',
  onMove(p: DragPoint) {
    x.set(p.dx, p.vx)
  },
  onEnd(p) {
    x.glide(p.velocity, { min: 0, max: 180 })
  },
  onCancel(p) {
    if (p.reason === 'escape') x.to(0)
  }
})
const f = feedback({ signal, view: window })
button.onclick = (e) => {
  f.enable(e, { haptics: true })
  f.play(e, 'snap')
}
shared(button, async () => document.querySelector('.target'), { signal })
shared(button, () => {
  button.hidden = true
})
// @ts-expect-error A passive callback cannot authorize a sound
f.play('tap')
// @ts-expect-error Expected x, y or both
drag(button, { axis: 'left' })
stop()
