export type GrowCropPosition = { x: number; y: number }
export type GrowCropState = { zoom: number; center: GrowCropPosition; shape: 'circle' | 'square' }
export type GrowSignatureState = { mode: 'draw' | 'text'; strokes: number; empty: boolean }
export type GrowScratchState = { progress: number; revealed: boolean }

declare class CanvasControl<Detail, Events> extends HTMLElement {
  label: string
  disabled: boolean
  addEventListener<K extends keyof Events & string>(
    type: K,
    listener: (this: this, event: CustomEvent<Events[K]>) => void,
    options?: boolean | AddEventListenerOptions
  ): void
  addEventListener(
    type: 'input' | 'change',
    listener: (this: this, event: CustomEvent<Detail>) => void,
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
  removeEventListener<K extends keyof Events & string>(
    type: K,
    listener: (this: this, event: CustomEvent<Events[K]>) => void,
    options?: boolean | EventListenerOptions
  ): void
  removeEventListener(
    type: 'input' | 'change',
    listener: (this: this, event: CustomEvent<Detail>) => void,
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
export declare class GrowCropper extends CanvasControl<
  GrowCropState,
  {
    ready: { width: number; height: number }
    'grow-loadstart': void
    'grow-error': { message: string }
  }
> {
  src: string
  shape: 'square' | 'circle'
  zoom: number
  readonly center: GrowCropPosition
  readonly ready: boolean
  readonly loading: boolean
  readonly error: string
  load(source: Blob | string): Promise<boolean>
  setCenter(x: number, y: number): void
  reset(): void
  clear(): void
  toBlob(size?: number): Promise<Blob>
}
export declare class GrowSignature extends CanvasControl<GrowSignatureState, {}> {
  mode: 'draw' | 'text'
  text: string
  pressure: boolean
  readonly empty: boolean
  readonly strokeCount: number
  readonly canUndo: boolean
  undo(): boolean
  clear(): void
  toBlob(width?: number): Promise<Blob>
}
export declare class GrowScratch extends CanvasControl<GrowScratchState, { reveal: GrowScratchState }> {
  progress: number
  threshold: number
  readonly revealed: boolean
  reveal(): void
  reset(): void
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-cropper': GrowCropper
    'grow-signature': GrowSignature
    'grow-scratch': GrowScratch
  }
}
