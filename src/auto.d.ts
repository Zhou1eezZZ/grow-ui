import type {} from './all.js'
export declare function register(...names: string[]): Promise<void>
export declare function scan(root?: Document | Element | ShadowRoot): Promise<void>
export declare function watch(root?: Document | Element | ShadowRoot): () => void
export declare const stop: () => void
