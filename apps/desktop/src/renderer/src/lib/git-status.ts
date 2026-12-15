// Git's standard colours for a file's change (VS Code): added green, modified amber,
// deleted red. Two status vocabularies reach the UI: the Code tab's (added / modified /
// deleted) and History's (added / changed / removed).

/** A file's change, whichever vocabulary it came in. */
export type GitStatus = 'added' | 'modified' | 'deleted' | 'changed' | 'removed'

const KIND: Record<GitStatus, 'added' | 'modified' | 'deleted'> = {
  added: 'added',
  modified: 'modified',
  changed: 'modified',
  deleted: 'deleted',
  removed: 'deleted'
}

/** The dot beside a changed file: its git colour as a background class. */
export function gitDotClass(status: GitStatus): string {
  const k = KIND[status]
  return k === 'added'
    ? 'bg-git-added-fg'
    : k === 'deleted'
      ? 'bg-git-deleted-fg'
      : 'bg-git-modified-fg'
}

/** A changed file's name, coloured the way git tools colour it. */
export function gitTextClass(status: GitStatus): string {
  const k = KIND[status]
  return k === 'added'
    ? 'text-git-added-fg'
    : k === 'deleted'
      ? 'text-git-deleted-fg'
      : 'text-git-modified-fg'
}

/** The letter git tools show for it: A, M or D. */
export function gitLetter(status: GitStatus): 'A' | 'M' | 'D' {
  const k = KIND[status]
  return k === 'added' ? 'A' : k === 'deleted' ? 'D' : 'M'
}
