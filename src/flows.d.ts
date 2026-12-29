import type { DetailElement } from './events.js'
export interface FormIssue {
  field: HTMLElement
  label: string
  message: string
}
export declare class GrowFormSummary extends DetailElement<{ 'grow-errors': { issues: FormIssue[] } }> {
  heading: string
  htmlFor: string
  always: boolean
  readonly form: HTMLFormElement | null
  readonly issues: FormIssue[]
  show(): number
  clear(): void
  refresh(): number
  focusInvalid(index?: number): boolean
}
export interface UploadItem {
  id: number
  file: File
  state: 'queued' | 'uploading' | 'done' | 'failed' | 'cancelled'
  progress: number
  result?: unknown
  error?: string
}
export interface UploadContext {
  id: number
  signal: AbortSignal
  progress: (fraction: number) => void
}
export type UploadHandler = (file: File, options: UploadContext) => Promise<unknown>
export declare class GrowUploader extends DetailElement<{
  'grow-upload': UploadItem
  'grow-queue-change': { reason: 'add' | 'remove' | 'retry' | 'clear'; ids: number[]; items: UploadItem[] }
  'grow-reject': { file: File; reason: 'type' | 'size' | 'limit' }
}> {
  label: string
  disabled: boolean
  multiple: boolean
  accept: string
  auto: boolean
  limit: number
  concurrency: number
  maxBytes: number
  upload: UploadHandler | null | undefined
  readonly items: UploadItem[]
  add(files: Iterable<File> | ArrayLike<File>): number[]
  start(): void
  cancel(id: number): boolean
  retry(id: number): boolean
  removeFile(id: number): boolean
  clear(): void
}
export declare class GrowHoldConfirm extends DetailElement<{ confirm: { via: 'hold' | 'activate' } }> {
  label: string
  disabled: boolean
  duration: number
  readonly confirmed: boolean
  cancel(): void
  reset(): void
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-form-summary': GrowFormSummary
    'grow-uploader': GrowUploader
    'grow-hold-confirm': GrowHoldConfirm
  }
}
