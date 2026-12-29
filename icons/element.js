// The standalone element does not touch the page, tokens or global registry
// until an icon is actually registered. All entry points share the same class.
export function iconElement() {
  const paths = new Map()
  const waiting = new Set()
  let template
  const markup = `<style>
    :host{display:inline-flex;vertical-align:middle;flex:none;line-height:0}
    :host([hidden]){display:none}
    svg{display:block;overflow:visible;width:var(--grow-icon-size,1.25em);height:var(--grow-icon-size,1.25em);
      stroke-width:var(--grow-icon-stroke,1.75);stroke-linecap:var(--grow-icon-cap,round);
      stroke-linejoin:var(--grow-icon-join,round);stroke-miterlimit:2}
    :host([name=dots]) svg{stroke-width:calc(var(--grow-icon-stroke,1.75) * 1.65px);stroke-linecap:round}
    :host([filled]) path:first-child{fill:currentColor}
    :host([duotone]) path+path{stroke:var(--grow-icon-accent,var(--grow-secondary-active,#5576ee))}
    @media(forced-colors:active){:host([duotone]) path+path{stroke:currentColor}}
  </style><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg>`
  return class GrowIcon extends HTMLElement {
    static get names() {
      return Object.freeze([...paths.keys()])
    }
    static register(items, motions) {
      for (const [name, lines] of Object.entries(items)) {
        if (!/^[a-z][a-z0-9-]*$/.test(name) || paths.has(name)) continue
        if (
          !Array.isArray(lines) ||
          !lines.length ||
          lines.length > 2 ||
          lines.some((d) => typeof d !== 'string' || !d.trim())
        )
          throw new TypeError('Invalid icon paths for ' + name)
        paths.set(name, [lines.slice(), motions?.[name]])
      }
      for (const el of waiting) if (paths.has(el.name)) el.#update()
    }
    static observedAttributes = ['name', 'size', 'label', 'animated']
    #svg
    #target
    #stop
    #tick = 0
    #play = () => this.play()
    constructor() {
      super()
      if (!template) {
        template = document.createElement('template')
        template.innerHTML = markup
      }
      const root = this.attachShadow({ mode: 'open' })
      root.append(template.content.cloneNode(true))
      this.#svg = root.lastElementChild
    }
    get name() {
      return this.getAttribute('name') || ''
    }
    set name(value) {
      this.setAttribute('name', value)
    }
    connectedCallback() {
      this.#update()
    }
    attributeChangedCallback() {
      if (this.isConnected) this.#update()
    }
    disconnectedCallback() {
      waiting.delete(this)
      this.stop()
      for (const event of ['pointerenter', 'focusin']) this.#target?.removeEventListener(event, this.#play)
      this.#target = null
    }
    #update() {
      this.disconnectedCallback()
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
      const svg = this.#svg
      svg.style.width = svg.style.height = size > 0 ? size + 'px' : ''
      const entry = paths.get(this.name)
      for (let i = 0; i < 2; i++) svg.children[i].setAttribute('d', entry?.[0][i] || '')
      if (this.name && !entry) waiting.add(this)
      if (this.hasAttribute('animated')) {
        this.#target = this.closest('grow-button,grow-option,button,a') || this
        for (const event of ['pointerenter', 'focusin']) this.#target.addEventListener(event, this.#play)
      }
    }
    stop() {
      this.#tick++
      this.#stop?.()
      this.#stop = undefined
    }
    play() {
      const entry = paths.get(this.name)
      if (!entry || !this.isConnected || matchMedia('(prefers-reduced-motion:reduce)').matches) return
      const tick = ++this.#tick
      import('./motion.js').then(
        ({ playIcon, defaults }) => {
          if (tick !== this.#tick) return
          this.#stop?.()
          this.#stop = playIcon(this.#svg, entry[1] || defaults?.[this.name])
        },
        () => this.dispatchEvent(new Event('grow-motion-error'))
      )
    }
  }
}

export function registerIcons(...icons) {
  if (typeof customElements === 'undefined') return
  if (!customElements.get('grow-icon')) customElements.define('grow-icon', iconElement())
  const Icon = customElements.get('grow-icon')
  const paths = Object.create(null),
    motions = Object.create(null)
  for (const { name, paths: lines, motion } of icons) {
    paths[name] = lines
    motions[name] = motion
  }
  Icon.register(paths, motions)
  return Icon
}
