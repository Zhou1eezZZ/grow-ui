/** Resolves only when the host supplies the relevant platform declarations. */
export type Native<K extends string> = typeof globalThis extends Record<K, { prototype: infer T }> ? T : never
export type MotionResult = 'finished' | 'cancelled'
export interface Lifetime {
  signal?: Native<'AbortSignal'>
}
export interface HostOptions extends Lifetime {
  /** Defaults to the current realm. null selects a headless host. */
  view?: Native<'Window'> | null
}
