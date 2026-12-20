// The pane's tab order: the person's own arrangement, with tabs that newly appear added
// at the end and tabs that are gone dropped.

/**
 * The order to show `keys` in: as arranged before, new ones last, except `first` (when given
 * and new), which leads the row.
 */
export function arrange(order: string[], keys: string[], first?: string): string[] {
  const present = new Set(keys)
  const kept = order.filter((k) => present.has(k))
  const added = keys.filter((k) => !kept.includes(k))
  const lead = added.filter((k) => k === first)
  return [...lead, ...kept, ...added.filter((k) => k !== first)]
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
