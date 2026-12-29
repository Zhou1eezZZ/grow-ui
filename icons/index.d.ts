export interface GrowIconData<Name extends string = string> {
  readonly name: Name
  readonly paths: readonly [string] | readonly [string, string]
  readonly motion?: string
}
export interface IconStyle {
  size?: number
  stroke?: number
  corner?: 'round' | 'bevel' | 'sharp'
  accent?: string
}
export interface SVGOptions extends IconStyle {
  color?: string
  duotone?: boolean
  filled?: boolean
  label?: string
}
export declare function iconStyle(options?: IconStyle): Record<string, string>
export declare function toSVG(icon: GrowIconData, options?: SVGOptions): string
export interface GrowIconHandle {
  name: string
  play(): void
  stop(): void
}
export interface GrowIconsRegistry {
  readonly names: readonly string[]
  register(items: Readonly<Record<string, readonly [string, string?]>>): void
}
export declare function registerIcons(...icons: GrowIconData[]): GrowIconsRegistry | undefined
