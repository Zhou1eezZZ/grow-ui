import type { MotionState, SpringOptions, InertiaOptions, TweenOptions } from './physics.js'
import type { MotionResult, HostOptions } from './types.js'
export interface MotionClock {
  /** A monotone time source in milliseconds, shared by all frames. */
  now(): number
  /** Enqueue one future frame. Never call the callback synchronously. */
  request(callback: () => void): number
  cancel(id: number): void
}
export interface MotionOptions extends HostOptions {
  clock?: MotionClock
  precision?: number
  restSpeed?: number
  /** Safety limit in milliseconds for springs and inertia. */
  maxDuration?: number
}
export interface MotionValue extends MotionState {
  readonly target: number
  readonly active: boolean
  to(target: number, options?: SpringOptions): Promise<MotionResult>
  tween(target: number, options?: TweenOptions): Promise<MotionResult>
  glide(velocity: number, options?: InertiaOptions): Promise<MotionResult>
  set(value: number, velocity?: number): void
  stop(): void
  finish(): void
  destroy(): void
}
export declare function motionValue(
  initial: number,
  update: (value: number, velocity: number) => void,
  options?: MotionOptions
): MotionValue
