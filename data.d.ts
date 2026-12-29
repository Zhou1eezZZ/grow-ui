import type { DetailElement } from './events.js'

export type GrowDataRow = Record<string, unknown>
export interface GrowTableColumn {
  key: string
  label?: string
  type?: 'text' | 'number'
  numeric?: boolean
  align?: 'start' | 'center' | 'end'
  width?: number
  sortable?: boolean
  format?: (value: unknown, row: GrowDataRow) => string | number
}
export type GrowSortOrder = 'asc' | 'desc'
export interface GrowSelection {
  selectedKeys: string[]
  selectedRows: GrowDataRow[]
}

export declare class GrowTable extends DetailElement<{
  sort: { key: string; order: GrowSortOrder }
  change: GrowSelection
}> {
  columns: readonly GrowTableColumn[]
  rows: readonly GrowDataRow[]
  rowKey: string
  loading: boolean
  selectable: boolean
  get selectedKeys(): string[]
  set selectedKeys(keys: readonly (string | number)[])
  readonly selectedRows: GrowDataRow[]
  readonly sortedRows: GrowDataRow[]
  sortKey: string
  sortOrder: GrowSortOrder | null
  sortBy(key: string | null, order?: GrowSortOrder): void
  clearSelection(): void
}

export interface GrowDescriptionItem {
  label: string
  value: string | number | boolean | null
  span?: number
}

export declare class GrowDescriptions extends HTMLElement {
  items: readonly GrowDescriptionItem[]
  columns: number
  divided: boolean
}

export interface GrowTimelineItem {
  title: string
  description?: string
  time?: string
  datetime?: string
}

export declare class GrowTimeline extends HTMLElement {
  items: readonly GrowTimelineItem[]
  current: number
  reverse: boolean
}

export declare class GrowStatistic extends HTMLElement {
  label: string
  value: number | null
  digits: number
  locale: string
  prefix: string
  unit: string
  suffix: string
  compact: boolean
  change: number | null
  inverse: boolean
  readonly formatted: string
}

export declare class GrowWaterfall extends HTMLElement {
  columns: number
  gap: number
  minWidth: number
  readonly columnCount: number
  layout(): void
}

export declare class GrowHighlight extends HTMLElement {
  text: string
  get keywords(): string[]
  set keywords(value: string | readonly string[])
  caseSensitive: boolean
  readonly count: number
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-table': GrowTable
    'grow-descriptions': GrowDescriptions
    'grow-timeline': GrowTimeline
    'grow-statistic': GrowStatistic
    'grow-waterfall': GrowWaterfall
    'grow-highlight': GrowHighlight
  }
}
