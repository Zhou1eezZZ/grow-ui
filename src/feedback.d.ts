import type { DetailElement } from './events.js'

export type GrowMessageTone = 'info' | 'success' | 'warning' | 'error'

export declare class GrowAlert extends HTMLElement {
  heading: string
  tone: GrowMessageTone
  closable: boolean
  urgent: boolean
  show(): void
  close(): boolean
}

export declare class GrowProgress extends HTMLElement {
  label: string
  value: number | null
  max: number
  ring: boolean
  showValue: boolean
  valueText: string
}

export declare class GrowSpinner extends HTMLElement {
  label: string
  size: number
  delay: number
  decorative: boolean
}

export declare class GrowSkeleton extends HTMLElement {
  label: string
  lines: number
  avatar: boolean
  loaded: boolean
}

export declare class GrowEmpty extends HTMLElement {
  heading: string
}

export declare class GrowResult extends HTMLElement {
  heading: string
  tone: GrowMessageTone
}

export declare class GrowNoticeBar extends DetailElement<{ change: { paused: boolean } }> {
  label: string
  paused: boolean
  speed: number
  pause(): void
  play(): void
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-alert': GrowAlert
    'grow-progress': GrowProgress
    'grow-spinner': GrowSpinner
    'grow-skeleton': GrowSkeleton
    'grow-empty': GrowEmpty
    'grow-result': GrowResult
    'grow-notice-bar': GrowNoticeBar
  }
}
