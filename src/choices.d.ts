import type { DetailElement } from './events.js'

export type Choice =
  | string
  | number
  | {
      label: string
      value: string | number
      description?: string
      disabled?: boolean
      danger?: boolean
      children?: readonly Choice[]
    }
export type ChoiceAction = { value: string; label: string; path: string[]; labels: string[] }
export type ChoiceChange = { value: string; values: string[]; path: string[]; labels: string[] }
declare class ChoiceBase<Events> extends DetailElement<Events & { 'grow-open': null; 'grow-close': null }> {
  disabled: boolean
  label: string
  get options(): Choice[]
  set options(value: readonly Choice[])
  open: boolean
  show(keyboard?: boolean, last?: boolean): void
  hide(restore?: boolean): void
}
declare class ChoiceField extends ChoiceBase<{ input: ChoiceChange; change: ChoiceChange }> {
  name: string
  value: string
  path: string[]
  readonly labels: string[]
  required: boolean
  readonly form: HTMLFormElement | null
  readonly validity: ValidityState
  readonly validationMessage: string
  checkValidity(): boolean
  reportValidity(): boolean
  clear(): void
}
export declare class GrowCascader extends ChoiceField {}
export declare class GrowSelect extends ChoiceField {
  multiple: boolean
  values: string[]
}
export declare class GrowMenu extends ChoiceBase<{ select: ChoiceAction }> {}
declare global {
  interface HTMLElementTagNameMap {
    'grow-cascader': GrowCascader
    'grow-select': GrowSelect
    'grow-menu': GrowMenu
  }
}
