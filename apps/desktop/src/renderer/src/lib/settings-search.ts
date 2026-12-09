/** Sections whose title or settings mention every word of the search. */
export function matchSections<T extends { title: string; terms: string }>(
  sections: T[],
  query: string
): T[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return sections
  return sections.filter((s) => {
    const text = `${s.title} ${s.terms}`.toLowerCase()
    return words.every((w) => text.includes(w))
  })
}
