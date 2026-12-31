// Optional React 19 editor types. Use import type {} from 'grow-ui/react-types'.
// Import the components you render separately, so no extra code is registered.
import type { CSSProperties, HTMLAttributes, RefAttributes, SyntheticEvent } from 'react'
import type {
  AppbarAction,
  Choice,
  CompletionOption,
  GrowReaction,
  GrowSidebarItem,
  NumberEffect,
  OrderStep,
  SkuOption,
  SkuVariant
} from './all.js'
import type { EventsOf } from './events.js'

// Only include tags with a matching exported element constructor. An unrelated
// application element beginning with grow- keeps its own JSX declaration.
type ClassName<S extends string> = S extends `${infer Word}-${infer Rest}`
  ? `${Capitalize<Word>}${ClassName<Rest>}`
  : Capitalize<S>
type Registered = Extract<keyof HTMLElementTagNameMap, `grow-${string}`>
export type GrowTag = {
  [K in Registered]: ClassName<K> extends keyof typeof import('./all.js') ? K : never
}[Registered]

type Writable<T, K extends keyof T> =
  (<U>() => U extends Pick<T, K> ? 1 : 2) extends <U>() => U extends { -readonly [P in K]: T[P] } ? 1 : 2
    ? K
    : never
type Numeric = number | `${number}`
type Value<T> = T extends number ? T | `${number}` : T
type Fields<T> = {
  [
    K in Exclude<keyof T & string, keyof HTMLElement> as T[K] extends (...args: never[]) => unknown
      ? never
      : Writable<T, K>
  ]?: Value<T[K]>
}

