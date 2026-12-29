import type { DetailElement } from './events.js'

declare class Flyout<Events = {}> extends DetailElement<Events & { 'grow-open': null; 'grow-close': null }> {
  disabled: boolean
  open: boolean
  show(focus?: boolean): void
  hide(restore?: boolean): void
}
export declare class GrowTooltip extends Flyout {}
export declare class GrowPopover extends Flyout {}
export declare class GrowPopconfirm extends Flyout<{ confirm: null; cancel: null }> {}
export interface InboxMessage {
  id?: string
  title: string
  message?: string
  action?: string
  read?: boolean
}
export declare class GrowInbox extends DetailElement<{
  action: { id: string; item: InboxMessage }
  dismiss: { id: string; item: InboxMessage }
  change: { id?: string; unread: number }
}> {
  expanded: boolean
  items: InboxMessage[]
  readonly unread: number
  add(message: InboxMessage): string
  dismiss(id: string): void
  markRead(id?: string): void
  clear(): void
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-tooltip': GrowTooltip
    'grow-popover': GrowPopover
    'grow-popconfirm': GrowPopconfirm
    'grow-inbox': GrowInbox
  }
}
