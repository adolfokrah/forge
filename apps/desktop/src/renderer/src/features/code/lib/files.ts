import type { IconName } from '@renderer/lib/icons'
/** The icon for a file, from its name. */
export function fileIcon(name: string): IconName {
  if (/\.(t|j)sx?$/.test(name)) return 'file-code'
  if (name.endsWith('.json')) return 'json'
  if (/\.(png|jpe?g|gif|svg|webp|ico)$/.test(name)) return 'file-media'
  return 'file'
}

/** A file or folder's left padding in the tree (frames split-code: .tr, .l1, .l2). */
export function treeIndent(depth: number): number {
  return 8 + depth * 12
}
