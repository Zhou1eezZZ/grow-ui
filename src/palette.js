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

// Custom-property switches keep each scheme bound to the closest theme or
// palette boundary. A nested dark preview still sees its outer brand colors.
export function colorRules() {
  const { light, dark } = tokens.color
  const day = '--grow-day:initial;--grow-night: ;color-scheme:light;'
  const night = '--grow-day: ;--grow-night:initial;color-scheme:dark;'
  return (
    ':where(:root,[data-grow-theme="system"]){' +
    day +
    '}' +
    '@media(prefers-color-scheme:dark){:where(:root,[data-grow-theme="system"]){' +
    night +
    '}}' +
    ':where([data-grow-theme="light"]){' +
    day +
    '}' +
    ':where([data-grow-theme="dark"]){' +
    night +
    '}' +
    ':where(:root,[data-grow-theme],[data-grow-palette]){' +
    Object.keys(light)
      .map(
        (k) =>
          '--grow-' +
          k +
          ':var(--grow-day,var(--grow-light-' +
          k +
          ',' +
          light[k] +
          ')) var(--grow-night,var(--grow-dark-' +
          k +
          ',' +
          dark[k] +
          '));'
      )
      .join('') +
    '}'
  )
}

export function tokenSheet() {
  const { radius, motion, space, type } = tokens
  const curves = Object.fromEntries(
    Object.entries(motion.curve).map(([k, v]) => [k, 'cubic-bezier(' + v + ')'])
  )
  const spring = sampleSpring(motion.spring, motion.durationMs.spring)
  // :where keeps app overrides possible without !important or a specificity race.
  return (
    `:where(:root){${declarations(curves)}${declarations(radius, 'radius-', 'px')}${declarations(space, 'space-', 'px')}${declarations(type, 'type-', 'px')}${declarations(motion.durationMs, 'time-', 'ms')}--grow-spring:var(--grow-ease);}` +
    `@supports(transition-timing-function:linear(0,1)){:where(:root){--grow-spring:linear(${spring});}}` +
    colorRules()
  )
}
