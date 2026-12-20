import { useMemo, useState } from 'react'
import type { AssistantMessage, Part } from '@renderer/lib/chat-messages'
import { turnFold, type FoldedShow, type TurnFold } from '../lib/turn-fold'

/** A finished reply's "Worked for …" fold: closed at first, opened by its line. */
export function useTurnFold(msg: AssistantMessage): {
  fold: TurnFold | null
  open: boolean
  toggle: () => void
  /** How part `i` shows now. */
  showPart: (i: number) => FoldedShow
  /** The text and media parts in view, so media shown only in folded text still shows. */
  shownParts: Part[]
} {
  const fold = useMemo(() => turnFold(msg), [msg])
  const [open, setOpen] = useState(false)
  const showPart = (i: number): FoldedShow => (!fold || open ? 'all' : (fold.show[i] ?? 'all'))
  const shownParts = useMemo(
    () => msg.parts.filter((_, i) => !fold || open || fold.show[i] !== 'none'),
    [msg.parts, fold, open]
  )
  return { fold, open, toggle: () => setOpen((o) => !o), showPart, shownParts }
}
