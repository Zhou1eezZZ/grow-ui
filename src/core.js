import { tokenSheet } from './palette.js'

export function ensureTokens() {
  if (document.getElementById('grow-ui-tokens')) return
  const style = document.createElement('style')
  style.id = 'grow-ui-tokens'
  style.textContent = tokenSheet()
  document.head.append(style)
}

export function define(name, component) {
  ensureTokens()
  if (!customElements.get(name)) customElements.define(name, component)
}

// Only static component templates belong here. Dynamic content uses textContent and slots.
const base = `
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible {outline:2px solid var(--grow-focus);outline-offset:3px}
  @media(prefers-reduced-motion:reduce){
    :host,*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
  }
`
const templates = new WeakMap()
export function mount(el, html, css = '') {
  const root = el.attachShadow({ mode: 'open' })
  let cached = templates.get(el.constructor)
  if (!cached || cached.html !== html || cached.css !== css) {
    const template = document.createElement('template')
    template.innerHTML = `<style>${base}${css}</style>${html}`
    cached = { html, css, template }
    templates.set(el.constructor, cached)
  }
  root.append(cached.template.content.cloneNode(true))
  return root
}

export function emit(el, type, detail) {
  return el.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }))
}

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
