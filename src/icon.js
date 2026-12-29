import { playMotion, define, mount, reduced } from './core.js'

// 24-unit optical grid. The second stroke is the growing tip, always optional.
const paths = {
  sprout: [
    'M12 21v-6C12 8 7 6 2 6c0 6 3 10 10 10M12 13C12 6 16 3 22 3c0 6-2.6 10-10 10',
    'm12 13 5.5-5.5M12 16l-5-5'
  ],
  arrow: ['M3 12h17', 'm13 5 7 7-7 7'],
  diagonal: ['M5 19 19 5', 'M6 5h13v13'],
  chevron: ['m9 5 7 7-7 7'],
  down: ['m5 9 7 7 7-7'],
  plus: ['M4 12h16', 'M12 4v16'],
  minus: ['M4 12h16'],
  close: ['M5 5l14 14M5 19 19 5'],
  menu: ['M3 7h18M3 17h18', 'M8 12h13'],
  search: ['M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0', 'm16 16 5 5'],
  check: ['m3.8 12.1 5.3 5.4L20.3 6.3'],
  copy: [
    'M7 9.5A2.5 2.5 0 0 1 9.5 7H17l4 4v7.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 7 18.5z',
    'M16 4.8V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h.8'
  ],
  code: ['m7 6-5 6 5 6m10-12 5 6-5 6', 'm14 3-4 18'],
  moon: ['M20.9 14.4A9 9 0 0 1 9.6 3.1a9 9 0 1 0 11.3 11.3Z', 'M17 3v5m-2.5-2.5h5'],
  sun: [
    'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    'M12 1.6V4m0 16v2.4M1.6 12H4m16 0h2.4M4.6 4.6l1.7 1.7m11.4 11.4 1.7 1.7m0-14.8-1.7 1.7M6.3 17.7l-1.7 1.7'
  ],
  system: ['M5 3.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z', 'M8 20.5h8M12 17v3'],
  replay: ['M3.9 9a8.5 8.5 0 1 1 .9 8.3', 'M3 3.5v6h6'],
  pause: ['M8 5v14M16 5v14'],
  play: ['M6.5 4.5q0-1 1-.5l12 7.3q1 .7 0 1.4L7.5 20q-1 .5-1-.5Z'],
  grid: ['M3 3h7v7H3zM3 14h7v7H3zM14 14h7v7h-7z', 'M17.5 2.3l4.2 4.2-4.2 4.2-4.2-4.2Z'],
  layers: ['M2.5 7.5 12 2.8l9.5 4.7L12 12.2Z', 'M2.5 12 12 16.7l9.5-4.7M2.5 16.5 12 21.2l9.5-4.7'],
  motion: ['M2 12h4l3-8 5 16 3-8h5', 'M19 5h.01'],
  spark: [
    'M9.7 4c.9 5.8 3.1 8 8.2 9-5.1 1-7.3 3.2-8.2 8.6C8.8 16.2 6.7 14 1.8 13c4.9-1 7-3.2 7.9-9Z',
    'M18.5 2v6M15.5 5h6'
  ],
  book: ['M12 6c-3-2-6-2.6-10-1.6v14.2c4-1 7-.4 10 1.6 3-2 6-2.6 10-1.6V4.4C18 3.4 15 4 12 6Z', 'M12 6v14'],
  heart: ['M12 20.5 4.1 13A5.6 5.6 0 0 1 12 5a5.6 5.6 0 0 1 7.9 8Z'],
  volume: ['M3 9h4l5-5v16l-5-5H3Z', 'M16 8.5q3 3.5 0 7M19 5.5q5 6.5 0 13'],
  bolt: ['M14 2 4 14h7l-1 8 10-12h-7Z'],
  cube: ['M12 2 21 7v10l-9 5-9-5V7Z', 'm3 7 9 5 9-5M12 12v10'],
  terminal: ['m4 6 6 6-6 6', 'M12 18h8'],
  download: ['M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3', 'M12 3v12m-5-5 5 5 5-5'],
  pointer: ['M18 20.5l-4.8-6.9L9 18 4 3l15.5 5.7-6.3 4.9'],
  sliders: [
    'M3 7h4m4 0h10M3 17h10m4 0h4',
    'M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0'
  ],
  toggle: ['M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6Z', 'M18.4 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0'],
  bell: ['M4 17c0-2 2-3 2-8a6 6 0 0 1 12 0c0 5 2 6 2 8H4Z', 'M10 20q2 2 4 0'],
  dots: ['M4 12h.1m7.9 0h.1m7.9 0h.1'],
  back: ['M20 12H4', 'm11 19-7-7 7-7']
}
export const iconNames = Object.freeze(Object.keys(paths))

