import type { DetailElement } from './events.js'

export interface SkuOption {
  name: string
  values: string[]
}
export interface SkuVariant {
  id: string
  values: string[]
  price: number
  original?: number | null
  stock: number
}
export interface SkuChange {
  value: string
  variant: SkuVariant | null
  selection: (string | null)[]
}
export interface OrderStep {
  title: string
  time?: string
  description?: string
}

declare class CurrencyElement<Events = {}> extends DetailElement<Events> {
  currency: string
  locale: string
  precision: number | null
}
declare class PricedElement<Events = {}> extends CurrencyElement<Events> {
  amount: number | null
  original: number | null
}

export declare class GrowPrice extends PricedElement {
  readonly formatted: string
}
export declare class GrowCountdown extends DetailElement<{ expire: { target: number } }> {
  label: string
  get target(): number | null
  set target(value: string | Date | number | null)
  readonly remaining: number
  readonly expired: boolean
}
export declare class GrowCoupon extends CurrencyElement<{
  claim: { amount: number; threshold: number }
  change: { amount: number; threshold: number; claimed: true }
}> {
  amount: number | null
  threshold: number | null
  heading: string
  claimed: boolean
  disabled: boolean
  loading: boolean
  claim(): boolean
}
export declare class GrowProductCard extends PricedElement {
  image: string
  alt: string
  heading: string
  href: string
}
export declare class GrowSkuPicker extends CurrencyElement<{ input: SkuChange; change: SkuChange }> {
  name: string
  label: string
  required: boolean
  disabled: boolean
  value: string
  get options(): SkuOption[]
  set options(value: SkuOption[] | string)
  get variants(): SkuVariant[]
  set variants(value: SkuVariant[] | string)
  readonly selected: SkuVariant | null
  readonly selection: (string | null)[]
  readonly complete: boolean
  readonly form: HTMLFormElement | null
  readonly validity: ValidityState
  readonly validationMessage: string
  checkValidity(): boolean
  reportValidity(): boolean
  clear(): void
}
export declare class GrowCartBar extends PricedElement<{
  checkout: { count: number; amount: number | null; currency: string }
}> {
  label: string
  count: number
  disabled: boolean
  loading: boolean
  checkout(): boolean
}
export declare class GrowAddressCard extends DetailElement<{ edit: null }> {
  recipient: string
  phone: string
  address: string
  label: string
  editable: boolean
  disabled: boolean
}
export declare class GrowOrderStatus extends HTMLElement {
  get steps(): OrderStep[]
  set steps(value: OrderStep[] | string)
  current: number
  label: string
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-price': GrowPrice
    'grow-countdown': GrowCountdown
    'grow-coupon': GrowCoupon
    'grow-product-card': GrowProductCard
    'grow-sku-picker': GrowSkuPicker
    'grow-cart-bar': GrowCartBar
    'grow-address-card': GrowAddressCard
    'grow-order-status': GrowOrderStatus
  }
}

export {}
