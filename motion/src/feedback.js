import { policy } from './environment.js'

const patterns = {
  tap: [480, 370, 0.032, 6],
  snap: [650, 790, 0.046, 9],
  success: [540, 820, 0.078, 14]
}
const vibrating = new WeakMap()
const noop = () => {}

function trusted(view, event) {
  if (
    !view?.Event ||
    !(event instanceof view.Event) ||
    !event.isTrusted ||
    !event.currentTarget ||
    view.navigator?.userActivation?.isActive === false
  )
    return false
  return (
    event.type === 'click' ||
    (event.type === 'pointerup' && event.button === 0 && event.isPrimary) ||
    (event.type === 'keydown' && !event.repeat && (event.key === 'Enter' || event.key === ' '))
  )
}

function tone(ctx, [from, to, duration]) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const t = ctx.currentTime
  osc.frequency.setValueAtTime(from, t)
  osc.frequency.exponentialRampToValueAtTime(to, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.023, t + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  function disconnect() {
    osc.onended = null
    osc.disconnect()
    gain.disconnect()
  }
  osc.onended = disconnect
  osc.start(t)
  osc.stop(t + duration)
  return () => {
    if (!osc.onended) return
    disconnect()
    try {
      osc.stop()
    } catch {}
  }
}

export function feedback({ view = globalThis, signal } = {}) {
  const environment = policy(view)
  const audio = view?.AudioContext ?? view?.webkitAudioContext
  const nav = view?.navigator
  const owner = {}
  let sound = false,
    haptics = false,
    disposed = !!signal?.aborted
  let context,
    stopTone,
    unlisten,
    epoch = 0,
    until = 0

  function quiet() {
    ++epoch
    stopTone?.()
    stopTone = undefined
    if (vibrating.get(nav) === owner) {
      vibrating.delete(nav)
      if (Date.now() < until)
        try {
          nav.vibrate(0)
        } catch {}
    }
  }
  function silence() {
    quiet()
    if (context) {
      try {
        context.close()?.catch(noop)
      } catch {}
      context = undefined
    }
  }
  function disable() {
    sound = haptics = false
    unlisten?.()
    unlisten = undefined
    silence()
  }
  function destroy() {
    if (disposed) return
    disposed = true
    signal?.removeEventListener('abort', destroy)
    disable()
  }
  if (!disposed) signal?.addEventListener('abort', destroy, { once: true })

  return {
    get enabled() {
      return sound || haptics
    },
    enable(event, options = {}) {
      if (disposed || !trusted(view, event)) return false
      disable()
      sound = options.sound === true && !!audio
      haptics = options.haptics === true && typeof nav?.vibrate === 'function'
      if (sound || haptics) unlisten = environment.listen(silence)
      return sound || haptics
    },
    play(event, cue = 'tap') {
      const pattern = Object.hasOwn(patterns, cue) ? patterns[cue] : null
      if (!pattern || (!sound && !haptics) || environment.blocked() || !trusted(view, event)) return false
      quiet()
      let accepted = false
      if (haptics) {
        try {
          if (nav.vibrate(pattern[3])) {
            vibrating.set(nav, owner)
            until = Date.now() + pattern[3]
            accepted = true
          }
        } catch {}
      }
      if (sound) {
        try {
          const ctx = (context ??= new audio())
          const ticket = epoch,
            started = Date.now()
          function emit() {
            // Do not replay a stale cue when audio permission arrives late.
            if (
              ticket !== epoch ||
              ctx.state !== 'running' ||
              environment.blocked() ||
              Date.now() - started > 150
            )
              return
            stopTone = tone(ctx, pattern)
          }
          if (ctx.state === 'running') emit()
          else ctx.resume().then(emit).catch(noop)
          accepted = true
        } catch {}
      }
      return accepted
    },
    disable,
    destroy
  }
}
