import type { DetailElement } from './events.js'

export interface GrowSidebarItem {
  value: string
  label: string
  icon?: string
  group?: string
  disabled?: boolean
}

export declare class GrowSidebar extends DetailElement<{
  change: { value: string; previousValue: string }
  collapse: { collapsed: boolean }
  'detail-close': null
}> {
  items: GrowSidebarItem[]
  label: string
  value: string
  variant: 'divided' | 'floating' | 'inset'
  menu: 'drawer' | 'full'
  collapsed: boolean
  detailOpen: boolean
  detailLabel: string
  breakpoint: number
  minMain: number
  readonly folded: boolean
  readonly narrow: boolean
  readonly detailOverlay: boolean
  readonly menuOpen: boolean
  openMenu(): void
  closeMenu(): void
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-sidebar': GrowSidebar
  }
}
