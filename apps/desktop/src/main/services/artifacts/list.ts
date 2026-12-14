import { readFile, stat } from 'fs/promises'
import type { ArtifactFrame, Artifacts } from '@shared/models'
import { projectPath, readProjectDir } from '../files/safe-write'
import { takeArrangeRequests } from './arrange'
import {
  COMPONENTS_PAGE,
  PAGE_ONE,
  STYLE_PAGE,
  SYSTEM_PAGES,
  homePage,
  isSystemName,
  pageId
} from './board-pages'
import { readBoard, serial, writeBoard } from './board-store'
import {
  SHEET_PREFIX,
  componentChanges,
  componentsIn,
  listComponents,
  syncSheets
} from './components'
import { drafts } from './drafts'
import { FRAME_ID, SIZES, frameMeta, toFrame } from './frame-meta'
import { isBusy } from '../agents/active-runs'
import { snapshot } from './history'
import { place, sheetSpot } from './layout'
import { looking, lookingPage, turnPage } from './looking'
import { readPages, writePages } from './pages'
import { FRAMES_DIR } from './paths'
import { artifactsBase, serveFrames } from './server'
import { styleChanges } from './style'
import type { BoardEntry } from './types'
import { watchFrames } from './watch'

// Listing the board: every frame file, where it sits and its notes.

/** The board: every frame file, where it sits and its notes. New frames are placed and saved. */
export async function listArtifacts(projectId: string, dir: string): Promise<Artifacts> {
  serveFrames(projectId, dir)
  watchFrames(projectId, dir)
  return serial(dir, () => listNow(projectId, dir))
}

