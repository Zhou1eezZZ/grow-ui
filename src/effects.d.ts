export type GrowMaterial = 'prism' | 'rainbow' | 'pearl' | 'sparkle' | 'chrome' | 'etched'
export type GrowLoaderState = 'thinking' | 'working' | 'waiting' | 'done' | 'error'
export type GrowSortChange = { from: number; to: number; item: Element }

declare class EffectElement<E> extends HTMLElement {
  addEventListener<K extends keyof E & string>(
    type: K,
    listener: (this: this, event: CustomEvent<E[K]>) => void,
    options?: boolean | AddEventListenerOptions
  ): void
  addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: this, event: HTMLElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
  ): void
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions
  ): void
  removeEventListener<K extends keyof E & string>(
    type: K,
    listener: (this: this, event: CustomEvent<E[K]>) => void,
    options?: boolean | EventListenerOptions
  ): void
  removeEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: this, event: HTMLElementEventMap[K]) => void,
    options?: boolean | EventListenerOptions
  ): void
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions
  ): void
}
export declare class GrowTiltCard extends EffectElement<{ change: { flipped: boolean } }> {
  label: string
  material: GrowMaterial
  tilt: number
  flipped: boolean
  disabled: boolean
  flip(value?: boolean): void
}
export declare class GrowBookCard extends EffectElement<{ change: { open: boolean } }> {
  label: string
  href: string
  open: boolean
  angle: number
  hinge: 'left' | 'right' | 'top'
  variant: 'plain' | 'linen' | 'mono'
  toggle(value?: boolean): void
}
export declare class GrowSortable extends EffectElement<{
  beforechange: GrowSortChange
  change: GrowSortChange & { order: Element[] }
}> {
  label: string
  disabled: boolean
  horizontal: boolean
  readonly items: Element[]
  move(from: number, to: number): boolean
  cancel(): void
}
export declare class GrowOrbit extends EffectElement<{ change: { index: number } }> {
  label: string
  index: number
  readonly count: number
  mode: 'inside' | 'outside'
  previous(): void
  next(): void
  goTo(index: number): void
}
export declare class GrowStream extends EffectElement<{
  finish: { text: string }
  cancel: { text: string }
}> {
  speed: number
  effect: 'soft' | 'rise' | 'blur' | 'plain'
  text: string
  readonly displayedText: string
  readonly pending: number
  readonly streaming: boolean
  write(chunk: string): void
  finish(): void
  cancel(): void
  reset(text?: string): void
}
export declare class GrowLoader extends HTMLElement {
  state: GrowLoaderState
  shape: 'rose' | 'knot' | 'ripple'
  paused: boolean
  label: string
  size: number
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-tilt-card': GrowTiltCard
    'grow-book-card': GrowBookCard
    'grow-sortable': GrowSortable
    'grow-orbit': GrowOrbit
    'grow-stream': GrowStream
    'grow-loader': GrowLoader
  }
}
