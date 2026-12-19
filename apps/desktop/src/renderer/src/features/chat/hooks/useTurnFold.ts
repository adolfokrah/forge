import { useMemo, useState } from 'react'
import type { AssistantMessage } from '@renderer/lib/chat-messages'
import { turnFold, type FoldedShow, type TurnFold } from '../lib/turn-fold'

/** A finished reply's "Worked for …" fold: closed at first, opened by its line. */
export function useTurnFold(msg: AssistantMessage): {
  fold: TurnFold | null
  open: boolean
  toggle: () => void
  /** How part `i` shows now. */
  showPart: (i: number) => FoldedShow
} {
  const fold = useMemo(() => turnFold(msg), [msg])
  const [open, setOpen] = useState(false)
  const showPart = (i: number): FoldedShow => (!fold || open ? 'all' : (fold.show[i] ?? 'all'))
  return { fold, open, toggle: () => setOpen((o) => !o), showPart }
}
