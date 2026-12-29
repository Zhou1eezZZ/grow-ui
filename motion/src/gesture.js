import { finite, nonnegative, positive } from './units.js'
import { onDetach } from './environment.js'

// Fit a line over recent samples. Discard the old direction on reversal,
// combine duplicate timestamps and never infer a fling after a long hold.
export function tracker(windowMs = 80) {
  positive(windowMs, 'windowMs')
  const points = []
  let velocity = 0
  return {
    get value() {
      return points.at(-1)?.x
    },
    get velocity() {
      return velocity
    },
    reset() {
      points.length = 0
      velocity = 0
    },
    push(x, ms) {
      finite(x, 'value')
      finite(ms, 'timestamp')
      const last = points.at(-1)
      if (last && ms < last.t) return velocity
      if (last && ms - last.t >= windowMs) points.length = 0
      else if (last && (x - last.x) * velocity < 0) points.splice(0, points.length - 1)
      if (last?.t === ms) last.x = x
      else points.push({ x, t: ms })
      while (points.length > 24 || ms - points[0].t > windowMs) points.shift()
      let a = 0,
        b = 0,
        c = 0,
        d = 0
      for (const p of points) {
        const dt = p.t - ms,
          dx = p.x - x
        a += dt
        b += dx
        c += dt * dt
        d += dt * dx
      }
      const den = points.length * c - a * a
      velocity = den > 0 ? (1000 * (points.length * d - a * b)) / den : 0
      return velocity
    }
  }
}

export function drag(
  element,
  { axis = 'both', threshold = 5, onStart, onMove, onEnd, onCancel, signal, suppressClick = true } = {}
) {
  if (!['x', 'y', 'both'].includes(axis)) throw new TypeError('Invalid drag axis')
  nonnegative(threshold, 'threshold')
  let active,
    clearClick,
    disposed = !!signal?.aborted

  function guardClick(view, pointerId) {
    const clear = () => {
      element.removeEventListener('click', click, true)
      view.clearTimeout(timer)
      clearClick = undefined
    }
    function click(event) {
      // Keyboard and assistive activation must remain available.
      if (!event.detail || (event.pointerId > 0 && event.pointerId !== pointerId)) return
      clear()
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    const timer = view.setTimeout(clear, 360)
    clearClick = clear
    element.addEventListener('click', click, true)
  }

  function down(event) {
    if (disposed || active || event.isPrimary === false || event.button !== 0 || event.defaultPrevented)
      return
    clearClick?.()
    const doc = element.ownerDocument
    const view = doc.defaultView
    if (!view || !element.isConnected) return
    const controller = new view.AbortController()
    const options = { capture: true, passive: true, signal: controller.signal }
    const id = event.pointerId
    const x0 = event.clientX,
      y0 = event.clientY
    const tx = tracker(),
      ty = tracker()
    let locked,
      last,
      unwatch,
      moved = false
    active = cancel

    function feed(e) {
      tx.push(e.clientX, e.timeStamp)
      ty.push(e.clientY, e.timeStamp)
    }
    function point(e) {
      const x = tx.value,
        y = ty.value,
        dx = x - x0,
        dy = y - y0
      const vx = tx.velocity,
        vy = ty.velocity
      return {
        x,
        y,
        dx,
        dy,
        vx,
        vy,
        axis: locked,
        delta: locked === 'x' ? dx : dy,
        velocity: locked === 'x' ? vx : vy,
        event: e
      }
    }
    function clear() {
      active = undefined
      controller.abort()
      unwatch?.()
      try {
        if (element.hasPointerCapture?.(id)) element.releasePointerCapture(id)
      } catch {}
    }
    function cancel(reason) {
      if (active !== cancel) return
      clear()
      if (suppressClick && moved && (reason === 'escape' || reason === 'lostcapture')) guardClick(view, id)
      if (locked) onCancel?.({ ...last, velocity: 0, vx: 0, vy: 0, reason })
    }
    function move(e) {
      if (e.pointerId !== id || active !== cancel) return
      for (const p of e.getCoalescedEvents?.() ?? []) feed(p)
      feed(e)
      try {
        if (!locked) {
          const dx = Math.abs(tx.value - x0),
            dy = Math.abs(ty.value - y0)
          if (Math.max(dx, dy) < threshold) return
          const dominant = dx >= dy ? 'x' : 'y'
          if (axis !== 'both' && dominant !== axis && (dx || dy)) return clear()
          locked = axis === 'both' ? dominant : axis
          last = point(e)
          if (onStart?.(last) === false) return clear()
          if (active !== cancel) return
          // Touch scrolling in the other direction stays native. Capture
          // only once this drag wins. Document listeners cover failed capture.
          try {
            element.setPointerCapture(id)
          } catch {}
        }
        last = point(e)
        moved ||= !!(last.dx || last.dy)
        onMove?.(last)
      } catch (error) {
        if (active === cancel) clear()
        throw error
      }
    }
    function up(e) {
      if (e.pointerId !== id || active !== cancel) return
      feed(e)
      clear()
      if (!locked) return
      if (suppressClick && moved) guardClick(view, id)
      onEnd?.(point(e))
    }

    doc.addEventListener('pointermove', move, options)
    doc.addEventListener('pointerup', up, options)
    doc.addEventListener(
      'pointercancel',
      (e) => {
        if (e.pointerId === id) cancel('pointercancel')
      },
      options
    )
    element.addEventListener(
      'lostpointercapture',
      (e) => {
        if (e.pointerId === id && e.target === element && !element.hasPointerCapture?.(id))
          cancel('lostcapture')
      },
      options
    )
    doc.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') cancel('escape')
      },
      options
    )
    doc.addEventListener(
      'visibilitychange',
      () => {
        if (doc.hidden) cancel('hidden')
      },
      options
    )
    view.addEventListener('blur', () => cancel('blur'), { signal: controller.signal })
    unwatch = onDetach(element, () => cancel('detached'))
    feed(event)
    if (!threshold) move(event)
  }

  function dispose() {
    if (disposed) return
    disposed = true
    element.removeEventListener('pointerdown', down)
    signal?.removeEventListener('abort', dispose)
    clearClick?.()
    active?.('disposed')
  }
  if (!disposed) {
    element.addEventListener('pointerdown', down, { passive: true })
    signal?.addEventListener('abort', dispose, { once: true })
  }
  return dispose
}
