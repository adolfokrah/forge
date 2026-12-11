import { readProjectFile, removeFromProject, writeProjectFile } from '../files/safe-write'
import { readBoard, serial, writeBoard } from './board-store'
import { COMPONENTS_DIR, SHEET_PREFIX } from './components'
import { FRAME_ID } from './frame-meta'
import { FRAMES_DIR, TRASH_DIR } from './paths'
import type { BoardEntry } from './types'

// Deleting frames to the trash, and bringing them back.

/**
 * Deletes a frame at once, keeping a copy in .forge/artifacts/trash so the board's Undo
 * can bring it back (with its place and notes).
 */
export function deleteArtifact(dir: string, id: string): Promise<void> {
  if (!FRAME_ID.test(id)) throw new Error('Unknown frame.')
  return serial(dir, async () => {
    const html = await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)
    const board = await readBoard(dir)
    if (html !== null) {
      await writeProjectFile(dir, `${TRASH_DIR}/${id}.html`, html)
      await writeProjectFile(dir, `${TRASH_DIR}/${id}.json`, JSON.stringify(board[id] ?? null))
    }
    await removeFromProject(dir, `${FRAMES_DIR}/${id}.html`)
    // A component's sheet: the component goes too (kept in the trash, back with Undo).
    if (id.startsWith(SHEET_PREFIX)) {
      const file = `${COMPONENTS_DIR}/${id.slice(SHEET_PREFIX.length)}.html`
      const src = await readProjectFile(dir, file)
      if (src !== null) {
        await writeProjectFile(dir, `${TRASH_DIR}/${id}.component.html`, src)
        await removeFromProject(dir, file)
      }
    }
    delete board[id]
    await writeBoard(dir, board)
  })
}

/** Undo: puts a deleted frame back where it was. */
export function restoreArtifact(dir: string, id: string): Promise<void> {
  if (!FRAME_ID.test(id)) throw new Error('Unknown frame.')
  return serial(dir, async () => {
    const html = await readProjectFile(dir, `${TRASH_DIR}/${id}.html`)
    if (html === null) throw new Error('That frame can’t be brought back any more.')
    const entry = JSON.parse(
      (await readProjectFile(dir, `${TRASH_DIR}/${id}.json`)) ?? 'null'
    ) as BoardEntry | null
    await writeProjectFile(dir, `${FRAMES_DIR}/${id}.html`, html)
    if (entry) {
      const board = await readBoard(dir)
      board[id] = entry
      await writeBoard(dir, board)
    }
    await removeFromProject(dir, `${TRASH_DIR}/${id}.html`)
    await removeFromProject(dir, `${TRASH_DIR}/${id}.json`)
    const component = await readProjectFile(dir, `${TRASH_DIR}/${id}.component.html`)
    if (component !== null && id.startsWith(SHEET_PREFIX)) {
      await writeProjectFile(
        dir,
        `${COMPONENTS_DIR}/${id.slice(SHEET_PREFIX.length)}.html`,
        component
      )
      await removeFromProject(dir, `${TRASH_DIR}/${id}.component.html`)
    }
  })
}
