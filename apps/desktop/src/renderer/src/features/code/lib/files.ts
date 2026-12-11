import type { FileChange } from '@shared/models'

/** The explorer's letter and tooltip for each kind of change, like VS Code's. */
export const BADGE: Record<FileChange['status'], { letter: string; title: string }> = {
  added: { letter: 'A', title: 'Added' },
  modified: { letter: 'M', title: 'Changed' },
  deleted: { letter: 'D', title: 'Deleted' }
}

/** The icon and colour class for a file, from its name. */
export function fileIcon(name: string): { icon: string; cls: string } {
  if (/\.(t|j)sx?$/.test(name)) return { icon: 'file-code', cls: 'fi-tsx' }
  if (name.endsWith('.json')) return { icon: 'json', cls: 'fi-json' }
  if (name.endsWith('.css')) return { icon: 'file', cls: 'fi-css' }
  if (name.endsWith('.html')) return { icon: 'file', cls: 'fi-html' }
  if (/\.(png|jpe?g|gif|svg|webp|ico)$/.test(name)) return { icon: 'file-media', cls: '' }
  return { icon: 'file', cls: '' }
}