const waiting = new Set()
export class GrowIcon extends HTMLElement {
  static get names() {
    return Object.freeze(Object.keys(paths))
  }
  static register(items) {
    for (const [name, lines] of Object.entries(items)) {
      if (!/^[a-z][a-z0-9-]*$/.test(name) || Object.hasOwn(paths, name)) continue
      if (
        !Array.isArray(lines) ||
        !lines.length ||
        lines.length > 2 ||
        lines.some((line) => typeof line !== 'string' || !line.trim())
      )
        throw new TypeError('Invalid icon paths for ' + name)
      paths[name] = lines.slice()
    }
    for (const icon of [...waiting]) if (Object.hasOwn(paths, icon.name)) icon.#update()
  }
  static observedAttributes = ['name', 'size', 'label', 'animated']
  #target
  #play = () => this.play()
  constructor() {
    super()
    mount(
      this,
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg>`,
      `
      :host{display:inline-flex;vertical-align:middle;flex-shrink:0;line-height:0}
      svg{display:block;overflow:visible;width:var(--grow-icon-size,1.25em);height:var(--grow-icon-size,1.25em)}
      :host([name="dots"]) svg{stroke-width:3}
      :host([filled]) path:first-child{fill:currentColor}
      :host([duotone]) path:last-child{stroke:var(--grow-secondary-active)}
    `
    )
  }
  get name() {
    return this.getAttribute('name') ?? ''
  }
  set name(v) {
    this.setAttribute('name', v)
  }
  connectedCallback() {
    this.#update()
  }
  attributeChangedCallback() {
    if (this.isConnected) this.#update()
  }
  disconnectedCallback() {
    waiting.delete(this)
    this.#target?.removeEventListener('pointerenter', this.#play)
    this.#target?.removeEventListener('focusin', this.#play)
  }
  #update() {
    const label = this.getAttribute('label')
    if (label) {
      this.setAttribute('aria-label', label)
      this.setAttribute('role', 'img')
      this.removeAttribute('aria-hidden')
    } else {
      this.removeAttribute('aria-label')
      this.removeAttribute('role')
      this.setAttribute('aria-hidden', 'true')
    }
    const size = Number(this.getAttribute('size'))
    const svg = this.shadowRoot.querySelector('svg')
    svg.style.width = svg.style.height = size > 0 ? size + 'px' : ''
    svg.querySelectorAll('path').forEach((p, i) => {
      p.setAttribute('d', Object.hasOwn(paths, this.name) ? paths[this.name][i] || '' : '')
    })
    this.disconnectedCallback()
    if (this.name && !Object.hasOwn(paths, this.name)) waiting.add(this)
    if (this.hasAttribute('animated')) {
      this.#target = this.closest('grow-button,grow-option') || this
      this.#target.addEventListener('pointerenter', this.#play)
      this.#target.addEventListener('focusin', this.#play)
    }
  }
  play() {
    if (reduced()) return
    this.shadowRoot.querySelectorAll('path').forEach((p, i) => {
      if (!p.getAttribute('d')) return
      p.getAnimations().forEach((a) => a.cancel())
      playMotion(
        p,
        [
          { strokeDasharray: '1', strokeDashoffset: '.72', opacity: 0.5 },
          { strokeDasharray: '1', strokeDashoffset: '0', opacity: 1 }
        ],
        { duration: 360, delay: i * 35, easing: 'cubic-bezier(.22,.8,.3,1)' }
      )
    })
  }
}
define('grow-icon', GrowIcon)
