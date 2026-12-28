import { ensureTokens, reduced, emit } from './core.js'

const schemes = ['light', 'dark', 'system']
let generation = 0
let running

export function getTheme() {
  const choice = document.documentElement.dataset.growTheme
  return schemes.includes(choice) ? choice : 'system'
}

export function resolvedTheme(mode = getTheme()) {
  return mode === 'system' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : mode
}

// Storage policy stays with the host application. A local theme boundary only needs
// a data-grow-theme attribute. Page transitions are opt-in through setTheme.
export async function setTheme(mode, { origin, animate = true } = {}) {
  if (!schemes.includes(mode)) throw new TypeError('Expected light, dark or system')
  ensureTokens()
  const root = document.documentElement
  const previous = getTheme()
  const id = ++generation
  running?.skipTransition()
  running = undefined
  if (mode === previous) return
  const commit = () => {
    if (id !== generation) return
    root.dataset.growTheme = mode
    emit(root, 'grow-theme-change', { mode, resolved: resolvedTheme(mode) })
  }
  if (
    !animate ||
    reduced() ||
    document.hidden ||
    !document.startViewTransition ||
    resolvedTheme(mode) === resolvedTheme(previous)
  )
    return commit()

  const x = origin?.x ?? innerWidth / 2
  const y = origin?.y ?? innerHeight / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const sheet = document.createElement('style')
  sheet.textContent = `
    ::view-transition-old(root), ::view-transition-new(root) { animation:none; mix-blend-mode:normal }
    ::view-transition-new(root){ z-index:1 }
  `
  document.head.append(sheet)
  let transition, reveal
  const preference = matchMedia('(prefers-reduced-motion:reduce)')
  const stop = () => {
    if (preference.matches) {
      reveal?.cancel()
      transition?.skipTransition()
    }
  }
  preference.addEventListener('change', stop)
  try {
    transition = running = document.startViewTransition(commit)
    await transition.ready
    if (generation === id && !reduced()) {
      const end = `at ${x}px ${y}px)`
      reveal = root.animate(
        { clipPath: ['circle(0px ' + end, 'circle(' + radius + 'px ' + end] },
        {
          pseudoElement: '::view-transition-new(root)',
          duration: parseFloat(getComputedStyle(root).getPropertyValue('--grow-time-theme')) || 480,
          easing: 'cubic-bezier(.25,.75,.2,1)',
          fill: 'both'
        }
      )
    }
    await transition.finished
  } catch {
    // A navigation, another view transition or a hidden tab can cancel a snapshot.
    if (id === generation && getTheme() !== mode) commit()
    transition?.skipTransition()
  } finally {
    reveal?.cancel()
    preference.removeEventListener('change', stop)
    sheet.remove()
    if (id === generation) running = undefined
  }
}
