/** A file or folder's left padding in the tree (frames split-code: .tr, .l1, .l2). */
export function treeIndent(depth: number): number {
  return 8 + depth * 12
}
