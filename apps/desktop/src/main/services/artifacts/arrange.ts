import { readProjectDir, readProjectFile, removeFromProject } from '../files/safe-write'
import {
  COMPONENTS_PAGE,
  STYLE_PAGE,
  SYSTEM_PAGES,
  homePage,
  isSystemName,
  pageId
} from './board-pages'
import { readBoard, serial, writeBoard } from './board-store'
import { SHEET_PREFIX } from './components'
import { SIZES, frameMeta } from './frame-meta'
import { applyPositions, tidyLayout } from './layout'
import { readPages, writePages } from './pages'
import { ARRANGE_DIR, FRAMES_DIR } from './paths'
import type { Board, BoardPage, Positions } from './types'

// Arranging a page: tidying it, putting frames at places, and layouts the AI asks for.

/** Puts frames at these places (Undo of a tidy, or a layout the person chose). */
export function arrangeArtifacts(dir: string, positions: Positions): Promise<Positions> {
  return serial(dir, async () => {
    const board = await readBoard(dir)
    const before = applyPositions(board, positions)
    await writeBoard(dir, board)
    return before
  })
}

/** Tidies one page (see tidyLayout); returns where its frames were, for Undo. */
export function tidyPage(dir: string, page: string): Promise<Positions> {
  return serial(dir, async () => {
    const board = await readBoard(dir)
    const home = homePage(await readPages(dir))
    const list: Parameters<typeof tidyLayout>[0] = []
    for (const [id, at] of Object.entries(board)) {
      if ((at.page ?? home) !== page) continue
      const meta = frameMeta((await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)) ?? '')
      const size = meta.size ?? 'desktop'
      list.push({
        id,
        group: meta.group ?? 'Ideas',
        size,
        x: at.x,
        y: at.y,
        w: at.w ?? SIZES[size].w,
        h: at.h ?? meta.height ?? SIZES[size].h
      })
    }
    // Component sheets keep their own grid.
    const layout = page === COMPONENTS_PAGE.id ? {} : tidyLayout(list)
    const before = applyPositions(board, layout)
    await writeBoard(dir, board)
    return before
  })
}

/**
 * Layouts the AI asked for: `.forge/artifacts/arrange/*.json`, each
 * `{ "frames": { "<id>": { "x": 0, "y": 0, "page": "Pricing" } } }` (`page` optional: an
 * existing page's name or id, or a new name, which makes the page; never Site style or
 * Components). Applied to the board inside listNow's turn, then removed. Returns whether
 * anything changed.
 */
export async function takeArrangeRequests(dir: string, board: Board): Promise<boolean> {
  let moved = false
  let pages: BoardPage[] | null = null
  for (const e of await readProjectDir(dir, ARRANGE_DIR).catch(() => [])) {
    if (!e.isFile() || !e.name.endsWith('.json')) continue
    const file = `${ARRANGE_DIR}/${e.name}`
    try {
      const raw = JSON.parse((await readProjectFile(dir, file)) ?? '{}') as {
        frames?: Record<string, { x: number; y: number; page?: string }>
      }
      for (const [id, p] of Object.entries(raw.frames ?? {})) {
        const at = board[id]
        if (!at || !p || typeof p !== 'object') continue
        // Forge's own frames stay on their pages.
        const fixed = id.startsWith(SHEET_PREFIX) || at.page === STYLE_PAGE.id
        if (typeof p.page === 'string' && p.page.trim() && !fixed) {
          pages ??= await readPages(dir)
          const want = p.page.trim().slice(0, 60)
          let to = pages.find((x) => x.id === want || x.name.toLowerCase() === want.toLowerCase())
          if (!to && !isSystemName(want)) {
            to = { id: pageId(want, pages), name: want }
            pages = [...pages, to]
            await writePages(dir, pages)
          }
          if (to && !SYSTEM_PAGES.includes(to.id)) at.page = to.id
        }
        if (Object.keys(applyPositions(board, { [id]: p })).length) moved = true
      }
    } catch {
      // Not JSON: dropped below.
    }
    await removeFromProject(dir, file).catch(() => undefined)
  }
  return moved
}
