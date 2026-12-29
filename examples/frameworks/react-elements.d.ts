// Copy into an application's included .d.ts directory. These are type-only
// imports. Register the required grow-ui modules at the client entry point.
import type { HTMLAttributes, RefAttributes, SyntheticEvent } from 'react'
import type { Choice, ChoiceChange, CalendarSelection, SkuChange } from 'grow-ui/all'

type Tag = Extract<keyof HTMLElementTagNameMap, `grow-${string}`>
type Writable<T, K extends keyof T> =
  (<U>() => U extends Pick<T, K> ? 1 : 2) extends <U>() => U extends { -readonly [P in K]: T[P] } ? 1 : 2
    ? K
    : never
type PublicFields<T> = {
  [
    K in Exclude<keyof T, keyof HTMLElement> as T[K] extends (...args: never[]) => unknown
      ? never
      : Writable<T, K>
  ]?: T[K]
}

type Change<T, Detail> = {
  onChange?: (event: SyntheticEvent<T, CustomEvent<Detail>>) => void
}
type Place<T> = Change<T, ChoiceChange> & {
  options?: readonly Choice[]
  clearable?: boolean
  searchable?: boolean
  placeholder?: string
  separator?: string
  error?: string
  form?: string
}
type Extras = {
  'grow-cascader': Place<HTMLElementTagNameMap['grow-cascader']>
  'grow-select': Place<HTMLElementTagNameMap['grow-select']>
  'grow-menu': { options?: readonly Choice[]; hover?: boolean; searchable?: boolean }
  'grow-calendar': Change<HTMLElementTagNameMap['grow-calendar'], CalendarSelection>
  'grow-sku-picker': Change<HTMLElementTagNameMap['grow-sku-picker'], SkuChange>
  'grow-button': {
    type?: 'submit' | 'button' | 'reset'
    variant?: 'accent-secondary' | 'secondary' | 'neutral' | 'soft' | 'ghost' | 'link' | 'danger'
    shape?: 'pill' | 'square' | 'circle'
    size?: 'sm' | 'lg'
    block?: boolean
    href?: string
    target?: string
    download?: string
    name?: string
    value?: string
    form?: string
  }
  'grow-stack': { row?: boolean; center?: boolean; spread?: boolean; wrap?: boolean; gap?: string | number }
  'grow-grid': { columns?: string | number; gap?: string | number }
  'grow-card': { pad?: string | number; raised?: boolean; soft?: boolean }
  'grow-badge': { tone?: 'accent' | 'danger' | 'secondary' | 'success' | 'info' | 'warning'; dot?: boolean }
  'grow-icon': {
    size?: string | number
    animated?: boolean
    duotone?: boolean
    label?: string
    filled?: boolean
  }
  'grow-code': { language?: string }
  'grow-segmented': { label?: string; name?: string; form?: string }
}

type Extra<K> = K extends keyof Extras ? Extras[K] : {}
type Props<K extends Tag, T extends HTMLElement = HTMLElementTagNameMap[K]> = Omit<
  HTMLAttributes<T> & RefAttributes<T>,
  keyof PublicFields<T> | keyof Extra<K>
> &
  Omit<PublicFields<T>, keyof Extra<K>> &
  Extra<K>
type GrowTags = { [K in Tag]: Props<K> }
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends GrowTags {}
  }
}
