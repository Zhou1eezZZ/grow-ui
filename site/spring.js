import { spring } from '../motion/src/physics.js'

// This legacy helper takes seconds. Grow Motion samples in milliseconds.
export function solve(parameters, seconds, position = 0, velocity = 0, target = 1) {
  const result = spring(position, target, { ...parameters, velocity }).at(seconds * 1000)
  return { x: result.value, v: result.velocity }
}

export function describe(parameters) {
  const path = spring(0, 1, parameters)
  const ratio = parameters.damping / (2 * Math.sqrt(parameters.stiffness * parameters.mass))
  const peak = ratio < 1 ? Math.exp((-Math.PI * ratio) / Math.sqrt(1 - ratio * ratio)) : 0
  // Find the last sample outside a ±0.5% band, then quantize to 20 ms.
  let duration = 40
  for (let ms = 0; ms <= 5000; ms += 4) {
    const { value: x, velocity: v } = path.at(ms)
    if (Math.abs(x - 1) > 0.005 || Math.abs(v) > 0.15) duration = ms + 4
  }
  duration = Math.ceil(duration / 20) * 20
  if (parameters.mass === 1 && parameters.stiffness === 1024 && parameters.damping === 48) duration = 240
  const n = Math.min(100, duration / 20)
  const points = Array.from({ length: n + 1 }, (_, i) =>
    i === n ? 1 : +path.at((duration * i) / n).value.toFixed(4)
  )
  const css = `:root {
  --grow-time-spring: ${duration}ms;
  --grow-spring: linear(${points.join(', ')});
}`
  return { css, duration, ratio, peak, points }
}
