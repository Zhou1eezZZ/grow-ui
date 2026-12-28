import tokens from '../tokens.json' with { type: 'json' }

// Turn one physical description into a sampled easing shared by all controls.
export function sampleSpring({ mass, stiffness, damping, sampleMs }, duration) {
  const alpha = damping / (2 * mass)
  const w = Math.sqrt(stiffness / mass - alpha ** 2)
  const steps = Math.round(duration / sampleMs)
  return Array.from({ length: steps + 1 }, (_, i) => {
    if (i === steps) return 1
    const t = (i * duration) / (steps * 1000)
    return +(1 - Math.exp(-alpha * t) * (Math.cos(w * t) + (alpha / w) * Math.sin(w * t))).toFixed(4)
  })
}

const declarations = (pairs, prefix = '', unit = '') =>
  Object.entries(pairs)
    .map(([prop, value]) => `--grow-${prefix}${prop}:${value}${unit};`)
    .join('')

export function tokenSheet() {
  const { color, radius, motion, space, type } = tokens
  const curves = Object.fromEntries(
    Object.entries(motion.curve).map(([k, v]) => [k, 'cubic-bezier(' + v + ')'])
  )
  const spring = sampleSpring(motion.spring, motion.durationMs.spring)
  const light = declarations(color.light)
  const dark = declarations(color.dark)
  // :where keeps app overrides possible without !important or a specificity race.
  return (
    `:where(:root){${declarations(curves)}${declarations(radius, 'radius-', 'px')}${declarations(space, 'space-', 'px')}${declarations(type, 'type-', 'px')}${declarations(motion.durationMs, 'time-', 'ms')}--grow-spring:var(--grow-ease);}` +
    `@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${spring});}}` +
    `:where(:root,[data-grow-theme="system"]){${light}}` +
    `@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){${dark}}}` +
    `:where([data-grow-theme="system"]){color-scheme:light dark}` +
    `:where([data-grow-theme="light"]){${light}color-scheme:light}` +
    `:where([data-grow-theme="dark"]){${dark}color-scheme:dark}`
  )
}
