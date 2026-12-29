import type { Lifetime, MotionResult, Native } from './types.js'
export interface SharedOptions extends Lifetime {
  duration?: number
  easing?: string
}
type Destination = Native<'Element'> | null | void
export declare function shared(
  from: Native<'Element'> | null,
  change: () => Destination | PromiseLike<Destination>,
  options?: SharedOptions
): Promise<MotionResult>
