import { GROUP_GAP, freeSpot } from './layout'
import { SYSTEM_PAGES, homePage } from './board-pages'
import { readBoard, serial, writeBoard } from './board-store'
import { readProjectFile } from '../files/safe-write'
import { SHEET_PREFIX } from './components'
import { SIZES, frameMeta } from './frame-meta'
import { readPages } from './pages'
import { FRAMES_DIR } from './paths'
import type { Box } from './types'

// Moving frames to another board page.

/**
 * Moves frames to another page, with their notes, keeping how they sit together, into free
 * space there: around `near` (where the person pasted) or below what's on the page.
 * Forge's own pages (Site style, Components) take nothing.
 */
export function moveArtifacts(
  dir: string,
  ids: string[],
  page: string,
  near?: { x: number; y: number }
): Promise<void> {
  return serial(dir, async () => {
    if (SYSTEM_PAGES.includes(page)) throw new Error('That page holds only what Forge keeps there.')
    const pages = await readPages(dir)
    if (!pages.some((p) => p.id === page)) throw new Error('That page is gone.')
    const board = await readBoard(dir)
    const home = homePage(pages)
    const boxes = new Map<string, Box>()
    for (const id of ids) {
      const at = board[id]
      if (!at) continue
      const meta = frameMeta((await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)) ?? '')
      // The style frame and component sheets stay where Forge keeps them.
      if (id.startsWith(SHEET_PREFIX) || meta.group === 'Site style' || meta.name === 'Site style')
        continue
      const size = SIZES[meta.size ?? 'desktop']
      boxes.set(id, { x: at.x, y: at.y, w: at.w ?? size.w, h: at.h ?? meta.height ?? size.h })
    }
    if (!boxes.size) return
    const list = [...boxes.values()]
    const left = Math.min(...list.map((b) => b.x))
    const top = Math.min(...list.map((b) => b.y))
    const w = Math.max(...list.map((b) => b.x + b.w)) - left
    const h = Math.max(...list.map((b) => b.y + b.h)) - top
    const there: Box[] = []
    for (const [id, e] of Object.entries(board))
      if (!boxes.has(id) && (e.page ?? home) === page) {
        const size = SIZES.desktop
        there.push({ x: e.x, y: e.y, w: e.w ?? size.w, h: e.h ?? size.h })
      }
    const want = near
      ? { x: near.x - w / 2, y: near.y - h / 2 }
      : there.length
        ? {
            x: Math.min(...there.map((b) => b.x)),
            y: Math.max(...there.map((b) => b.y + b.h)) + GROUP_GAP
          }
        : { x: 0, y: 0 }
    const spot = freeSpot(there, w, h, want)
    for (const [id, b] of boxes)
      board[id] = { ...board[id], page, x: spot.x + b.x - left, y: spot.y + b.y - top }
    await writeBoard(dir, board)
  })
}
