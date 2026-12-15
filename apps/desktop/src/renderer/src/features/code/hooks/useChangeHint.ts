import type { ChangeBase, FileChange } from '@shared/models'
import { changeMarkers } from '@renderer/lib/line-diff'
import { changeHint } from '../lib/code-text'
import type { OpenFile } from './useOpenFiles'

/** The editor bar's hint: who changed the open file and which lines, or null. */
export function useChangeHint(
  current: OpenFile | null,
  status: FileChange['status'] | undefined,
  compareWith: { text: string | null } | null,
  base: ChangeBase
): string | null {
  if (!current || !status || !compareWith) return null
  return changeHint(changeMarkers(compareWith.text, current.value), base)
}
