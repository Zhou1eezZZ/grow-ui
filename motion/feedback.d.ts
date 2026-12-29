import type { HostOptions, Native } from './types.js'
export type Cue = 'tap' | 'snap' | 'success'
export interface FeedbackChannels {
  sound?: boolean
  haptics?: boolean
}
export interface Feedback {
  readonly enabled: boolean
  enable(event: Native<'Event'>, channels: FeedbackChannels): boolean
  /** Returns whether an available channel accepted a request. */
  play(event: Native<'Event'>, cue?: Cue): boolean
  disable(): void
  destroy(): void
}
export declare function feedback(options?: HostOptions): Feedback
