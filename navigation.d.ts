import type { DetailElement } from './events.js'

export declare class GrowTab extends HTMLElement {
  label: string
  value: string
  disabled: boolean
  readonly selected: boolean
}

export declare class GrowTabs extends DetailElement<{ change: { value: string; previousValue: string } }> {
  value: string
  manual: boolean
  vertical: boolean
  disabled: boolean
  readonly tabs: GrowTab[]
  readonly selectedTab: GrowTab | null
}

export declare class GrowDisclosure extends DetailElement<{ toggle: { open: boolean } }> {
  label: string
  open: boolean
  disabled: boolean
}

export declare class GrowAccordion extends DetailElement<{
  change: { item: GrowDisclosure; open: boolean }
}> {
  multiple: boolean
  readonly items: GrowDisclosure[]
  collapseAll(): void
}

export declare class GrowBreadcrumb extends HTMLElement {}

export interface GrowPageChange {
  page: number
  pageSize: number
  total: number | null
  from: number | null
  to: number | null
}

export declare class GrowPagination
  extends DetailElement<{ change: GrowPageChange }>
  implements GrowPageChange
{
  page: number
  pageSize: number
  total: number | null
  readonly pageCount: number | null
  readonly from: number | null
  readonly to: number | null
  compact: boolean
  disabled: boolean
  hasMore: boolean
}

export declare class GrowSteps extends HTMLElement {
  current: number
  complete: boolean
  error: boolean
  vertical: boolean
}

export interface GrowTreeItem {
  value: string
  label?: string
  expanded?: boolean
  disabled?: boolean
  children?: readonly GrowTreeItem[]
}

export declare class GrowTree extends DetailElement<{
  change: { value: string; previousValue: string }
  toggle: { value: string; expanded: boolean }
}> {
  items: readonly GrowTreeItem[]
  value: string
  readonly expandedValues: string[]
  toggle(value: string, expand?: boolean): boolean
}

export declare class GrowDivider extends HTMLElement {
  vertical: boolean
  decorative: boolean
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-tabs': GrowTabs
    'grow-tab': GrowTab
    'grow-accordion': GrowAccordion
    'grow-disclosure': GrowDisclosure
    'grow-breadcrumb': GrowBreadcrumb
    'grow-pagination': GrowPagination
    'grow-steps': GrowSteps
    'grow-tree': GrowTree
    'grow-divider': GrowDivider
  }
}
