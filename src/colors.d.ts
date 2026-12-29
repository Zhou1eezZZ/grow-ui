export type PaletteMode = 'light' | 'dark'
export type PaletteKey =
  | 'canvas'
  | 'surface'
  | 'soft'
  | 'fg'
  | 'muted'
  | 'line'
  | 'border'
  | 'accent'
  | 'on-accent'
  | 'active'
  | 'focus'
  | 'glow'
  | 'secondary'
  | 'on-secondary'
  | 'secondary-active'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
export type PaletteColors = Record<PaletteKey, string>
export type GrowPalette = Record<PaletteMode, PaletteColors>
export interface PaletteOptions {
  primary: string
  secondary?: string
  neutral?: string
  success?: string
  warning?: string
  danger?: string
  info?: string
  light?: Partial<PaletteColors>
  dark?: Partial<PaletteColors>
}
export interface PalettePreset {
  readonly id: string
  readonly name: string
  readonly primary: string
  readonly secondary: string
}
export interface PaletteIssue {
  mode: PaletteMode
  foreground: PaletteKey
  background: PaletteKey
  ratio: number
  minimum: number
}
export type PaletteInput = string | PaletteOptions | GrowPalette
export declare const palettePresets: readonly PalettePreset[]
export declare const paletteKeys: readonly PaletteKey[]
export declare function normalizeColor(value: string): string
export declare function suggestSecondary(primary: string): string
export declare function contrastRatio(colorA: string, colorB: string): number
export declare function createPalette(primary: string, options?: Omit<PaletteOptions, 'primary'>): GrowPalette
export declare function createPalette(options: PaletteOptions): GrowPalette
export declare function checkPalette(input: PaletteInput): PaletteIssue[]
export declare function applyPalette(input: PaletteInput, target?: HTMLElement): GrowPalette
export declare function resetPalette(target?: HTMLElement): void
export declare function paletteCSS(input: PaletteInput, mode?: PaletteMode | 'system'): string