async function listNow(projectId: string, dir: string): Promise<Artifacts> {
  // Components: each gets a sheet on the Components page, kept in step with its file.
  const components = await listComponents(dir)
  await syncSheets(dir, components.list).catch(() => false)
  const used = new Map<string, string[]>()
  const board = await readBoard(dir)
  const arranged = await takeArrangeRequests(dir, board)
  let pages = await readPages(dir)
  // Frames need a page of the person's own. An empty board stays with no pages, so the
  // starter card can show; the first sketch (or a page the person adds) creates one.
  if (pages.every((p) => SYSTEM_PAGES.includes(p.id))) {
    const hasFrames = (await readProjectDir(dir, FRAMES_DIR)).some(
      (e) => e.isFile() && e.name.endsWith('.html') && FRAME_ID.test(e.name.slice(0, -5))
    )
    if (hasFrames) {
      pages = [...pages, PAGE_ONE]
      await writePages(dir, pages)
    }
  }
  // The first page the person made (not Site style or Components) takes frames without one.
  const firstPage = homePage(pages)
  let movedToStyle = false
  const frames: ArtifactFrame[] = []
  const fresh: {
    id: string
    meta: ReturnType<typeof frameMeta>
    version: number
    drafting?: boolean
  }[] = []
  for (const e of await readProjectDir(dir, FRAMES_DIR)) {
    if (!e.isFile() || !e.name.endsWith('.html')) continue
    const id = e.name.slice(0, -5)
    if (!FRAME_ID.test(id)) continue
    const path = await projectPath(dir, `${FRAMES_DIR}/${e.name}`).catch(() => null)
    if (!path) continue
    const s = await stat(path).catch(() => null)
    if (!s) continue
    const html = await readFile(path, 'utf-8').catch(() => '')
    const meta = frameMeta(html)
    // While the AI works, versions wait for its reply to end (runner.ts saves them then).
    if (html && !isBusy(projectId)) await snapshot(dir, id, html)
    if (!id.startsWith(SHEET_PREFIX))
      for (const c of componentsIn(html)) used.set(c, [...(used.get(c) ?? []), id])
    const at = board[id]
    if (!at) {
      fresh.push({ id, meta, version: Math.round(s.mtimeMs) })
      continue
    }
    // The style sheet lives on its own page (boards made before pages had it on page 1).
    if (!at.page && (meta.group === 'Site style' || meta.name === 'Site style')) {
      if (!pages.some((p) => p.id === STYLE_PAGE.id)) {
        pages = [STYLE_PAGE, ...pages]
        await writePages(dir, pages)
      }
      at.page = STYLE_PAGE.id
      movedToStyle = true
    }
    // Saved with its page, so a page added in front later (Components) never takes it.
    if (!at.page) {
      at.page = firstPage
      movedToStyle = true
    }
    frames.push(toFrame(id, meta, at, Math.round(s.mtimeMs), firstPage))
  }
  // Frames the AI is writing right now: on the board as soon as their first line is in.
  const live = drafts.get(projectId)
  for (const [id, d] of live ?? []) {
    const onDisk = frames.find((f) => f.id === id) ?? fresh.find((f) => f.id === id)
    if (onDisk) {
      // Saved: the file takes over (once the write finished).
      if (d.done && !d.edit) live!.delete(id)
      else if (d.edit) {
        const f = frames.find((x) => x.id === id)
        if (f) f.updating = true
      }
      continue
    }
    if (d.edit || !d.html.includes('-->')) continue
    const meta = frameMeta(d.html)
    const at = board[id]
    if (at) frames.push({ ...toFrame(id, meta, at, 0, firstPage), drafting: true })
    else fresh.push({ id, meta, version: Number.MAX_SAFE_INTEGER, drafting: true })
  }
  // New frames, oldest first, land next to their group (or in a new row).
  let changed = movedToStyle || arranged
  for (const f of fresh.sort((a, b) => a.version - b.version)) {
    const size = SIZES[f.meta.size ?? 'desktop']
    // Which page: the one its first line names (made if new), the Site style page for the
    // style sheet, or the page the board is showing.
    // The page matching the Preview's address (for a message sent from the Preview), else
    // the page the board shows.
    let page = turnPage.get(projectId) ?? lookingPage.get(projectId)
    const styleSheet = f.meta.group === 'Site style' || f.meta.name === 'Site style'
    const sheet = f.id.startsWith(SHEET_PREFIX)
    // Site style and Components hold only what Forge keeps there: the style frame and the
    // component sheets. Anything else asking for them goes to the person's pages.
    let named = styleSheet ? STYLE_PAGE.name : sheet ? COMPONENTS_PAGE.name : f.meta.page
    if (named && !styleSheet && !sheet && isSystemName(named)) named = undefined
    if (!styleSheet && !sheet && page && SYSTEM_PAGES.includes(page)) page = undefined
    if (named) {
      let p = pages.find((x) => x.name.toLowerCase() === named.toLowerCase())
      if (!p) {
        p = styleSheet
          ? STYLE_PAGE
          : sheet
            ? COMPONENTS_PAGE
            : { id: pageId(named, pages), name: named }
        // The style page comes first, then Components, then the person's pages.
        const after = pages.findIndex((x) => x.id === STYLE_PAGE.id) + 1
        pages = styleSheet
          ? [p, ...pages]
          : sheet
            ? [...pages.slice(0, after), p, ...pages.slice(after)]
            : [...pages, p]
        await writePages(dir, pages)
      }
      page = p.id
    }
    if (!page || !pages.some((p) => p.id === page)) page = firstPage
    const onPage = frames.filter((x) => x.page === page)
    const box = { w: size.w, h: f.meta.height ?? size.h }
    const at: BoardEntry = {
      page,
      // Sheets sit in a tidy grid of their own; sketches beside their group.
      ...(sheet
        ? sheetSpot(onPage, box)
        : place(onPage, f.meta.group ?? 'Ideas', box, looking.get(projectId))),
      notes: [],
      build: null
    }
    board[f.id] = at
    frames.push({
      ...toFrame(f.id, f.meta, at, f.drafting ? 0 : f.version, firstPage),
      ...(f.drafting ? { drafting: true } : {})
    })
    changed = true
  }
  // Frames whose file is gone leave the board.
  for (const id of Object.keys(board))
    if (!frames.some((f) => f.id === id)) {
      delete board[id]
      changed = true
    }
  if (changed) await writeBoard(dir, board)
  const stylePath = await projectPath(dir, `${FRAMES_DIR}/style.css`).catch(() => null)
  const styleStat = stylePath ? await stat(stylePath).catch(() => null) : null
  // Frames on a page that's gone go to the first page.
  for (const f of frames) if (!pages.some((p) => p.id === f.page)) f.page = firstPage
  // Page 1 is the page Forge makes for a board with no page of the person's. It goes
  // once it has no sketches and the person has another page (or there are no sketches
  // at all). Pages the person made stay.
  const pageOne = pages.find((p) => p.id === PAGE_ONE.id)
  const pageOneHasFrames = frames.some((f) => f.page === PAGE_ONE.id)
  const hasOtherPersonalPage = pages.some(
    (p) => p.id !== PAGE_ONE.id && !SYSTEM_PAGES.includes(p.id)
  )
  if (pageOne && !pageOneHasFrames && (!frames.length || hasOtherPersonalPage)) {
    pages = pages.filter((p) => p.id !== PAGE_ONE.id)
    await writePages(dir, pages)
  }
  return {
    base: await artifactsBase(projectId),
    frames,
    pages: pages.map((p) => ({ ...p, count: frames.filter((f) => f.page === p.id).length })),
    style: !!styleStat?.isFile(),
    styleVersion: styleStat ? Math.round(styleStat.mtimeMs) : 0,
    styleChanges: styleStat?.isFile() ? await styleChanges(dir) : [],
    componentChanges: await componentChanges(dir).catch(() => []),
    components: components.list.map((c) => ({
      name: c.name,
      title: c.title,
      kind: c.kind,
      ...(c.source ? { source: c.source } : {}),
      variants: c.order,
      props: c.props,
      defaults: c.defaults,
      usedIn: used.get(c.name) ?? []
    })),
    componentsVersion: components.version
  }
}
