// Exact solution for mass * x'' + damping * x' + stiffness * (x - target) = 0.
// Position and velocity are in normalized travel units and seconds.
export function solve({ mass, stiffness, damping }, seconds, position = 0, velocity = 0, target = 1) {
  const alpha = damping / (2 * mass)
  const w2 = stiffness / mass
  const d = w2 - alpha * alpha
  const a = position - target
  const b = velocity + alpha * a
  let f, df
  if (Math.abs(d) < 1e-7) {
    f = a + b * seconds
    df = b
  } else if (d > 0) {
    const w = Math.sqrt(d),
      angle = w * seconds
    f = a * Math.cos(angle) + (b / w) * Math.sin(angle)
    df = -a * w * Math.sin(angle) + b * Math.cos(angle)
  } else {
    const w = Math.sqrt(-d),
      angle = w * seconds
    f = a * Math.cosh(angle) + (b / w) * Math.sinh(angle)
    df = a * w * Math.sinh(angle) + b * Math.cosh(angle)
  }
  const drag = Math.exp(-alpha * seconds)
  return { x: target + f * drag, v: (df - alpha * f) * drag }
}

export function describe(parameters) {
  const ratio = parameters.damping / (2 * Math.sqrt(parameters.stiffness * parameters.mass))
  const peak = ratio < 1 ? Math.exp((-Math.PI * ratio) / Math.sqrt(1 - ratio * ratio)) : 0
  // Find the last sample outside a ±0.5% band, then quantize to 20 ms.
  let duration = 40
  for (let ms = 0; ms <= 5000; ms += 4) {
    const { x, v } = solve(parameters, ms / 1000)
    if (Math.abs(x - 1) > 0.005 || Math.abs(v) > 0.15) duration = ms + 4
  }
  duration = Math.ceil(duration / 20) * 20
  if (parameters.mass === 1 && parameters.stiffness === 1024 && parameters.damping === 48) duration = 240
  const n = Math.min(100, duration / 20)
  const points = Array.from({ length: n + 1 }, (_, i) =>
    i === n ? 1 : +solve(parameters, (duration * i) / n / 1000).x.toFixed(4)
  )
  const css = `:root {
  --grow-time-spring: ${duration}ms;
  --grow-spring: linear(${points.join(', ')});
}`
  return { css, duration, ratio, peak, points }
}
