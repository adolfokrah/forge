// A saved version's commit title and note from the AI's own summary of what it changed,
// never the person's message (GitHub shows commit titles to everyone who reads the repo).

const MAX = 72

/** The summary as plain text: no preview cards, markdown marks or empty lines. */
function plain(summary: string): string[] {
  return summary
    .split('\n')
    .filter((l) => !/^\s*\[preview:[^\]]*\]\s*$/.test(l))
    .map((l) =>
      l
        .replace(/^\s*(#{1,6}\s+|[-*+]\s+|\d+\.\s+|>\s*)/, '')
        .replace(/\*\*|__|`/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .trim()
    )
    .filter(Boolean)
}

/** A short commit title: the summary's first sentence, without its full stop. */
export function versionTitle(summary: string | null | undefined): string {
  const first = plain(summary ?? '')[0]
  if (!first) return 'Changes'
  const sentence = (first.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? first).replace(/[.!]$/, '').trim()
  if (sentence.length <= MAX) return sentence
  const cut = sentence.slice(0, MAX - 1)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 40)).trim()}…`
}

/** The commit note: the whole summary as plain text, or nothing. */
export function versionNote(summary: string | null | undefined): string | null {
  const lines = plain(summary ?? '')
  return lines.length ? lines.join('\n') : null
}
