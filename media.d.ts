import type { DetailElement } from './events.js'

type MediaEvents = Record<
  'play' | 'pause' | 'ended' | 'seeked' | 'loadedmetadata',
  { currentTime: number; duration: number }
> & { error: { code?: number } }
declare class Player extends DetailElement<MediaEvents> {
  readonly media: HTMLMediaElement
  src: string
  currentTime: number
  readonly duration: number
  playbackRate: number
  readonly paused: boolean
  muted: boolean
  disabled: boolean
  play(): Promise<boolean>
  pause(): void
  toggle(): void
}
export declare class GrowAudio extends Player {
  readonly media: HTMLAudioElement
}
export declare class GrowVideo extends Player {
  readonly media: HTMLVideoElement
}
export declare class GrowImageCompare extends HTMLElement {
  value: number
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-audio': GrowAudio
    'grow-video': GrowVideo
    'grow-image-compare': GrowImageCompare
  }
}
