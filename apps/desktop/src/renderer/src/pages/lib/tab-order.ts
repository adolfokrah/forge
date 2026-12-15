// The pane's tab order: the person's own arrangement, with tabs that newly appear added
// at the end and tabs that are gone dropped.

/** The order to show `keys` in: as arranged before, new ones last. */
export function arrange(order: string[], keys: string[]): string[] {
  const present = new Set(keys)
  const kept = order.filter((k) => present.has(k))
  return [...kept, ...keys.filter((k) => !kept.includes(k))]
}

/** `order` with `moved` placed where `target` is (before it when moving left, after when right). */
export function moveTab(order: string[], moved: string, target: string): string[] {
  if (moved === target) return order
  const from = order.indexOf(moved)
  const to = order.indexOf(target)
  if (from < 0 || to < 0) return order
  const next = order.filter((k) => k !== moved)
  next.splice(to, 0, moved)
  return next
}
