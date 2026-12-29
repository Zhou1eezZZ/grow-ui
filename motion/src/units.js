export function finite(n, name) {
  if (!Number.isFinite(n)) throw new RangeError(name + ' must be finite')
  return n
}
export function positive(n, name) {
  if (finite(n, name) <= 0) throw new RangeError(name + ' must be positive')
  return n
}
export function nonnegative(n, name) {
  if (finite(n, name) < 0) throw new RangeError(name + ' must be nonnegative')
  return n
}
export function bounds(min, max) {
  if (min !== -Infinity) finite(min, 'min')
  if (max !== Infinity) finite(max, 'max')
  if (min > max) throw new RangeError('min must be <= max')
}
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
