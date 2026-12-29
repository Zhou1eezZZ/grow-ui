import { spring, inertia, tween } from './physics.js'
import { clamp, finite, positive } from './units.js'
import { policy } from './environment.js'

function frameClock(view) {
  if (!view?.requestAnimationFrame) return null
  return {
    now: () => view.performance.now(),
    request: (fn) => view.requestAnimationFrame(fn),
    cancel: (id) => view.cancelAnimationFrame(id)
  }
}

export function motionValue(initial, update, options = {}) {
  if (typeof update !== 'function') throw new TypeError('An update callback is required')
  const {
    view = globalThis,
    clock = frameClock(view),
    signal,
    precision = 0.001,
    restSpeed = 0.02,
    maxDuration = 10000
  } = options
  positive(precision, 'precision')
  positive(restSpeed, 'restSpeed')
  positive(maxDuration, 'maxDuration')
  const environment = policy(view)
  let value = finite(initial, 'initial'),
    velocity = 0,
    run,
    disposed = !!signal?.aborted
  const now = () => (clock ? finite(clock.now(), 'clock time') : 0)
  function sample(time) {
    if (!run) return { value, velocity }
    // Use one time origin on every frame and at interruption, never a
    // synthetic 16 ms first step or a capped integration delta.
    run.elapsed = Math.max(run.elapsed, time - run.start)
    return run.path.at(run.elapsed)
  }
  function write(x, v) {
    value = x
    velocity = v
    update(x, v)
  }
  function release(job) {
    if (run !== job) return
    run = undefined
    if (job.frame !== undefined) clock.cancel(job.frame)
    job.unlisten?.()
  }
  function cancel() {
    if (!run) return
    const job = run
    release(job)
    job.resolve('cancelled')
  }
  function settle(job, to) {
    if (run !== job) return
    release(job)
    try {
      write(to, 0)
      job.resolve('finished')
    } catch (error) {
      job.reject(error)
    }
  }
  function frame(job, time) {
    if (run !== job) return
    job.frame = undefined
    try {
      const point = sample(time ?? now())
      const done =
        job.duration !== undefined
          ? job.elapsed >= job.duration || (point.value === job.path.target && point.velocity === 0)
          : job.elapsed >= maxDuration ||
            (Math.abs(point.value - job.path.target) <= precision && Math.abs(point.velocity) <= restSpeed)
      if (done) return settle(job, job.path.target)
      write(point.value, point.velocity)
      // update() is allowed to start, stop or destroy this very controller.
      if (run === job) job.frame = clock.request(() => frame(job))
    } catch (error) {
      if (run === job) velocity = 0
      release(job)
      job.reject(error)
    }
  }
  function play(make, duration, coast) {
    if (disposed) return Promise.resolve('cancelled')
    const start = now()
    const point = sample(start)
    const path = make(point)
    cancel()
    return new Promise((resolve, reject) => {
      const job = { path, start, elapsed: 0, resolve, reject, duration }
      run = job
      // Inertia has no committed destination. Stop where the user left it
      // when motion is disabled, except for restoring a valid range.
      const reduce = () =>
        settle(job, coast ? clamp(value, coast.min ?? -Infinity, coast.max ?? Infinity) : path.target)
      if (environment.blocked()) return reduce()
      if (!clock) return settle(job, path.target)
      job.unlisten = environment.listen(reduce)
      frame(job, start)
    })
  }
  function destroy() {
    if (disposed) return
    disposed = true
    signal?.removeEventListener('abort', destroy)
    cancel()
    velocity = 0
  }
  if (!disposed) signal?.addEventListener('abort', destroy, { once: true })
  return {
    get value() {
      return value
    },
    get velocity() {
      return velocity
    },
    get target() {
      return run?.path.target ?? value
    },
    get active() {
      return !!run
    },
    to(goal, tuning = {}) {
      return play((p) => spring(p.value, goal, { ...tuning, velocity: tuning.velocity ?? p.velocity }))
    },
    tween(goal, settings = {}) {
      return play(
        (p) => tween(p.value, goal, { ...settings, velocity: settings.velocity ?? p.velocity }),
        settings.duration ?? 210
      )
    },
    glide(speed, settings = {}) {
      return play((p) => inertia(p.value, speed, settings), undefined, { ...settings })
    },
    set(x, v = 0) {
      if (disposed) return
      finite(x, 'value')
      finite(v, 'velocity')
      cancel()
      write(x, v)
    },
    stop() {
      if (!run) {
        velocity = 0
        return
      }
      const point = sample(now())
      cancel()
      write(point.value, 0)
    },
    finish() {
      if (run) settle(run, run.path.target)
      else velocity = 0
    },
    destroy
  }
}
