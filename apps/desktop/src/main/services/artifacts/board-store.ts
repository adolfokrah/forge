import { ensureIgnored } from '../projects/gitignore'
import { readProjectFile, writeProjectFile } from '../files/safe-write'
import { SIZES, frameMeta } from './frame-meta'
import { BOARD, FRAMES_DIR } from './paths'
import type { Board } from './types'

// The board file (.forge/artifacts/board.json), read and written one change at a time.

/**
 * Board changes one at a time per project: two saves at once (dragging a group, or a save
 * while new frames are placed) would each overwrite the other's change.
 */
const queues = new Map<string, Promise<unknown>>()
export function serial<T>(dir: string, fn: () => Promise<T>): Promise<T> {
  const next = (queues.get(dir) ?? Promise.resolve()).catch(() => undefined).then(fn)
  queues.set(dir, next)
  return next
}

export async function readBoard(dir: string): Promise<Board> {
  const raw = await readProjectFile(dir, BOARD)
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as { frames?: Board }
    return parsed.frames ?? {}
  } catch {
    return {}
  }
}

export async function writeBoard(dir: string, board: Board): Promise<void> {
  await ensureIgnored(dir, '.forge/')
  await writeProjectFile(dir, BOARD, JSON.stringify({ frames: board }, null, 2))
}

/** A frame's height before it was measured: from its first line, or its size. */
export async function frameHeight(dir: string, id: string): Promise<number> {
  const meta = frameMeta((await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)) ?? '')
  return meta.height ?? SIZES[meta.size ?? 'desktop'].h
}