// Attribute-only options and write types which differ from the getter.
// HTML form IDs, for example, are strings while .form returns a form node.
type Label = { label?: string }
type ChoiceProps = {
  options?: readonly Choice[]
  clearable?: boolean
  searchable?: boolean
  placeholder?: string
  separator?: string
  error?: string
  'show-aim'?: boolean
}
type TextInput = {
  minlength?: Numeric
  maxlength?: Numeric
  pattern?: string
  readonly?: boolean
  inputmode?: HTMLAttributes<HTMLElement>['inputMode']
}
type Media = Label & { preload?: 'none' | 'metadata' | 'auto' | ''; loop?: boolean; autoplay?: boolean }
type Overlays = Label & { hover?: boolean; placement?: 'top' | 'bottom' | 'left' | 'right' }
type Options = {
  'grow-button': {
    type?: 'submit' | 'button' | 'reset'
    variant?: 'primary' | 'accent-secondary' | 'secondary' | 'neutral' | 'soft' | 'ghost' | 'link' | 'danger'
    shape?: 'pill' | 'square' | 'circle'
    size?: 'sm' | 'md' | 'lg'
    block?: boolean
    href?: string
    target?: string
    download?: string | boolean
    name?: string
    value?: string
    form?: string
  }
  'grow-stack': { row?: boolean; center?: boolean; spread?: boolean; wrap?: boolean; gap?: Numeric }
  'grow-grid': { columns?: Numeric; gap?: Numeric }
  'grow-card': { pad?: Numeric; raised?: boolean; soft?: boolean }
  'grow-badge': { tone?: 'accent' | 'danger' | 'secondary' | 'success' | 'info' | 'warning'; dot?: boolean }
  'grow-icon': Label & {
    size?: Numeric
    animated?: boolean | ''
    duotone?: boolean | ''
    filled?: boolean | ''
    'ongrow-motion-error'?: (event: Event) => void
  }
  'grow-code': { language?: string }
  'grow-form-summary': { for?: string }
  'grow-uploader': Label & { 'max-bytes'?: Numeric }
  'grow-hold-confirm': Label & { 'done-label'?: string }
  'grow-input': TextInput
  'grow-segmented': Label & { name?: string; form?: string }
  'grow-cascader': ChoiceProps & { path?: readonly string[] }
  'grow-select': ChoiceProps & { values?: readonly string[] }
  'grow-menu': { options?: readonly Choice[]; hover?: boolean; searchable?: boolean; 'show-aim'?: boolean }
  'grow-textarea': TextInput & { 'max-rows'?: Numeric }
  'grow-search': TextInput
  'grow-file-picker': { files?: FileList | readonly File[] }
  'grow-range': { 'low-label'?: string; 'high-label'?: string }
  'grow-color-picker': { presets?: string | readonly string[] }
  'grow-password': TextInput
  'grow-autocomplete': TextInput & { options?: string | readonly (string | CompletionOption)[] }
  'grow-tooltip': Overlays & { text?: string }
  'grow-popover': Overlays & { heading?: string }
  'grow-popconfirm': Overlays & {
    heading?: string
    prompt?: string
    danger?: boolean
    'confirm-text'?: string
    'cancel-text'?: string
  }
  'grow-inbox': { heading?: string }
  'grow-copy': { for?: string }
  'grow-reading-progress': Label & { target?: HTMLElement | string | null }
  'grow-anchor': Label & { target?: HTMLElement | string | null }
  'grow-scroll-area': Label
  'grow-index-list': Label
  'grow-virtual-list': Label
  'grow-tabs': Label
  'grow-accordion': Label
  'grow-breadcrumb': Label
  'grow-pagination': Label
  'grow-steps': Label
  'grow-tree': Label
  'grow-sidebar': {
    items?: readonly GrowSidebarItem[]
    'detail-open'?: boolean
    'detail-label'?: string
    'min-main'?: Numeric
  }
  'grow-fab': { actions?: readonly AppbarAction[] | string }
  'grow-share-sheet': { actions?: readonly AppbarAction[] | string }
  'grow-number': { 'min-digits'?: Numeric; effect?: NumberEffect }
  'grow-countdown': { target?: string | Date | number | null }
  'grow-sku-picker': { options?: readonly SkuOption[] | string; variants?: readonly SkuVariant[] | string }
  'grow-order-status': { steps?: readonly OrderStep[] | string }
  'grow-reactions': Label & { items?: readonly GrowReaction[] }
  'grow-audio': Media & { heading?: string; artist?: string; cover?: string }
  'grow-video': Media & { poster?: string }
  'grow-image-compare': Label & {
    before?: string
    after?: string
    'before-label'?: string
    'after-label'?: string
  }
  'grow-table': Label & { selectedKeys?: readonly (string | number)[] }
  'grow-descriptions': Label
  'grow-timeline': Label
  'grow-waterfall': Label
  'grow-highlight': { keywords?: string | readonly string[] }
  'grow-glow-card': { dots?: boolean }
}

type Attributes<K, T> = (K extends keyof Options ? Options[K] : {}) &
  (T extends { readonly form: HTMLFormElement | null } ? { form?: string } : {}) &
  (T extends { readOnly: boolean } ? { readonly?: boolean } : {})

// React's onChange/onInput receive a synthetic event. Exact, lowercase
// custom-event props such as oncheckout receive the DOM event itself.
type Listeners<T, E = EventsOf<T>> = {
  [K in keyof E & string as `on${K}`]?: (event: E[K] & { readonly currentTarget: T }) => void
} & {
  [K in keyof E & ('change' | 'input') as `on${Capitalize<K>}`]?: (event: SyntheticEvent<T, E[K]>) => void
}

export type GrowProps<K extends GrowTag> = ComponentProps<K, HTMLElementTagNameMap[K]>
type ComponentProps<K, T> = Omit<
  HTMLAttributes<T> & RefAttributes<T>,
  'style' | keyof Fields<T> | keyof Attributes<K, T> | keyof Listeners<T>
> &
  Omit<Fields<T>, keyof Attributes<K, T>> &
  Attributes<K, T> &
  Listeners<T> & {
    style?: CSSProperties & { [variable: `--${string}`]: string | number | undefined }
  }

type Elements = { [K in GrowTag]: GrowProps<K> }
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends Elements {}
  }
}
