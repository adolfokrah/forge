export type DiffRow =
  | { kind: 'hunk'; text: string }
  | { kind: 'add' | 'del' | 'ctx'; text: string; oldLine: number | null; newLine: number | null }

/** Turns `git show` unified diff output into rows with old and new line numbers. */
export function parseDiff(text: string): DiffRow[] {
  const rows: DiffRow[] = []
  let oldLine = 0
  let newLine = 0
  let inHunk = false
  for (const line of text.split('\n')) {
    const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/)
    if (hunk) {
      oldLine = Number(hunk[1])
      newLine = Number(hunk[2])
      inHunk = true
      rows.push({ kind: 'hunk', text: line })
      continue
    }
    if (!inHunk || line.startsWith('\\')) continue
    if (line.startsWith('+'))
      rows.push({ kind: 'add', text: line.slice(1), oldLine: null, newLine: newLine++ })
    else if (line.startsWith('-'))
      rows.push({ kind: 'del', text: line.slice(1), oldLine: oldLine++, newLine: null })
    else if (line.startsWith(' '))
      rows.push({ kind: 'ctx', text: line.slice(1), oldLine: oldLine++, newLine: newLine++ })
    else if (line.startsWith('diff --git')) inHunk = false
  }
  return rows
}
