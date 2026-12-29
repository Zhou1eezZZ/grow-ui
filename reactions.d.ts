import type { DetailElement } from './events.js'

import type {} from './symbols.js'

export interface GrowReaction {
  label: string
  icon?: string
  value?: string
  count?: number
  selected?: boolean
  disabled?: boolean
}
export interface GrowReactionChange {
  value: string
  selected: boolean
  values: string[]
  items: Required<GrowReaction>[]
}
export declare class GrowReactions extends DetailElement<{
  beforechange: GrowReactionChange
  input: GrowReactionChange
  change: GrowReactionChange
}> {
  get items(): Required<GrowReaction>[]
  set items(value: readonly GrowReaction[])
  value: string
  values: string[]
  multiple: boolean
  disabled: boolean
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-reactions': GrowReactions
  }
}
