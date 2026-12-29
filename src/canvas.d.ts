import type { DetailElement } from './events.js'

export type GrowCropPosition = { x: number; y: number }
export type GrowCropState = { zoom: number; center: GrowCropPosition; shape: 'circle' | 'square' }
export type GrowSignatureState = { mode: 'draw' | 'text'; strokes: number; empty: boolean }
export type GrowScratchState = { progress: number; revealed: boolean }

declare class CanvasControl<Detail, Events> extends DetailElement<
  Events & { input: Detail; change: Detail }
> {
  label: string
  disabled: boolean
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
