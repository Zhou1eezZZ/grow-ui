import type { DetailElement } from './events.js'

export declare class GrowEllipsis extends DetailElement<{ toggle: { expanded: boolean } }> {
  text: string
  mode: 'start' | 'middle' | 'end'
  tail: number
  expanded: boolean
  readonly overflow: boolean
  readonly displayText: string
  refresh(): void
}

export declare class GrowCopy extends DetailElement<{
  'grow-copy': { length: number }
  'copy-error': { reason: 'empty' | 'clipboard' }
}> {
  value: string
  htmlFor: string
  label: string
  disabled: boolean
  readonly state: 'idle' | 'copying' | 'copied' | 'empty' | 'fallback'
  copy(): Promise<boolean>
}

declare class Reader<Events = {}> extends DetailElement<Events> {
  get target(): string | HTMLElement
  set target(value: string | HTMLElement | null)
  article: string
  offset: number
  readonly viewport: Element | null
  refresh(): void
}

export declare class GrowReadingProgress extends Reader {
  readonly value: number
  readonly ratio: number
  showValue: boolean
}

export declare class GrowAnchor extends Reader<{ jump: { id: string; label: string } }> {
  vertical: boolean
  readonly currentId: string
  readonly headings: { id: string; label: string }[]
  readonly canGoBack: boolean
  goTo(id: string): boolean
  back(): boolean
}

declare global {
  interface HTMLElementTagNameMap {
    'grow-ellipsis': GrowEllipsis
    'grow-copy': GrowCopy
    'grow-reading-progress': GrowReadingProgress
    'grow-anchor': GrowAnchor
  }
}
