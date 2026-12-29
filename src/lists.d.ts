import type { DetailElement } from './events.js'

export interface GrowListEntry {
  label: string
  value?: string | number
  description?: string
  disabled?: boolean
}
export type GrowListItem = string | number | GrowListEntry
export interface GrowIndexGroup {
  label: string
  items: readonly GrowListItem[]
}
export interface GrowListRange {
  start: number
  end: number
}
export interface GrowListChange {
  index: number
  value: string
  label: string
  item: GrowListItem
  group: string
}

export declare class GrowScrollArea extends DetailElement<{ jump: { index: number; label: string } }> {
  height: number
  native: boolean
  readonly viewport: HTMLDivElement
  readonly markers: string[]
  readonly activeIndex: number
  jumpTo(index: number): boolean
  refresh(): void
}

declare class Options extends DetailElement<{
  change: GrowListChange
  jump: { index: number; label: string }
}> {
  readonly viewport: HTMLDivElement
  value: string
  height: number
  disabled: boolean
  readonly activeIndex: number
  readonly selectedIndex: number
  readonly selectedItem: GrowListItem | null
  focusIndex(index: number): boolean
}

export declare class GrowIndexList extends Options {
  groups: readonly GrowIndexGroup[]
  readonly currentGroup: string
  jumpTo(group: string | number): boolean
}

export declare class GrowVirtualList extends Options {
  items: readonly GrowListItem[]
  rowHeight: number
  overscan: number
  jump: boolean
  renderItem: ((item: GrowListItem, index: number) => string | number | Node) | undefined
  readonly visibleRange: GrowListRange
  readonly renderedRange: GrowListRange
  scrollToIndex(index: number, align?: 'start' | 'center' | 'end' | 'nearest'): boolean
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-scroll-area': GrowScrollArea
    'grow-index-list': GrowIndexList
    'grow-virtual-list': GrowVirtualList
  }
}
