// Positions are viewport coordinates, including inside nested scroll containers.
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

export function bounds(el) {
  const win = el.ownerDocument.defaultView
  const view = win.visualViewport
  const css = win.getComputedStyle(el)
  const width = view?.width || win.innerWidth
  const height = view?.height || win.innerHeight
  const left = (view?.offsetLeft || 0) + 16
  const top =
    (view?.offsetTop || 0) + 16 + Math.max(0, parseFloat(css.getPropertyValue('--grow-safe-top')) || 0)
  const bottom =
    (view?.offsetTop || 0) +
    height -
    16 -
    Math.max(0, parseFloat(css.getPropertyValue('--grow-safe-bottom')) || 0)
  return {
    left,
    right: left + width - 32,
    top,
    bottom,
    width: Math.max(1, width - 32),
    height: Math.max(1, bottom - top)
  }
}

// The submenu opens toward the available side. A diagonal path through an
// adjacent row should not immediately change the destination underneath it.
export function inAimTriangle(prev, current, parent, child) {
  if (!prev || !child || !parent) return false
  const dir = child.left >= (parent.left + parent.right) / 2 ? 1 : -1
  const edge = dir > 0 ? child.left : child.right
  const approach = (current.x - prev.x) * dir
  const distance = (edge - prev.x) * dir
  const corridor = clamp((parent.right - parent.left) * 0.43, 56, 90)
  if (approach <= 0 || distance <= 0 || approach > distance || (edge - current.x) * dir > corridor)
    return false
  const q = approach / distance
  const y0 = prev.y + (child.top - prev.y) * q
  const y1 = prev.y + (child.bottom - prev.y) * q
  return current.y >= Math.min(y0, y1) - 1 && current.y <= Math.max(y0, y1) + 1
}

export function basePlacement(anchor, area, w, h, rtl = false, preferTop = false) {
  const below = area.bottom - anchor.bottom - 8
  const above = anchor.top - area.top - 8
  const up = preferTop ? above >= h || above >= below : below < h && above > below
  const max = Math.max(1, Math.min(area.height, up ? above : below))
  const width = Math.min(w, area.width)
  const x = clamp(rtl ? anchor.right - width : anchor.left, area.left, area.right - width)
  const y = clamp(
    up ? anchor.top - 8 - Math.min(h, max) : anchor.bottom + 8,
    area.top,
    area.bottom - Math.min(h, max)
  )
  return { x, y, width, heightMax: max, up }
}

