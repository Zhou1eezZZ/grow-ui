export declare class GrowGlowCard extends HTMLElement {
  tone: 'theme' | 'tide' | 'dusk' | 'ember' | 'dawn' | 'ice' | 'grove'
  active: boolean
  paused: boolean
  intensity: number
}
declare global {
  interface HTMLElementTagNameMap {
    'grow-glow-card': GrowGlowCard
  }
}
