// Elapsed times are milliseconds. All derivatives use seconds, including
// handoffs from gesture tracking. Sampling a path never advances a clock.
import { bounds, clamp, finite, positive, nonnegative } from './units.js'

const state = (value, velocity = 0) => ({ value, velocity })
function path(target, sample, tuning) {
  function at(ms) {
    return sample(nonnegative(ms, 'elapsed') / 1000)
  }
  function retarget(ms, to, options) {
    const { value, velocity } = at(ms)
    return spring(value, to, { ...tuning, ...options, velocity })
  }
  return Object.freeze({ target, at, retarget })
}

export function spring(from, to, { velocity = 0, stiffness = 1024, damping = 48, mass = 1 } = {}) {
  finite(from, 'from')
  finite(to, 'to')
  finite(velocity, 'velocity')
  positive(mass, 'mass')
  const k = positive(positive(stiffness, 'stiffness') / mass, 'stiffness / mass')
  const a = finite(nonnegative(damping, 'damping') / mass / 2, 'damping / (2 * mass)')
  const d = finite(from - to, 'displacement')
  const q2 = finite(k - a * a, 'frequency squared')
  const q = Math.sqrt(Math.abs(q2))

  return path(
    to,
    (t) => {
      if (t === 0) return state(from, velocity)
      if (q2 < 0) {
        // Rationalise the slow root and use expm1 for close roots. Evaluating
        // cosh(q*t) here would overflow long before a heavily damped spring rests.
        const fast = -a - q,
          slow = k / fast
        const e = Math.exp(slow * t)
        const h = (e * -Math.expm1(-2 * q * t)) / (2 * q)
        const b = velocity - slow * d
        return state(to + d * e + b * h, slow * d * e + b * (Math.exp(fast * t) + slow * h))
      }
      const e = Math.exp(-a * t)
      if (e === 0) return state(to)
      const c = Math.cos(q * t)
      // At critical damping sin(q t)/q has the continuous limit t.
      const h = q === 0 ? t : Math.sin(q * t) / q
      return state(to + e * (d * c + (velocity + a * d) * h), e * (velocity * c - (a * velocity + k * d) * h))
    },
    { mass, stiffness, damping }
  )
}

export function inertia(
  from,
  velocity,
  { friction = 7, min = -Infinity, max = Infinity, edge = 'spring', limit = 64 } = {}
) {
  finite(from, 'from')
  finite(velocity, 'velocity')
  positive(friction, 'friction')
  positive(limit, 'limit')
  bounds(min, max)
  if (edge !== 'spring' && edge !== 'clamp') throw new TypeError('Invalid edge')
  const start = clamp(from, min, max)
  const outside = edge === 'spring' && from !== start
  const distance = finite(velocity / friction, 'coasting distance')
  const free = finite(start + distance, 'coasting target')
  const target = outside ? start : clamp(free, min, max)
  if (!outside && free === target) {
    return path(target, (t) =>
      state(start - distance * Math.expm1(-friction * t), velocity * Math.exp(-friction * t))
    )
  }

  // Solve the instant of contact, including between two widely spaced frames.
  // A critical spring starts with the exact impact velocity. Its free-velocity
  // term peaks at |impact| / (e * rate), capped by the elastic travel limit.
  const hit = outside ? 0 : -Math.log1p(-(target - start) / distance) / friction
  const impact = outside ? velocity : velocity - friction * (target - start)
  const d = outside ? finite(from - start, 'overscroll') : 0
  const rate = Math.max(21, Math.abs(impact) / (Math.E * limit), d ? -impact / d : 0)
  const b = impact + rate * d
  return path(target, (t) => {
    if (t < hit)
      return state(start - distance * Math.expm1(-friction * t), velocity * Math.exp(-friction * t))
    if (edge === 'clamp') return state(target)
    const elapsed = t - hit
    if (elapsed === 0) return state(outside ? from : target, impact)
    const e = Math.exp(-rate * elapsed)
    if (e === 0) return state(target)
    return state(target + (d + b * elapsed) * e, (impact - rate * b * elapsed) * e)
  })
}

// A monotone cubic Hermite segment for counters and exact progress. Limit
// incoming speed when it points away from the target or would cross it.
export function tween(from, to, { duration = 210, velocity = 0 } = {}) {
  finite(from, 'from')
  finite(to, 'to')
  finite(velocity, 'velocity')
  const seconds = nonnegative(duration, 'duration') / 1000
  const distance = finite(to - from, 'displacement')
  if (seconds === 0 || distance === 0) return path(to, () => state(to))
  const slope = clamp((velocity * seconds) / distance, 0, 3)
  return path(to, (t) => {
    if (t >= seconds) return state(to)
    const u = t / seconds,
      r = 1 - u
    return state(
      from + distance * u * (u * (3 - 2 * u) + slope * r * r),
      (distance / seconds) * r * (6 * u + slope * (1 - 3 * u))
    )
  })
}

export function rubber(value, min, max, limit = 96) {
  finite(value, 'value')
  bounds(min, max)
  positive(limit, 'limit')
  const nearest = clamp(value, min, max)
  const d = value - nearest
  return d === 0 ? value : nearest + (Math.sign(d) * limit) / (1 + limit / Math.abs(d))
}

export function magnet(value, point, radius = 24, strength = 0.65) {
  finite(value, 'value')
  finite(point, 'point')
  positive(radius, 'radius')
  if (nonnegative(strength, 'strength') > 1) throw new RangeError('strength must be <= 1')
  const d = point - value
  if (Math.abs(d) >= radius) return value
  return value + d * strength * (1 - (d / radius) ** 2) ** 2
}

export function snap(value, points, { velocity = 0, projection = 120, radius = Infinity } = {}) {
  finite(value, 'value')
  finite(velocity, 'velocity')
  nonnegative(projection, 'projection')
  if (radius !== Infinity) nonnegative(radius, 'radius')
  const next = finite(value + (velocity * projection) / 1000, 'projection')
  let result = value,
    best = radius,
    found = false
  for (const point of points) {
    const distance = Math.abs(finite(point, 'point') - next)
    if (
      distance < best ||
      (distance === best && (!found || (velocity > 0 ? point > result : point < result)))
    ) {
      best = distance
      result = point
      found = true
    }
  }
  return result
}
