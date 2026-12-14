import { readProjectFile, removeFromProject, writeProjectFile } from '../files/safe-write'
import { SYSTEM_PAGES, homePage, pageId } from './board-pages'
import { readBoard, serial, writeBoard } from './board-store'
import { lookingPage } from './looking'
import { FRAMES_DIR, PAGES, TRASH_DIR } from './paths'
import type { BoardPage, PageOp } from './types'

// The board's pages: reading and changing them, and what the AI is told about them.

/** The board's pages, in order (none on a brand-new board). */
export async function readPages(dir: string): Promise<BoardPage[]> {
  try {
    const raw = await readProjectFile(dir, PAGES)
    const list = raw ? (JSON.parse(raw) as { pages?: BoardPage[] }).pages : null
    return (list ?? []).filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
  } catch {
    return []
  }
}
export async function writePages(dir: string, pages: BoardPage[]): Promise<void> {
  await writeProjectFile(dir, PAGES, JSON.stringify({ pages }, null, 2))
}

/**
 * Changes the board's pages. Removing a page deletes its frames (to the trash, so Undo can
 * bring them back) and returns their ids; adding returns the new page's id.
 */
export function changePages(
  dir: string,
  change: PageOp
): Promise<{ id?: string; removed?: string[] }> {
  return serial(dir, async () => {
    const pages = await readPages(dir)
    if (change.op === 'add') {
      const name = change.name.trim().slice(0, 60) || 'Page'
      const page: BoardPage = { id: pageId(name, pages), name, auto: false }
      await writePages(dir, [...pages, page])
      return { id: page.id }
    }
    if (change.op === 'rename' || change.op === 'route' || change.op === 'icon') {
      const p = pages.find((x) => x.id === change.id)
      if (!p) throw new Error('That page is gone.')
      // The person has started using Forge's default page: it is theirs to keep now.
      p.auto = false
      if (change.op === 'rename') p.name = change.name.trim().slice(0, 60) || p.name
      else if (change.op === 'icon') {
        if (change.icon) p.icon = change.icon
        else delete p.icon
      } else {
        const r = change.route.trim()
        if (r && !/^\/[^\s]{0,200}$/.test(r))
          throw new Error('A page address starts with /, like /pricing.')
        if (r) p.route = r
        else delete p.route
      }
      await writePages(dir, pages)
      return {}
    }
    if (change.op === 'order') {
      const byId = new Map(pages.map((p) => [p.id, p]))
      const next = change.ids.map((id) => byId.get(id)).filter((p): p is BoardPage => !!p)
      await writePages(dir, [...next, ...pages.filter((p) => !change.ids.includes(p.id))])
      return {}
    }
    // remove
    if (pages.length <= 1) throw new Error('A board keeps at least one page.')
    const board = await readBoard(dir)
    const removed = Object.entries(board)
      .filter(([, e]) => (e.page ?? homePage(pages)) === change.id)
      .map(([id]) => id)
    for (const id of removed) {
      const html = await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)
      if (html !== null) {
        await writeProjectFile(dir, `${TRASH_DIR}/${id}.html`, html)
        await writeProjectFile(dir, `${TRASH_DIR}/${id}.json`, JSON.stringify(board[id] ?? null))
      }
      await removeFromProject(dir, `${FRAMES_DIR}/${id}.html`)
      delete board[id]
    }
    await writeBoard(dir, board)
    await writePages(
      dir,
      pages.filter((p) => p.id !== change.id)
    )
    return { removed }
  })
}

/**
 * The board's pages for the AI, every message: the board is pages, not one canvas, so each
 * frame should land on the page it's about. Empty when the board has only one page and no
 * frames yet (nothing to choose from).
 */
export async function boardPagesNote(dir: string): Promise<string> {
  const allPages = await readPages(dir)
  const pages = allPages.filter((p) => !SYSTEM_PAGES.includes(p.id))
  const board = await readBoard(dir)
  const home = homePage(allPages)
  const count = (id: string): number =>
    Object.values(board).filter((e) => (e.page ?? home) === id).length
  const list = pages
    .map((p) => `"${p.name}"${p.route ? ` (${p.route})` : ''}: ${count(p.id)} frames`)
    .join('; ')
  const intro = list ? ` The board has pages, like a design tool: ${list}.` : ''
  return `${intro} Put each new frame on the page it belongs to with page="…" in its first line: an existing page by its name, or a new name for a new topic or site page (e.g. page="Pricing"), which the board makes. Keep one page per site page or topic; don't pile unrelated frames onto one page. "Site style" and "Components" are Forge's own pages: never put frames there.`
}

/** The name of the page the board is showing, for the AI. */
export async function boardPageName(projectId: string, dir: string): Promise<string | null> {
  const id = lookingPage.get(projectId)
  // Looking at Site style or Components: new sketches don't go there.
  if (!id || SYSTEM_PAGES.includes(id)) return null
  return (await readPages(dir)).find((p) => p.id === id)?.name ?? null
}

const normal = (path: string): string =>
  (path.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/').toLowerCase()

/** The board page whose site address is this path (/pricing), if any. */
export async function pageForRoute(dir: string, path: string): Promise<BoardPage | null> {
  return (await readPages(dir)).find((p) => p.route && normal(p.route) === normal(path)) ?? null
}
