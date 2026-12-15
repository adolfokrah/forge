/** The colours a project's letter tile can take, as in the design (white, brand, grey, dark). */
export type TileTone = 'paper' | 'brand' | 'muted' | 'ink'

const TONES: TileTone[] = ['paper', 'brand', 'muted', 'ink']

/**
 * A project's tile: the first letter or digit of its name, and a colour picked from its id
 * so the same project always looks the same.
 */
export function projectTile(id: string, name: string): { letter: string; tone: TileTone } {
  const letter = (name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase()
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return { letter, tone: TONES[hash % TONES.length] }
}