// A popover remains in the component's own shadow tree. The browser top layer
// lets it escape overflow:hidden ancestors without losing theme inheritance.
const active = Symbol.for('grow-ui.layer-stack')
function* ancestry(el) {
  for (let node = el; node; node = node.assignedSlot || node.parentNode || node.host) yield node
}
export function watchLayer(host, anchor, layer, layout, close, { passThrough = false } = {}) {
  const doc = host.ownerDocument
  const win = doc.defaultView
  const controller = new AbortController()
  const { signal } = controller
  let raf = 0
  const parents = new Set(ancestry(host))
  const chain = doc[active] ?? []
  if (!passThrough) {
    for (const old of chain.slice().reverse()) {
      if (!parents.has(old.host)) old.close(false)
    }
  }
  const item = { host, close, parents }
  chain.push(item)
  doc[active] = chain
  layer.hidden = false
  if (layer.showPopover && !layer.matches(':popover-open')) layer.showPopover()
  // A phone keyboard can cover the trigger while the user types into the
  // layer above it. Only retain that editor inside the former visible area.
  const initialBottom = bounds(host).bottom + 16
  const editingAboveAnchor = (rect, area) => {
    if (rect.top < area.bottom + 16 || rect.top >= initialBottom || !layer.matches(':focus-within'))
      return false
    let editor = doc.activeElement
    while (editor?.shadowRoot?.activeElement) editor = editor.shadowRoot.activeElement
    return editor?.matches('input, textarea, [contenteditable=true]')
  }
  const schedule = () => {
    if (raf) return
    raf = win.requestAnimationFrame(() => {
      raf = 0
      if (signal.aborted || !host.isConnected) return
      const r = anchor.getBoundingClientRect()
      const box = bounds(host)
      if (
        !r.width ||
        !r.height ||
        r.bottom <= box.top - 16 ||
        (r.top >= box.bottom + 16 && !editingAboveAnchor(r, box)) ||
        r.left >= box.right + 16 ||
        r.right <= box.left - 16
      )
        close(false)
      else layout()
    })
  }
  const outside = (e) => {
    if (!e.composedPath().includes(host)) close(false)
  }
  const escape = (e) => {
    if (chain.at(-1) === item && e.key === 'Escape' && !e.defaultPrevented && !e.isComposing) {
      e.preventDefault()
      e.stopPropagation()
      close(true)
    }
  }
  doc.addEventListener('pointerdown', outside, { capture: true, signal })
  doc.addEventListener('focusin', outside, { capture: true, signal })
  // Capture Escape before an outer native dialog gets the same dismissal.
  doc.addEventListener('keydown', escape, { capture: true, signal })
  // Scroll is not composed: a slotted trigger can move inside a *different*
  // shadow root while the document sees no scroll event at all.
  const follow = (e) => {
    if (!e.composedPath().includes(layer)) schedule()
  }
  for (const node of parents) {
    if (node === doc || node.nodeType === 11)
      node.addEventListener('scroll', follow, { capture: true, signal, passive: true })
  }
  win.addEventListener('resize', schedule, { signal })
  win.visualViewport?.addEventListener('resize', schedule, { signal })
  win.visualViewport?.addEventListener('scroll', schedule, { signal })
  const resize = new ResizeObserver(schedule)
  resize.observe(anchor)
  const clip = new IntersectionObserver(([entry]) => {
    if (
      !entry.isIntersecting &&
      !signal.aborted &&
      !editingAboveAnchor(entry.boundingClientRect, bounds(host))
    )
      close(false)
  })
  clip.observe(anchor)
  layout()
  return () => {
    controller.abort()
    resize.disconnect()
    clip.disconnect()
    win.cancelAnimationFrame(raf)
    const index = chain.indexOf(item)
    if (index >= 0) chain.splice(index, 1)
    for (const next of chain.slice().reverse()) {
      if (next.parents.has(host)) next.close(false)
    }
    if (!chain.length && doc[active] === chain) delete doc[active]
    if (layer.hidePopover && layer.matches(':popover-open')) layer.hidePopover()
    layer.hidden = true
  }
}

export const floatingCSS = `
  [popover]{position:fixed;inset:auto;margin:0;border:0;background:none;padding:0;color:var(--grow-fg);
    max-width:none;max-height:none;overflow:visible;font:inherit;z-index:1000;text-align:start}
  [part~=panel]{border:1px solid var(--grow-line);background:var(--grow-surface);color:var(--grow-fg);
    padding:6px;border-radius:16px;box-shadow:0 1px 3px #0510180e,0 12px 40px -6px #0003,
    inset 0 1px #ffffff0d;max-width:calc(100vw - 32px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;
    --sx:.96;--sy:.86;--dx:0px;--dy:-6px;transform-origin:top center}
  [data-side=top]{transform-origin:bottom center;--dy:6px}
  [data-side=left],[data-side=right]{--sx:.88;--sy:.98;--dy:0px}
  [data-side=left]{--dx:8px;transform-origin:center right}
  [data-side=right]{--dx:-8px;transform-origin:center left}
  @media(prefers-reduced-motion:no-preference){
    [part~=panel]{animation:appear .17s both,open .36s cubic-bezier(.2,1.45,.35,1) backwards}
  }
  @keyframes appear{from{opacity:0}to{opacity:1}}
  @keyframes open{from{transform:translate(var(--dx),var(--dy)) scale(var(--sx),var(--sy))}}
  @media(forced-colors:active){[part~=panel]{border-color:CanvasText}}
`
