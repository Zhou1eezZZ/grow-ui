// Capture the element's realm, so embedded documents keep their own policy.
export function policy(view) {
  const query = () => view?.matchMedia?.('(prefers-reduced-motion: reduce)')
  const doc = view?.document
  // In WebKit a live MediaQueryList can lag a fresh query until the next
  // frame. Read once per new action, then listen only while work is active.
  const blocked = () => Boolean(doc?.hidden || query()?.matches)
  function listen(stop) {
    const media = query()
    const changed = () => {
      if (blocked()) stop()
    }
    media?.addEventListener('change', changed)
    doc?.addEventListener('visibilitychange', changed)
    return () => {
      media?.removeEventListener('change', changed)
      doc?.removeEventListener('visibilitychange', changed)
    }
  }
  return { blocked, listen }
}

// Observe child lists only on the short chain of parents, crossing shadow
// boundaries. A same-document reparent in one task keeps the interaction.
export function onDetach(node, stop) {
  const doc = node.ownerDocument
  const Observer = doc.defaultView?.MutationObserver
  if (!Observer) return () => {}
  const observer = new Observer(() => {
    if (!node.isConnected || node.ownerDocument !== doc) stop()
    else observe()
  })
  function observe() {
    observer.disconnect()
    for (let p = node.parentNode; p; p = p.parentNode || p.host) observer.observe(p, { childList: true })
  }
  observe()
  return () => observer.disconnect()
}
