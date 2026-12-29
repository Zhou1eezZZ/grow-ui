import type {} from './pickers.js'
import type { DetailElement } from './events.js'

declare class FormField<Events = {}> extends DetailElement<Events> {
  name: string
  value: string
  label: string
  hint: string
  error: string
  disabled: boolean
  required: boolean
  readonly form: HTMLFormElement | null
  readonly labels: NodeList
  readonly validity: ValidityState
  readonly validationMessage: string
  readonly willValidate: boolean
  checkValidity(): boolean
  reportValidity(): boolean
  setCustomValidity(message: string): void
}

declare class Editable<Events = {}> extends FormField<Events> {
  readOnly: boolean
}

declare class TextField<Events = {}> extends Editable<Events> {
  placeholder: string
  autocomplete: string
  minLength: number
  maxLength: number
  select(): void
}

export declare class GrowTextarea extends TextField {
  rows: number
  maxRows: number
  autosize: boolean
  count: boolean
}

export declare class GrowRadio extends HTMLElement {
  label: string
  value: string
  checked: boolean
  disabled: boolean
}

export declare class GrowRadioGroup extends FormField {
  row: boolean
  readonly options: GrowRadio[]
}

declare class Numeric extends Editable {
  min: string
  max: string
  step: string
  valueAsNumber: number
  stepUp(count?: number): void
  stepDown(count?: number): void
}

export declare class GrowStepper extends Numeric {}

export declare class GrowRating extends Editable {
  valueAsNumber: number
  max: number
  clearable: boolean
}

export declare class GrowPinInput extends Editable<{ 'grow-complete': null }> {
  length: number
  mask: boolean
  select(): void
  clear(): void
}

export declare class GrowTagInput extends Editable {
  max: number
  placeholder: string
  values: string[]
  addTag(value: string): boolean
  removeTag(value: string): boolean
  clear(): void
}

export declare class GrowSearch extends TextField<{ search: { value: string }; clear: null }> {
  clear(): void
  search(): void
}

declare class Picker extends Numeric {
  autocomplete: string
  valueAsDate: Date | null
  showPicker(): void
}

export declare class GrowDatePicker extends Picker {
  placeholder: string
  locale: string
  firstDay: number
  open: boolean
  mode: 'single' | 'range'
  readonly start: string
  readonly end: string
  readonly complete: boolean
  readonly days: number
  hidePicker(restoreFocus?: boolean): void
}
export declare class GrowTimePicker extends Picker {}

export declare class GrowFilePicker extends FormField {
  accept: string
  multiple: boolean
  preview: boolean
  get files(): FileList
  set files(files: FileList | readonly File[])
  clear(): void
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-textarea': GrowTextarea
    'grow-radio-group': GrowRadioGroup
    'grow-radio': GrowRadio
    'grow-stepper': GrowStepper
    'grow-rating': GrowRating
    'grow-pin-input': GrowPinInput
    'grow-tag-input': GrowTagInput
    'grow-search': GrowSearch
    'grow-date-picker': GrowDatePicker
    'grow-time-picker': GrowTimePicker
    'grow-file-picker': GrowFilePicker
  }
}

export {}
