import type { DetailElement } from './events.js'

export type AppbarIcon =
  | 'back'
  | 'plus'
  | 'close'
  | 'more'
  | 'delete'
  | 'done'
  | 'edit'
  | 'camera'
  | 'photo'
  | 'link'
  | 'copy'
  | 'message'
  | 'save'
  | 'download'
  | 'scan'
export interface AppbarAction {
  value: string
  label: string
  icon?: AppbarIcon
  disabled?: boolean
}
export type AppbarActionDetail = AppbarAction & { index: number }
export type KeypadCommand =
  '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'backspace' | 'clear' | 'done'
export type KeypadValue = { value: string; valueAsNumber: number }

export declare class GrowNavBar extends DetailElement<{ back: null }> {
  heading: string
  label: string
  back: boolean
  disabled: boolean
  sticky: boolean
  safe: boolean
  requestBack(): boolean
}

declare class ActionList<Events> extends DetailElement<Events & { action: AppbarActionDetail }> {
  get actions(): AppbarAction[]
  set actions(value: readonly AppbarAction[] | string)
  label: string
  open: boolean
  disabled: boolean
  show(): void
}
export declare class GrowFab extends ActionList<{ activate: null; toggle: { open: boolean } }> {
  inline: boolean
  close(): void
  toggle(): void
}
export declare class GrowShareSheet extends ActionList<{
  cancel: null
  close: { returnValue: string }
  'grow-open': null
}> {
  heading: string
  readonly returnValue: string
  showModal(): void
  close(value?: string): void
}

export declare class GrowKeypad extends DetailElement<{
  input: KeypadValue
  change: KeypadValue
  done: KeypadValue
}> {
  label: string
  name: string
  value: string
  valueAsNumber: number
  min: number
  max: number | null
  precision: number
  prefix: string
  suffix: string
  doneLabel: string
  required: boolean
  disabled: boolean
  hint: string
  error: string
  readonly form: HTMLFormElement | null
  readonly labels: NodeList
  readonly validity: ValidityState
  readonly validationMessage: string
  readonly willValidate: boolean
  checkValidity(): boolean
  reportValidity(): boolean
  setCustomValidity(message: string): void
  press(key: KeypadCommand): boolean
  clear(): void
  done(): boolean
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-nav-bar': GrowNavBar
    'grow-fab': GrowFab
    'grow-share-sheet': GrowShareSheet
    'grow-keypad': GrowKeypad
  }
}
export {}
