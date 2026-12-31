import { tokenSheet } from './palette.js'

export function ensureTokens() {
  if (document.getElementById('grow-ui-tokens')) return
  const style = document.createElement('style')
  style.id = 'grow-ui-tokens'
  style.textContent = tokenSheet()
  document.head.append(style)
}

export function define(name, component) {
  if (!globalThis.customElements) return component
  ensureTokens()
  const registered = customElements.get(name)
  if (registered) return registered
  customElements.define(name, component)
  return component
}

// A framework may have written properties while the element was undefined.
// Remove the own values and replay through the real setters, in dependency order.
export function upgradeProps(el, keys) {
  for (const key of keys) {
    if (!Object.hasOwn(el, key)) continue
    const value = el[key]
    if (Reflect.deleteProperty(el, key)) el[key] = value
  }
}

// A slotted element scrolls with its assigned slot's ancestors, even when
// the light DOM and the viewport belong to different shadow trees.
export const layoutParent = (el) => el.assignedSlot || el.parentElement || el.getRootNode().host

// Only static component templates belong here. Dynamic content uses textContent and slots.
const base = `
  :host{box-sizing:border-box;font-family:var(--grow-font,inherit);-webkit-tap-highlight-color:transparent}
  :host([hidden]),[hidden]{display:none!important}
  *,*::before,*::after{box-sizing:border-box}
  button,input,textarea,select{font:inherit;color:inherit;margin:0}
  :focus-visible,[data-input=key]:focus {outline:2px solid var(--grow-focus);outline-offset:3px}
  [data-input=pointer]:focus{outline:none}
  @media(forced-colors:active){svg[data-grow-icon]{color:inherit!important}}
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

// When a control stays focused, engines disagree on when :focus-visible
// switches modality. Do not blur it: keyboard users must keep their place.
export function focusByInput(control) {
  for (const [type, mode] of [
    ['pointerdown', 'pointer'],
    ['keydown', 'key'],
    ['blur', '']
  ])
    control.addEventListener(type, () =>
      mode && (mode === 'key' || control.matches(':focus'))
        ? (control.dataset.input = mode)
        : control.removeAttribute('data-input')
    )
}

export function emit(el, type, detail) {
  return el.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }))
}

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// WAAPI animations keep running when an OS media query changes. A live
// preference should also stop already-started feedback, including SVG strokes.
export function playMotion(element, keyframes, options) {
  const effect = element.animate(keyframes, options)
  const preference = matchMedia('(prefers-reduced-motion:reduce)')
  const stop = () => effect.cancel()
  const clean = () => preference.removeEventListener('change', stop)
  if (preference.matches) stop()
  else preference.addEventListener('change', stop)
  effect.finished.then(clean, clean)
  return effect
}

// Group bundles share the same document, even when loaded from different URLs.
// The optional i18n entry supplies the language observer and English strings.
const language = Symbol.for('grow-ui.i18n')
export function bindLanguage(el, refresh) {
  el[language]?.delete(el)
  if (!refresh) el[language] = null
  if (refresh) {
    const registry = (el.ownerDocument[language] ??= new Map())
    el[language] = registry
    registry.set(el, refresh)
    registry.observe?.(el)
  }
}
export function message(el, source, value) {
  const phrase = el.ownerDocument[language]?.text?.(el, source, value) ?? source
  return value === undefined ? phrase : phrase.replace('{}', () => value)
}
export const validation = (el, input) =>
  el.ownerDocument[language]?.error?.(el, input) || input.validationMessage
export const inheritedLocale = (el, fallback = 'zh-CN') =>
  el.ownerDocument[language]?.locale?.(el) || fallback
