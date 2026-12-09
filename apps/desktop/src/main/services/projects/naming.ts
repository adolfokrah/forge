// Turns "A landing page for a coffee subscription called Brewline" into a
// readable project name and a safe folder name.

const STOP = new Set(
  'a an the for of to and with my our me i we build make create please site website app page landing called named some that this'.split(
    ' '
  )
)

export function nameFromPrompt(prompt: string): string {
  const called = prompt.match(/\b(?:called|named)\s+["“']?([A-Z][\w-]*(?:\s+[A-Z][\w-]*)?)/)
  if (called) return called[1]
  const words = prompt
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w.toLowerCase()))
    .slice(0, 3)
  if (!words.length) return 'New site'
  return words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 40) || 'site'
  )
}

/** Adds -2, -3… until the slug is not taken. */
export function uniqueSlug(slug: string, taken: Set<string>): string {
  if (!taken.has(slug)) return slug
  let n = 2
  while (taken.has(`${slug}-${n}`)) n++
  return `${slug}-${n}`
}
