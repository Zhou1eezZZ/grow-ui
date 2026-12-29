import { onDetach, policy } from './environment.js'
import { nonnegative } from './units.js'

const owners = new WeakMap()
let next = 0

// FLIP in the destination's own coordinate system. This also works with
// scaled parents and translated tiles. Keep the existing transform matrix.
function keyframes(node, start) {
  const end = node.getBoundingClientRect()
  if (!end.width || !end.height) return
  const sx = start.width / end.width,
    sy = start.height / end.height
  const dx = start.left - end.left,
    dy = start.top - end.top
  if (dx === 0 && dy === 0 && sx === 1 && sy === 1) return
  const view = node.ownerDocument.defaultView
  const style = view.getComputedStyle(node)
  const base = style.transform === 'none' ? '' : style.transform
  if (base && view.DOMMatrixReadOnly) {
    const m = new view.DOMMatrixReadOnly(base)
    if (!m.is2D || m.a <= 0 || m.d <= 0 || Math.abs(m.b) + Math.abs(m.c) > 1e-6) return
  }
  const [ox, oy] = style.transformOrigin.split(' ').map(parseFloat)
  const x = (dx * (node.offsetWidth || end.width)) / end.width + (sx - 1) * ox
  const y = (dy * (node.offsetHeight || end.height)) / end.height + (sy - 1) * oy
  return [
    { transform: base + ' translate(' + x + 'px,' + y + 'px) scale(' + sx + ',' + sy + ')' },
    { transform: base + ' translate(0,0) scale(1)' }
  ]
}

export function shared(from, change, { duration = 280, easing = 'cubic-bezier(.22,.8,.3,1)', signal } = {}) {
  nonnegative(duration, 'duration')
  if (typeof change !== 'function') throw new TypeError('A change callback is required')
  if (signal?.aborted) return Promise.resolve('cancelled')
  const start = from?.isConnected ? from.getBoundingClientRect() : null
  const doc = from?.ownerDocument
  const view = doc?.defaultView
  const environment = policy(view)
  const ticket = ++next
  return new Promise((resolve, reject) => {
    let to,
      animation,
      unwatch,
      unlisten,
      done = false,
      skip = environment.blocked()
    const job = { ticket, cancel }
    function claim(node) {
      if (!node) return true
      const prior = owners.get(node)
      if (prior?.ticket > ticket) return false
      if (prior !== job) prior?.cancel?.()
      owners.set(node, job)
      return true
    }
    function settle(result, error) {
      if (done) return
      done = true
      unwatch?.()
      unlisten?.()
      signal?.removeEventListener('abort', cancel)
      view?.removeEventListener('resize', finish)
      // A late async update may not displace a newer, already settled one.
      for (const node of [from, to]) if (owners.get(node) === job) owners.set(node, { ticket })
      animation?.cancel()
      if (result === 'error') reject(error)
      else resolve(result)
    }
    function finish() {
      settle('finished')
    }
    function cancel() {
      settle('cancelled')
    }
    async function startTransition() {
      claim(from)
      signal?.addEventListener('abort', cancel, { once: true })
      unlisten = environment.listen(() => {
        skip = true
        if (animation) finish()
      })
      const changeResult = change()
      const result = changeResult?.then ? await changeResult : changeResult
      if (done) return
      to = result === undefined ? from : result
      if (to != null && typeof to.getBoundingClientRect !== 'function')
        throw new TypeError('Expected a destination element')
      if (!claim(to)) return cancel()
      if (
        skip ||
        !duration ||
        !start?.width ||
        !start.height ||
        !to?.isConnected ||
        to.ownerDocument !== doc ||
        !to.animate ||
        !view
      )
        return finish()
      const frames = keyframes(to, start)
      if (!frames) return finish()
      animation = to.animate(frames, { duration, easing, fill: 'both' })
      animation.finished.then(finish, cancel)
      unwatch = onDetach(to, cancel)
      view.addEventListener('resize', finish)
    }
    startTransition().catch((error) => settle('error', error))
  })
}
