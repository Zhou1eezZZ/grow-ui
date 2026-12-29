import type { DetailElement } from './events.js'

declare class PickerControl<Events = {}> extends DetailElement<Events> {
  name: string
  label: string
  hint: string
  error: string
  disabled: boolean
  required: boolean
  readOnly: boolean
  value: string
  readonly form: HTMLFormElement | null
  readonly labels: NodeList
  readonly validity: ValidityState
  readonly validationMessage: string
  readonly willValidate: boolean
  checkValidity(): boolean
  reportValidity(): boolean
  setCustomValidity(message: string): void
}
export interface CalendarSelection {
  value: string
  start: string
  end: string
  days: number
  complete: boolean
}

export declare class GrowCalendar extends PickerControl<{
  input: CalendarSelection
  change: CalendarSelection
}> {
  min: string
  max: string
  step: string
  mode: 'single' | 'range'
  month: string
  firstDay: number
  locale: string
  readonly start: string
  readonly end: string
  readonly complete: boolean
  readonly days: number
  readonly view: 'days' | 'months' | 'years'
  today(): void
  showYears(): void
  showMonths(): void
  showDays(): void
  previousMonth(): void
  nextMonth(): void
  clear(): void
}

export interface RangeSelection {
  value: string
  low: number
  high: number
  values: [number, number]
}
export declare class GrowRange extends PickerControl<{ input: RangeSelection; change: RangeSelection }> {
  min: number
  max: number
  step: number
  prefix: string
  suffix: string
  low: number
  high: number
  values: [number, number]
}

export declare class GrowColorPicker extends PickerControl<{ 'grow-copy': { value: string; code: string } }> {
  get presets(): string[]
  set presets(value: string | readonly string[])
  copy(): Promise<boolean>
}

declare class TextPicker<Events = {}> extends PickerControl<Events> {
  placeholder: string
  autocomplete: string
  minLength: number
  maxLength: number
  pattern: string
  select(): void
}

export declare class GrowPassword extends TextPicker<{ 'grow-visibility': { visible: boolean } }> {
  visible: boolean
  strength: boolean
  readonly score: number
}
export interface CompletionOption {
  value: string
  label?: string
  description?: string
  disabled?: boolean
}
export declare class GrowAutocomplete extends TextPicker<{
  'grow-select': { value: string; option: CompletionOption }
  'grow-open': null
  'grow-close': null
}> {
  get options(): CompletionOption[]
  set options(value: string | readonly (string | CompletionOption)[])
  limit: number
  clearable: boolean
  open: boolean
  show(): void
  hide(): void
  clear(): void
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-calendar': GrowCalendar
    'grow-range': GrowRange
    'grow-color-picker': GrowColorPicker
    'grow-password': GrowPassword
    'grow-autocomplete': GrowAutocomplete
  }
}

export {}
