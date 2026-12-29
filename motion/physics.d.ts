export interface MotionState {
  readonly value: number
  /** Units per second. */
  readonly velocity: number
}
export interface SpringTuning {
  mass?: number
  stiffness?: number
  damping?: number
}
export interface SpringOptions extends SpringTuning {
  velocity?: number
}
export interface TweenOptions {
  /** Milliseconds. */
  duration?: number
  velocity?: number
}
export interface InertiaOptions {
  min?: number
  max?: number
  /** Exponential decay in inverse seconds. */
  friction?: number
  edge?: 'spring' | 'clamp'
  /** Upper bound on extra elastic travel after contact. */
  limit?: number
}
export interface SnapOptions {
  velocity?: number
  /** Prediction window in milliseconds. */
  projection?: number
  radius?: number
}
export interface Trajectory {
  readonly target: number
  at(elapsedMs: number): MotionState
  /** New local time origin, retaining position and incoming velocity. */
  retarget(elapsedMs: number, target: number, tuning?: SpringTuning): Trajectory
}
export declare function spring(from: number, to: number, options?: SpringOptions): Trajectory
export declare function inertia(from: number, velocity: number, options?: InertiaOptions): Trajectory
export declare function tween(from: number, to: number, options?: TweenOptions): Trajectory
export declare function rubber(value: number, min: number, max: number, limit?: number): number
export declare function magnet(value: number, point: number, radius?: number, strength?: number): number
export declare function snap(value: number, points: Iterable<number>, options?: SnapOptions): number
