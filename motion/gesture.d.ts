import type { Lifetime, Native } from './types.js'
export interface VelocityTracker {
  readonly value: number | undefined
  readonly velocity: number
  /** Add a coordinate and timestamp. Returns velocity in units per second. */
  push(value: number, timestampMs: number): number
  reset(): void
}
export interface DragPoint {
  readonly x: number
  readonly y: number
  readonly dx: number
  readonly dy: number
  readonly vx: number
  readonly vy: number
  readonly axis: 'x' | 'y'
  readonly delta: number
  readonly velocity: number
  readonly event: Native<'PointerEvent'>
}
export interface DragCancellation extends DragPoint {
  readonly reason: 'pointercancel' | 'lostcapture' | 'escape' | 'hidden' | 'blur' | 'detached' | 'disposed'
}
export interface DragOptions extends Lifetime {
  axis?: 'x' | 'y' | 'both'
  threshold?: number
  suppressClick?: boolean
  onStart?: (point: DragPoint) => void | boolean
  onMove?: (point: DragPoint) => void
  onEnd?: (point: DragPoint) => void
  onCancel?: (point: DragCancellation) => void
}
export declare function tracker(windowMs?: number): VelocityTracker
export declare function drag(element: Native<'Element'>, options?: DragOptions): () => void
