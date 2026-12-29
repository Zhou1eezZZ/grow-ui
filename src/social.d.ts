import type { DetailElement } from './events.js'

export type GrowImageState = 'empty' | 'loading' | 'ready' | 'error'

export declare class GrowAvatar extends DetailElement<{ load: { src: string }; error: { src: string } }> {
  name: string
  src: string
  color: '' | 'mint' | 'blue' | 'peach' | 'lilac'
  status: '' | 'online' | 'away' | 'busy' | 'offline'
  readonly state: GrowImageState
  size: number
  square: boolean
  decorative: boolean
}

export declare class GrowAvatarGroup extends DetailElement<{
  toggle: { expanded: boolean; hiddenCount: number }
}> {
  label: string
  max: number
  size: number
  expanded: boolean
  readonly hiddenCount: number
  readonly avatars: GrowAvatar[]
}

export declare class GrowFavorite extends DetailElement<{
  change: { checked: boolean; count: number | null }
}> {
  label: string
  icon: '' | 'heart' | 'bookmark'
  count: number | null
  checked: boolean
  disabled: boolean
}

export declare class GrowChip extends DetailElement<{ change: { value: string; selected: boolean } }> {
  value: string
  selectable: boolean
  selected: boolean
  removable: boolean
  disabled: boolean
  requestRemove(): boolean
}

export declare class GrowChatBubble extends DetailElement<{ retry: null }> {
  mine: boolean
  disabled: boolean
  name: string
  time: string
  position: '' | 'single' | 'first' | 'middle' | 'last'
  status: '' | 'sending' | 'sent' | 'read' | 'failed'
  animated: boolean
}

export declare class GrowTyping extends HTMLElement {
  label: string
  paused: boolean
  dots: boolean
}

export declare class GrowReadMore extends DetailElement<{ toggle: { expanded: boolean } }> {
  lines: number
  readonly collapsible: boolean
  expanded: boolean
}

export declare class GrowImage extends DetailElement<{
  load: { src: string }
  error: { src: string }
  retry: { src: string }
}> {
  src: string
  alt: string
  ratio: string
  fit: '' | 'cover' | 'contain'
  loading: '' | 'lazy' | 'eager'
  readonly state: GrowImageState
  retry(): boolean
}

export declare class GrowCell extends HTMLElement {
  label: string
  description: string
  value: string
  href: string
  button: boolean
  disabled: boolean
}

export type NumberEffect = 'auto' | 'count' | 'roll' | 'slide' | 'pop' | 'morph' | 'flip' | 'none'

export declare class GrowNumber extends HTMLElement {
  effect: NumberEffect
  value: number
  locale: string
  digits: number
  compact: boolean
  duration: number
  minDigits: number
  quiet: boolean
  readonly formatted: string
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-avatar': GrowAvatar
    'grow-avatar-group': GrowAvatarGroup
    'grow-favorite': GrowFavorite
    'grow-chip': GrowChip
    'grow-chat-bubble': GrowChatBubble
    'grow-typing': GrowTyping
    'grow-read-more': GrowReadMore
    'grow-image': GrowImage
    'grow-cell': GrowCell
    'grow-number': GrowNumber
  }
}
