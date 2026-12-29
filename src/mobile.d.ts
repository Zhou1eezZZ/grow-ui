/** Optional touch, gallery and list components. No framework types required. */
export type GrowRequestResult = { error?: string; done?: boolean }
export type GrowRequestDetail = {
  readonly signal: AbortSignal
  readonly manual: boolean
  finish(result?: GrowRequestResult): void
}
export type GrowActionDetail = { value: string; index: number; item: HTMLElement }
export type GrowPlacement = 'bottom' | 'left' | 'right'

declare class MobileElement<E> extends HTMLElement {
  addEventListener<K extends keyof E & string>(
    type: K,
    listener: (this: this, event: E[K]) => void,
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
    listener: (this: this, event: E[K]) => void,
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

export declare class GrowCarousel extends MobileElement<{
  change: CustomEvent<{ index: number; source: 'manual' | 'autoplay' }>
}> {
  label: string
  index: number
  readonly count: number
  autoplay: boolean
  paused: boolean
  interval: number
  next(): void
  previous(): void
  goTo(index: number): void
  play(): void
  pause(): void
}

export declare class GrowSwipeAction extends MobileElement<{
  action: CustomEvent<GrowActionDetail>
  toggle: CustomEvent<{ open: boolean }>
}> {
  disabled: boolean
  open: boolean
  reveal(): void
  close(): void
}

declare class GrowRequest<E> extends MobileElement<E> {
  disabled: boolean
  readonly loading: boolean
  readonly error: string
  finish(result?: GrowRequestResult): void
  reset(): void
}
export declare class GrowPullRefresh extends GrowRequest<{ refresh: CustomEvent<GrowRequestDetail> }> {
  threshold: number
  readonly refreshing: boolean
  refresh(): boolean
}
export declare class GrowInfiniteList extends GrowRequest<{ load: CustomEvent<GrowRequestDetail> }> {
  done: boolean
  autoLimit: number
  distance: number
  batchSize: number
  load(): boolean
}
export declare class GrowBackTop extends HTMLElement {
  target: string
  threshold: number
  back(): void
}
export declare class GrowTabBar extends MobileElement<{ change: CustomEvent<GrowActionDetail> }> {
  value: string
  label: string
}

declare class MobileDialog<E> extends MobileElement<
  E & {
    close: CustomEvent<{ returnValue: string }>
    cancel: CustomEvent<void>
  }
> {
  heading: string
  open: boolean
  readonly returnValue: string
  showModal(): void
  close(returnValue?: string): void
  cancel(): void
}
export declare class GrowSheet<E = {}> extends MobileDialog<E> {
  placement: GrowPlacement
}
export declare class GrowActionSheet extends GrowSheet<{ select: CustomEvent<GrowActionDetail> }> {}
export declare class GrowPicker extends GrowSheet<{
  input: CustomEvent<{ value: string }>
  change: CustomEvent<{ value: string }>
}> {
  value: string
  readonly draftValue: string
  name: string
  disabled: boolean
  readonly form: HTMLFormElement | null
  confirm(): void
}
export declare class GrowImageViewer extends MobileDialog<{ change: CustomEvent<{ index: number }> }> {
  index: number
  readonly count: number
  readonly scale: number
  showModal(index?: number): void
  previous(): void
  next(): void
  zoomTo(scale: number, x?: number, y?: number): void
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-carousel': GrowCarousel
    'grow-swipe-action': GrowSwipeAction
    'grow-pull-refresh': GrowPullRefresh
    'grow-infinite-list': GrowInfiniteList
    'grow-back-top': GrowBackTop
    'grow-tab-bar': GrowTabBar
    'grow-sheet': GrowSheet
    'grow-action-sheet': GrowActionSheet
    'grow-picker': GrowPicker
    'grow-image-viewer': GrowImageViewer
  }
}
