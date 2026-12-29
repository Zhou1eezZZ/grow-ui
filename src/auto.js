// Import table and literal module URLs are inserted at build time so bundlers
// can follow each optional entry without guessing a path at runtime.
const loaders = __GROW_LOADERS__
const mapping = __GROW_TAGS__
const selector = Object.keys(mapping).join(',')
const inflight = new Map()

export async function register(...names) {
  const groups = new Set()
  for (const name of names) {
    const tag = name.startsWith('grow-') ? name : 'grow-' + name
    if (!Object.hasOwn(mapping, tag)) throw new TypeError('Unknown grow-ui element: ' + tag)
    // The optional set also registers the base icon if it is not yet loaded.
    if (tag === 'grow-icon') groups.add('symbols')
    else if (!customElements.get(tag)) groups.add(mapping[tag])
  }
  await Promise.all(
    [...groups].map((key) => {
      if (!inflight.has(key))
        inflight.set(
          key,
          loaders[key]().catch((e) => {
            inflight.delete(key)
            throw e
          })
        )
      return inflight.get(key)
    })
  )
}
export async function scan(root = document) {
  const tags = new Set()
  const pending = []
  const add = (el) => {
    // Reuse an existing standalone icon. A subsequent name change can
    // still request the compatibility set.
    if (el.localName === 'grow-icon' && customElements.get(el.localName)?.names?.includes(el.name)) return
    tags.add(el.localName)
    if (!customElements.get(el.localName)) pending.push(el)
  }
  if (root.nodeType === 1 && Object.hasOwn(mapping, root.localName)) add(root)
  if (root.querySelectorAll) for (const el of root.querySelectorAll(selector)) add(el)
  await register(...tags)
  // A framework may assign a property before the definition arrives. Replay
  // only configurable data properties backed by a component setter. Per-control
  // upgrade hooks have already processed any inputs that depend on each other.
  for (const el of pending) {
    for (const key of Object.keys(el)) {
      if (key.startsWith('_')) continue
      const saved = Object.getOwnPropertyDescriptor(el, key)
      if (!saved?.configurable || !('value' in saved)) continue
      for (
        let proto = Object.getPrototypeOf(el);
        proto && proto !== HTMLElement.prototype;
        proto = Object.getPrototypeOf(proto)
      ) {
        const property = Object.getOwnPropertyDescriptor(proto, key)
        if (!property) continue
        if (property.set) {
          delete el[key]
          el[key] = saved.value
        }
        break
      }
    }
  }
}
export function watch(root = document) {
  const load = (node) =>
    scan(node).catch((error) => root.dispatchEvent(new CustomEvent('grow-load-error', { detail: { error } })))
  const observer = new MutationObserver((changes) => {
    for (const { addedNodes, attributeName, target } of changes) {
      if (attributeName && target.localName === 'grow-icon') load(target)
      for (const node of addedNodes) {
        if (node.nodeType === 1) load(node)
      }
    }
  })
  observer.observe(root, { subtree: true, childList: true, attributeFilter: ['name'] })
  load(root)
  return () => observer.disconnect()
}
export const stop = typeof document === 'undefined' ? () => {} : watch()
