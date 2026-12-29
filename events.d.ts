// Local overloads preserve HTMLElement's native event types and narrow only
// events issued by that specific component. No global event map is modified.
declare const eventMap: unique symbol
export type EventsOf<T> = T extends { readonly [eventMap]: infer E } ? E : {}
type TypedListener<T, Target> = (this: Target, event: T & { readonly currentTarget: Target }) => void
export declare abstract class EventElement<Events> extends HTMLElement {
  readonly [eventMap]: Events
  addEventListener<K extends keyof Events & string>(
    type: K,
    listener: TypedListener<Events[K], this>,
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
    listener: TypedListener<Events[K], this>,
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

export declare abstract class DetailElement<Details> extends EventElement<{
  [K in keyof Details]: CustomEvent<Details[K]>
}> {}
