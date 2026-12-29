import { check } from './paths/core.js'

// Trusted path arrays only. Keep control SVGs independent of the custom element,
// its registry and the gallery so an individual component imports only its art.
const strokes = (paths) => '<path d="' + paths.join('"/><path d="') + '"/>'

export function svg(paths, size = 20, part = '') {
  return `<svg data-grow-icon${part ? ' part="' + part + '"' : ''} width="${size}" height="${size}"
    viewBox="0 0 24 24" aria-hidden="true" focusable="false" pointer-events="none" fill="none"
    stroke="currentColor" stroke-width="var(--grow-icon-stroke,1.75)" stroke-miterlimit="2"
    stroke-linecap="var(--grow-icon-cap,round)" stroke-linejoin="var(--grow-icon-join,round)">${strokes(paths)}</svg>`
}

// Keep the SVG node during state changes so existing transforms and WAAPI
// animations are not interrupted. Only replace children if their count changes.
export function setIcon(node, paths) {
  if (node.childElementCount !== paths.length) node.innerHTML = strokes(paths)
  else paths.forEach((d, i) => node.children[i].setAttribute('d', d))
}

// Tiny strokes in the overflow menu need round caps even in bevel mode.
export const dotStroke = 'stroke-width:calc(var(--grow-icon-stroke,1.75)*1.65px);stroke-linecap:round'

// Only selected rows need nodes, including in long or virtualized lists.
export function checkmark(row, selected) {
  const mark = row.lastElementChild
  if (mark?.getAttribute('part') === 'check') {
    if (!selected) mark.remove()
  } else if (selected) row.insertAdjacentHTML('beforeend', svg(check, 18, 'check'))
}
