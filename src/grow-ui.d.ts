import type { DetailElement } from './events.js'

export type ThemeMode = 'light' | 'dark' | 'system'
export type Feedback = { duration?: number; tone?: 'success' | 'info' | 'error' }
export declare function setTheme(
  mode: ThemeMode,
  options?: { origin?: { x: number; y: number }; animate?: boolean }
): Promise<void>
export declare function getTheme(): ThemeMode
export declare function resolvedTheme(mode?: ThemeMode): 'light' | 'dark'
export declare function notify(message: string, options?: Feedback): GrowToast
export declare const iconNames: readonly string[]
export declare class GrowButton extends HTMLElement {
  disabled: boolean
  loading: boolean
  readonly form: HTMLFormElement | null
}
declare class GrowField extends HTMLElement {
  disabled: boolean
  required: boolean
  value: string
  name: string
  label: string
  readonly form: HTMLFormElement | null
  readonly labels: NodeList
  readonly validity: ValidityState
  readonly validationMessage: string
  readonly willValidate: boolean
  checkValidity(): boolean
  reportValidity(): boolean
}
export declare class GrowInput extends GrowField {
  type: string
  autocomplete: string
  placeholder: string
  hint: string
  error: string
  readOnly: boolean
  min: string
  max: string
  step: string
  select(): void
  setCustomValidity(message: string): void
}
export declare class GrowSwitch extends GrowField {
  checked: boolean
}
export declare class GrowCheckbox extends GrowField {
  checked: boolean
}
export declare class GrowSlider extends GrowField {
  min: string
  max: string
  step: string
  valueAsNumber: number
}
export declare class GrowSegmented extends HTMLElement {
  value: string
  disabled: boolean
  readonly options: GrowOption[]
}
export declare class GrowOption extends HTMLElement {
  value: string
  disabled: boolean
}
export declare class GrowDialog extends DetailElement<{ close: { returnValue: string } }> {
  heading: string
  open: boolean
  readonly returnValue: string
  showModal(): void
  close(returnValue?: string): void
}
export declare class GrowToast extends HTMLElement {
  readonly open: boolean
  show(message: string, options?: Feedback): void
  hide(): void
}
export declare class GrowStack extends HTMLElement {}
export declare class GrowGrid extends HTMLElement {}
export declare class GrowCard extends HTMLElement {}
export declare class GrowBadge extends HTMLElement {}
export declare class GrowCode extends DetailElement<{ 'grow-copy': { code: string } }> {
  code: string
  copy(): Promise<boolean>
}
export declare class GrowIcon extends HTMLElement {
  static readonly names: readonly string[]
  static register(items: Readonly<Record<string, readonly [string, string?]>>): void
  name: string
  play(): void
  stop(): void
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-button': GrowButton
    'grow-input': GrowInput
    'grow-switch': GrowSwitch
    'grow-checkbox': GrowCheckbox
    'grow-slider': GrowSlider
    'grow-segmented': GrowSegmented
    'grow-option': GrowOption
    'grow-dialog': GrowDialog
    'grow-toast': GrowToast
    'grow-stack': GrowStack
    'grow-grid': GrowGrid
    'grow-card': GrowCard
    'grow-badge': GrowBadge
    'grow-code': GrowCode
    'grow-icon': GrowIcon
  }
}
