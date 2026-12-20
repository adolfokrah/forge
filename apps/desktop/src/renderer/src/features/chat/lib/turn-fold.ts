import type { AssistantMessage, Part } from '@renderer/lib/chat-messages'
import { splitConnectorMarkers } from '@renderer/features/connectors/lib/chat-markers'
import { isFileEdit } from './steps'
import { elapsed } from './reply'

// A finished reply folds its work (steps, thinking, to-dos, earlier words, answered
// questions) under one "Worked for 1m 05s" line, as T3 Code and Orca do. What the
// person needs stays in view: the final answer, cards, media and the changed files.

/** How a part of a folded reply shows: in full, only its changed files, or not at all. */
export type FoldedShow = 'all' | 'edits' | 'none'

export interface TurnFold {
  /** The line's words: "Worked for 1m 05s", "Stopped after 12s", "Failed after 3s". */
  label: string
  /** For each part, how it shows while the fold is closed. */
  show: FoldedShow[]
}

/** Whether a reply is still showing work rather than words (anything but text and media). */
function isWork(p: Part): boolean {
  return p.kind !== 'text' && p.kind !== 'media'
}

/** Whether text holds a card line ([preview:/], [connect:…]…), read as the chat reads it. */
function hasCard(text: string): boolean {
  return splitConnectorMarkers(text).some((seg) => !('text' in seg))
}

function showWhenFolded(p: Part, i: number, lastWork: number, answer: number): FoldedShow {
  if (p.kind === 'media') return 'all'
  // The answer stays even when work came after it (a last media check adds a step).
  if (p.kind === 'text') return i > lastWork || i === answer || hasCard(p.text) ? 'all' : 'none'
  if (p.kind === 'steps') return p.steps.some(isFileEdit) ? 'edits' : 'none'
  return 'none'
}

/** The words for the line, from how the reply ended and how long it took. */
export function foldLabel(msg: AssistantMessage): string {
  const ms = msg.startedAt && msg.finishedAt ? Math.max(0, msg.finishedAt - msg.startedAt) : null
  const time = ms === null ? null : elapsed(Math.floor(ms / 1000))
  if (msg.status === 'failed') {
    const stopped = msg.error === 'Stopped.'
    if (!time) return stopped ? 'Stopped' : 'Failed'
    return `${stopped ? 'Stopped' : 'Failed'} after ${time}`
  }
  return time ? `Worked for ${time}` : 'Worked'
}

/** How a finished reply folds, or null while it works or when there is nothing to hide. */
export function turnFold(msg: AssistantMessage): TurnFold | null {
  if (msg.status === 'working') return null
  const lastWork = msg.parts.findLastIndex(isWork)
  if (lastWork < 0) return null
  const answer = msg.parts.findLastIndex((p) => p.kind === 'text')
  const show = msg.parts.map((p, i) => showWhenFolded(p, i, lastWork, answer))
  const hides = msg.parts.some(
    (p, i) =>
      show[i] === 'none' ||
      (show[i] === 'edits' && p.kind === 'steps' && p.steps.some((s) => !isFileEdit(s)))
  )
  return hides ? { label: foldLabel(msg), show } : null
}
