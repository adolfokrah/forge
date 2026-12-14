import { randomUUID } from 'crypto'
import type { ArtifactPatch, ArtifactSize } from '@shared/models'
import { mkdirInProject, readProjectFile, writeProjectFile } from '../files/safe-write'
import { frameHeight, readBoard, serial, writeBoard } from './board-store'
import { FRAME_ID, SIZES, frameMeta } from './frame-meta'
import { GAP, freeSpot } from './layout'
import { PAGE_ONE, SYSTEM_PAGES, homePage } from './board-pages'
import { readPages, writePages } from './pages'
import { FRAMES_DIR } from './paths'
import type { Box } from './types'

// Changing one frame: its place and notes, a copy of it, a new empty one.

/** Moves a frame, changes its notes or records that it was built. */
export function updateArtifact(dir: string, id: string, patch: ArtifactPatch): Promise<void> {
  return serial(dir, () => updateNow(dir, id, patch))
}

async function updateNow(dir: string, id: string, patch: ArtifactPatch): Promise<void> {
  const board = await readBoard(dir)
  const at = board[id]
  if (!at) throw new Error('That frame is gone.')
  // Grown (or shrunk) to its real height: whatever sat below it moves by the same amount.
  if (patch.h !== undefined) {
    const h = Math.round(patch.h)
    const before = at.h ?? (await frameHeight(dir, id))
    const delta = h - before
    if (delta)
      for (const [other, e] of Object.entries(board))
        if (other !== id && e.y >= at.y + before - 1) e.y += delta
    at.h = h
  }
  board[id] = {
    ...at,
    ...(patch.x !== undefined ? { x: Math.round(patch.x) } : {}),
    ...(patch.y !== undefined ? { y: Math.round(patch.y) } : {}),
    ...(patch.w !== undefined ? { w: Math.round(patch.w) } : {}),
    ...(patch.fixed !== undefined ? { fixed: patch.fixed } : {}),
    ...(patch.notes ? { notes: patch.notes } : {}),
    ...(patch.build !== undefined ? { build: patch.build } : {}),
    ...(patch.page !== undefined ? { page: patch.page } : {})
  }
  await writeBoard(dir, board)
}

/** A copy of a frame (with its notes), placed next to it. Returns the new id. */
export async function duplicateArtifact(dir: string, id: string): Promise<string> {
  if (!FRAME_ID.test(id)) throw new Error('Unknown frame.')
  const html = await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)
  if (html === null) throw new Error('That frame is gone.')
  let copy = `${id.slice(0, 70)}-copy`
  for (let n = 2; (await readProjectFile(dir, `${FRAMES_DIR}/${copy}.html`)) !== null; n++)
    copy = `${id.slice(0, 70)}-copy-${n}`
  const meta = frameMeta(html)
  const named = meta.name ? html.replace(`name="${meta.name}"`, `name="${meta.name} copy"`) : html
  await writeProjectFile(dir, `${FRAMES_DIR}/${copy}.html`, named)
  const board = await readBoard(dir)
  const at = board[id]
  if (at) {
    board[copy] = {
      ...(at.page ? { page: at.page } : {}),
      x: at.x,
      y: at.y + (meta.height ?? SIZES[meta.size ?? 'desktop'].h) + GAP,
      notes: at.notes.map((n) => ({ ...n, id: randomUUID() })),
      build: null
    }
    await writeBoard(dir, board)
  }
  return copy
}

/** An empty frame the person describes in the chat. Returns its id. */
export async function newArtifact(
  dir: string,
  size: ArtifactSize,
  at?: { x: number; y: number },
  page?: string
): Promise<string> {
  await mkdirInProject(dir, FRAMES_DIR)
  let id = `new-${size}`
  for (let n = 2; (await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)) !== null; n++)
    id = `new-${size}-${n}`
  const name =
    size === 'phone'
      ? 'New phone page'
      : size === 'tablet'
        ? 'New tablet page'
        : size === 'section'
          ? 'New section'
          : 'New page'
  await writeProjectFile(
    dir,
    `${FRAMES_DIR}/${id}.html`,
    // Its own group: a frame the person placed isn't one of the AI's options.
    `<!-- frame name="${name}" size="${size}" group="${id}" -->
<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;min-height:${SIZES[size].h}px;display:flex;align-items:center;justify-content:center;font:16px system-ui;color:#888;background:#fafafa}
</style></head><body>Describe what goes here in the chat.</body></html>
`
  )
  // Dropped on the board: right there, or the nearest free spot if something's there.
  if (at)
    await serial(dir, async () => {
      const board = await readBoard(dir)
      const pages = await readPages(dir)
      let here =
        page && !SYSTEM_PAGES.includes(page) && pages.some((p) => p.id === page)
          ? page
          : pages.find((p) => !SYSTEM_PAGES.includes(p.id))?.id
      if (!here) {
        here = PAGE_ONE.id
        pages.push(PAGE_ONE)
        await writePages(dir, pages)
      }
      const home = homePage(pages)
      const placed: Box[] = []
      for (const [other, e] of Object.entries(board)) {
        if ((e.page ?? home) !== here) continue
        const meta = frameMeta((await readProjectFile(dir, `${FRAMES_DIR}/${other}.html`)) ?? '')
        const sz = SIZES[meta.size ?? 'desktop']
        placed.push({ x: e.x, y: e.y, w: sz.w, h: e.h ?? meta.height ?? sz.h })
      }
      board[id] = {
        page: here,
        ...freeSpot(placed, SIZES[size].w, SIZES[size].h, at),
        notes: [],
        build: null
      }
      await writeBoard(dir, board)
    })
  return id
}
