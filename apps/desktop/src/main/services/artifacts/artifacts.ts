import { watch, type FSWatcher } from 'fs'
import {
  COMPONENTS_DIR,
  SHEET_PREFIX,
  componentChanges,
  componentsIn,
  listComponents,
  syncSheets
} from './components'
import { isAbsolute, join, relative } from 'path'
import { lstat, readFile, stat } from 'fs/promises'
import { randomUUID } from 'crypto'
import type {
  ArtifactFrame,
  ArtifactNote,
  ArtifactPatch,
  Artifacts,
  ArtifactSize
} from '@shared/models'
import { emit } from '../../lib/events'
import { FONTS } from '@shared/fonts'
import {
  mkdirInProject,
  projectPath,
  readProjectDir,
  readProjectFile,
  removeFromProject,
  writeProjectFile
} from '../files/safe-write'
import { ensureIgnored } from '../projects/gitignore'
import { artifactsBase, serveFrames } from './server'

// Artifacts: a board in each project where the AI sketches frames (standalone pages)
// to try ideas before anything is built. The AI writes each frame as its own HTML file
// in .forge/artifacts/frames/; Forge keeps where it sits on the board, the notes pinned
// to it and whether it was built, in .forge/artifacts/board.json. Nothing here touches
// the site: .forge is ignored by git and never runs.

export const ARTIFACTS_DIR = '.forge/artifacts'
export const FRAMES_DIR = `${ARTIFACTS_DIR}/frames`
const BOARD = `${ARTIFACTS_DIR}/board.json`
const BRIEFS_DIR = `${ARTIFACTS_DIR}/briefs`
/** The AI asks for a new layout here (one JSON file per request); Forge applies and removes it. */
const ARRANGE_DIR = `${ARTIFACTS_DIR}/arrange`

const SIZES: Record<ArtifactSize, { w: number; h: number }> = {
  desktop: { w: 1280, h: 800 },
  tablet: { w: 768, h: 1024 },
  phone: { w: 390, h: 800 },
  section: { w: 1280, h: 560 }
}
/** Space between frames, and between groups. */
const GAP = 120
const GROUP_GAP = 260

/** A frame file name: lower-case letters, digits and dashes. */
export const FRAME_ID = /^[a-z0-9][a-z0-9-]{0,80}$/

interface BoardEntry {
  x: number
  y: number
  /** Real height as measured on the board, once known. */
  h?: number
  /** Width the person dragged it to (otherwise its size's width). */
  w?: number
  /** Sized by hand: keeps its height instead of fitting its page. */
  fixed?: boolean
  /** The board page it's on (pages.json); the first page when missing. */
  page?: string
  notes: ArtifactNote[]
  build: ArtifactFrame['build']
}
type Board = Record<string, BoardEntry>

/** What the AI says about a frame in its first lines: <!-- frame name="…" size="…" group="…" -->. */
export function frameMeta(html: string): {
  name?: string
  size?: ArtifactSize
  group?: string
  height?: number
  page?: string
} {
  const m = /<!--\s*frame\b([\s\S]*?)-->/i.exec(html.slice(0, 4000))
  if (!m) return {}
  const attrs = Object.fromEntries(
    [...m[1].matchAll(/([a-z]+)\s*=\s*"([^"]*)"/gi)].map((a) => [a[1].toLowerCase(), a[2].trim()])
  )
  const size = ['desktop', 'tablet', 'phone', 'section'].includes(attrs.size)
    ? (attrs.size as ArtifactSize)
    : undefined
  const height = Number(attrs.height)
  return {
    name: attrs.name?.slice(0, 80) || undefined,
    size,
    group: attrs.group?.slice(0, 80) || undefined,
    page: attrs.page?.slice(0, 60) || undefined,
    height: Number.isFinite(height) && height >= 200 && height <= 6000 ? height : undefined
  }
}

const title = (id: string): string => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())

/**
 * Board changes one at a time per project: two saves at once (dragging a group, or a save
 * while new frames are placed) would each overwrite the other's change.
 */
const queues = new Map<string, Promise<unknown>>()
function serial<T>(dir: string, fn: () => Promise<T>): Promise<T> {
  const next = (queues.get(dir) ?? Promise.resolve()).catch(() => undefined).then(fn)
  queues.set(dir, next)
  return next
}

async function readBoard(dir: string): Promise<Board> {
  const raw = await readProjectFile(dir, BOARD)
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as { frames?: Board }
    return parsed.frames ?? {}
  } catch {
    return {}
  }
}

async function writeBoard(dir: string, board: Board): Promise<void> {
  await ensureIgnored(dir, '.forge/')
  await writeProjectFile(dir, BOARD, JSON.stringify({ frames: board }, null, 2))
}

type Box = Pick<ArtifactFrame, 'x' | 'y' | 'w' | 'h'>

/**
 * The free spot nearest to `want` for a w×h frame: where it is if nothing's there,
 * otherwise just beside or below whatever is in the way. Exported for tests.
 */
export function freeSpot(
  placed: Box[],
  w: number,
  h: number,
  want: { x: number; y: number }
): { x: number; y: number } {
  const clear = (x: number, y: number): boolean =>
    placed.every(
      (f) =>
        x + w + GAP / 2 <= f.x ||
        x >= f.x + f.w + GAP / 2 ||
        y + h + GAP / 2 <= f.y ||
        y >= f.y + f.h + GAP / 2
    )
  if (clear(want.x, want.y)) return { x: Math.round(want.x), y: Math.round(want.y) }
  const options: { x: number; y: number }[] = []
  for (const f of placed)
    options.push(
      { x: f.x + f.w + GAP, y: want.y },
      { x: want.x, y: f.y + f.h + GAP },
      { x: f.x - w - GAP, y: want.y },
      { x: f.x + f.w + GAP, y: f.y },
      { x: f.x, y: f.y + f.h + GAP }
    )
  const free = options.filter((o) => clear(o.x, o.y))
  free.sort(
    (a, b) => Math.hypot(a.x - want.x, a.y - want.y) - Math.hypot(b.x - want.x, b.y - want.y)
  )
  const best = free[0] ?? { x: want.x, y: Math.max(...placed.map((f) => f.y + f.h)) + GROUP_GAP }
  return { x: Math.round(best.x), y: Math.round(best.y) }
}

/**
 * Where a frame the AI made goes: beside the others in its group, or near where the
 * person is looking (`near`, the board's centre) for a new group; always in free space.
 * Exported for tests.
 */
export function place(
  placed: (Box & Pick<ArtifactFrame, 'group'>)[],
  group: string,
  size: { w: number; h: number },
  near?: { x: number; y: number }
): { x: number; y: number } {
  const same = placed.filter((f) => f.group === group)
  const want = same.length
    ? { x: Math.max(...same.map((f) => f.x + f.w)) + GAP, y: Math.min(...same.map((f) => f.y)) }
    : near
      ? { x: near.x - size.w / 2, y: near.y - size.h / 2 }
      : placed.length
        ? { x: 0, y: Math.max(...placed.map((f) => f.y + f.h)) + GROUP_GAP }
        : { x: 0, y: 0 }
  return freeSpot(placed, size.w, size.h, want)
}

/** Where each project's board is looking (its centre), so the AI's new frames land nearby. */
const looking = new Map<string, { x: number; y: number }>()
const lookingPage = new Map<string, string>()
export function lookingAt(projectId: string, at: { x: number; y: number }, page?: string): void {
  looking.set(projectId, at)
  if (page) lookingPage.set(projectId, page)
}
/** The page the board is showing (for the AI: "sketch on this page"). */
export function boardPage(projectId: string): string | null {
  return lookingPage.get(projectId) ?? null
}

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
  // Always a page of the person's own for sketches to go to.
  if (pages.every((p) => SYSTEM_PAGES.includes(p.id))) {
    pages = [...pages, PAGE_ONE]
    await writePages(dir, pages)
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
    if (html) await snapshot(dir, id, html)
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

function toFrame(
  id: string,
  meta: ReturnType<typeof frameMeta>,
  at: BoardEntry,
  version: number,
  firstPage = PAGE_ONE.id
): ArtifactFrame {
  const size = meta.size ?? 'desktop'
  return {
    id,
    page: at.page ?? firstPage,
    name: meta.name ?? title(id),
    size,
    group: meta.group ?? 'Ideas',
    x: at.x,
    y: at.y,
    w: at.w ?? SIZES[size].w,
    h: at.h ?? meta.height ?? SIZES[size].h,
    ...(at.fixed ? { fixed: true } : {}),
    notes: at.notes ?? [],
    build: at.build ?? null,
    version
  }
}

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

/* ---------- arranging a page ---------- */

export type Positions = Record<string, { x: number; y: number }>

/** Sizes in a row: the big ones first, phones last. */
const SIZE_ORDER: ArtifactSize[] = ['desktop', 'section', 'tablet', 'phone']

/**
 * A tidy layout for one page: a row per group, in the order the groups sit now (top to
 * bottom, then left to right); in each row, desktop and sections first, then tablet,
 * then phone, each keeping its current order. Exported for tests.
 */
export function tidyLayout(
  frames: (Box & Pick<ArtifactFrame, 'id' | 'group' | 'size'>)[]
): Positions {
  const groups = new Map<string, typeof frames>()
  const byPlace = [...frames].sort((a, b) => a.y - b.y || a.x - b.x)
  for (const f of byPlace) groups.set(f.group, [...(groups.get(f.group) ?? []), f])
  const out: Positions = {}
  let y = 0
  for (const row of groups.values()) {
    row.sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size) || a.x - b.x)
    let x = 0
    for (const f of row) {
      out[f.id] = { x, y }
      x += f.w + GAP
    }
    y += Math.max(...row.map((f) => f.h)) + GROUP_GAP
  }
  return out
}

/** Sets frames' places; returns where they were (for Undo). Only frames on the board. */
function applyPositions(board: Board, positions: Positions): Positions {
  const before: Positions = {}
  for (const [id, p] of Object.entries(positions)) {
    const at = board[id]
    if (!at || !Number.isFinite(p?.x) || !Number.isFinite(p?.y)) continue
    before[id] = { x: at.x, y: at.y }
    at.x = Math.round(p.x)
    at.y = Math.round(p.y)
  }
  return before
}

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
async function takeArrangeRequests(dir: string, board: Board): Promise<boolean> {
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

/** A frame's height before it was measured: from its first line, or its size. */
async function frameHeight(dir: string, id: string): Promise<number> {
  const meta = frameMeta((await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)) ?? '')
  return meta.height ?? SIZES[meta.size ?? 'desktop'].h
}

const TRASH_DIR = `${ARTIFACTS_DIR}/trash`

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
      const first = (await readPages(dir))[0].id
      const here = page ?? first
      const placed: Box[] = []
      for (const [other, e] of Object.entries(board)) {
        if ((e.page ?? first) !== here) continue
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

/**
 * The brief "Build this" hands the AI: what to do, the frames (with their linked frames
 * from the same group) and every note, in a file it reads. Returns the file's path in
 * the project.
 */
export async function writeBrief(
  dir: string,
  ids: string[],
  ask: string,
  frames: ArtifactFrame[],
  applyStyle = false
): Promise<string> {
  const changes = await styleChanges(dir)
  const chosen = frames.filter((f) => ids.includes(f.id))
  if (!chosen.length) throw new Error('Pick a frame to build.')
  // Companions: same group, another size (the phone version). Other options of the same
  // size are alternatives and "· Current" is the site as it is: neither is sent.
  const linked = frames.filter(
    (f) =>
      !ids.includes(f.id) &&
      !/·\s*current\s*$/i.test(f.name) &&
      chosen.some((c) => c.group === f.group && c.size !== f.size)
  )
  const describe = (f: ArtifactFrame): string =>
    [
      `### ${f.name}`,
      `- File: \`${FRAMES_DIR}/${f.id}.html\` (${f.size === 'phone' ? 'phone, 390 wide' : f.size === 'section' ? 'a section, 1280 wide' : 'desktop page, 1280 wide'})`,
      ...(f.notes.length
        ? [
            '- Notes pinned on it (x, y are pixels in the frame; find the element there):',
            ...f.notes.map(
              (n) =>
                `  - **${n.kind === 'animation' ? 'Animation' : n.kind === 'rule' ? 'Rule' : 'Comment'}** at (${n.x}, ${n.y}): ${n.text}`
            )
          ]
        : [])
    ].join('\n')
  const md = [
    `# Build from Artifacts`,
    '',
    `## What the person wants`,
    '',
    ask.trim() || 'Build this into the site.',
    '',
    `## Frames to build`,
    '',
    ...chosen.map(describe),
    ...(linked.length
      ? [
          '',
          `## Goes with it (other sizes of the same design, e.g. the phone version)`,
          '',
          ...linked.map(describe)
        ]
      : []),
    ...(applyStyle ? styleSection(changes) : keepSection(changes)),
    '',
    `## How`,
    '',
    '- Read each frame file. It is a sketch: rebuild it properly in the real project (its framework, components, routes and data), matching the look closely. Do not copy the file into the site.',
    '- Do every note: animations, rules (validation, opening hours, conditions) and comments.',
    '- Images in a frame: `__site/<path>` is the project’s `public/<path>` (use `/<path>` in the site); `assets/<name>` is in `.forge/artifacts/frames/assets/` (copy it into the project’s public folder).',
    '- Keep the frame’s colors, fonts and spacing; add them to the project’s design notes (AGENTS.md) so later pages match. Frames link `.forge/artifacts/frames/style.css`, a copy of the site’s style for sketches: use the project’s own styles and components, not that file.',
    '- Only change what the person asked for. Do not edit anything in .forge/artifacts.',
    '- When it’s built, end your reply with the page it shows on, alone on its own line, like `[preview:/]`, or `[preview:/#pricing]` for one section (the section needs that id); one line for each page or section you built, at most 4.'
  ].join('\n')
  const name = `${chosen[0].id}-${Date.now()}`
  await writeProjectFile(dir, `${BRIEFS_DIR}/${name}.md`, md + '\n')
  return `${BRIEFS_DIR}/${name}.md`
}

/* ---------- frames the AI is writing right now ---------- */

interface Live {
  html: string
  done: boolean
  edit: boolean
}
/** Project id → frame id → what's been written so far. */
const drafts = new Map<string, Map<string, Live>>()
const sent = new Map<string, number>()

/**
 * A file the AI is writing (from Claude's stream, see write-tap.ts). Frames in
 * .forge/artifacts/frames join the board once their first line is in and show what
 * has arrived (artifacts:draft); edits to a frame show as "Updating".
 */
export function artifactDraft(
  projectId: string,
  dir: string,
  d: { path: string; content: string; done: boolean; edit?: boolean }
): void {
  const rel = relative(dir, isAbsolute(d.path) ? d.path : join(dir, d.path)).replace(/\\/g, '/')
  const m = /^\.forge\/artifacts\/frames\/([a-z0-9][a-z0-9-]{0,80})\.html$/.exec(rel)
  if (!m) return
  const id = m[1]
  const list = drafts.get(projectId) ?? new Map<string, Live>()
  drafts.set(projectId, list)
  const before = list.get(id)
  list.set(id, { html: d.content, done: d.done, edit: !!d.edit })
  const listed = (x: Live | undefined): boolean => !!x && (x.edit || x.html.includes('-->'))
  // Joins (or leaves) the board: the board lists again.
  if (listed(list.get(id)) !== listed(before) || d.done) emit('artifacts:changed', { projectId })
  if (d.edit) {
    if (d.done)
      setTimeout(() => {
        list.delete(id)
        emit('artifacts:changed', { projectId })
      }, 1500)
    return
  }
  // What has arrived, a few times a second (and always the last of it).
  const key = `${projectId}/${id}`
  const now = Date.now()
  if (!d.done && now - (sent.get(key) ?? 0) < 120) return
  sent.set(key, now)
  emit('artifacts:draft', { projectId, id, html: d.content })
  // A write that never became a file (the tool failed) leaves the board after a while.
  if (d.done)
    setTimeout(() => {
      if (list.get(id)?.done) {
        list.delete(id)
        emit('artifacts:changed', { projectId })
      }
    }, 20_000)
}

/** What a frame being written has so far (the live view asks when it opens). */
export function draftHtml(projectId: string, id: string): string | null {
  return drafts.get(projectId)?.get(id)?.html ?? null
}

/* ---------- watching for frames the AI writes ---------- */

const watchers = new Map<string, FSWatcher>()

function watchFrames(projectId: string, dir: string): void {
  watchFolder(projectId, dir, FRAMES_DIR)
  watchFolder(`${projectId}:arrange`, dir, ARRANGE_DIR, projectId)
  watchFolder(`${projectId}:components`, dir, COMPONENTS_DIR, projectId)
}

function watchFolder(key: string, dir: string, folder: string, projectId = key): void {
  if (watchers.has(key)) return
  void (async () => {
    const path = await mkdirInProject(dir, folder).catch(() => null)
    if (!path || watchers.has(key)) return
    if ((await lstat(path).catch(() => null))?.isSymbolicLink()) return
    let timer: NodeJS.Timeout | null = null
    try {
      const w = watch(path, () => {
        if (timer) return
        timer = setTimeout(() => {
          timer = null
          emit('artifacts:changed', { projectId })
        }, 250)
      })
      w.on('error', () => {
        w.close()
        watchers.delete(key)
      })
      watchers.set(key, w)
    } catch {
      // Watching isn't possible here: the board still updates when it's opened.
    }
  })()
}

export function unwatchArtifacts(): void {
  for (const w of watchers.values()) w.close()
  watchers.clear()
}

/* ---------- versions of each frame ---------- */

const HISTORY_DIR = `${ARTIFACTS_DIR}/history`
const KEEP_VERSIONS = 30
/** Folder + frame → the content last saved as a version (saves reading it back). */
const lastSaved = new Map<string, string>()

/**
 * Keeps each new content of a frame as a version (.forge/artifacts/history/<id>/<time>.html),
 * the last 30, so a change the AI made can be undone.
 */
async function snapshot(dir: string, id: string, html: string): Promise<void> {
  const key = `${dir}\0${id}`
  if (lastSaved.get(key) === html) return
  const folder = `${HISTORY_DIR}/${id}`
  const names = (await readProjectDir(dir, folder).catch(() => []))
    .filter((e) => e.isFile() && /^\d+\.html$/.test(e.name))
    .map((e) => e.name)
    .sort()
  const latest = names.length
    ? await readProjectFile(dir, `${folder}/${names[names.length - 1]}`)
    : null
  lastSaved.set(key, html)
  if (latest === html) return
  await writeProjectFile(dir, `${folder}/${Date.now()}.html`, html)
  for (const old of names.slice(0, Math.max(0, names.length + 1 - KEEP_VERSIONS)))
    await removeFromProject(dir, `${folder}/${old}`).catch(() => undefined)
}

/** A frame's saved versions, newest first (the first is what it shows now). */
export async function frameVersions(dir: string, id: string): Promise<{ at: number }[]> {
  return (await readProjectDir(dir, `${HISTORY_DIR}/${id}`).catch(() => []))
    .filter((e) => e.isFile() && /^\d+\.html$/.test(e.name))
    .map((e) => ({ at: Number(e.name.slice(0, -5)) }))
    .sort((a, b) => b.at - a.at)
}

/** Puts a saved version back as the frame (which becomes the newest version). */
export async function restoreVersion(dir: string, id: string, at: number): Promise<void> {
  const html = await readProjectFile(dir, `${HISTORY_DIR}/${id}/${at}.html`)
  if (html === null) throw new Error('That version is gone.')
  await writeProjectFile(dir, `${FRAMES_DIR}/${id}.html`, html)
}

/* ---------- images frames can use ---------- */

const MEDIA = /\.(png|jpe?g|webp|avif|gif|svg|mp4|webm)$/i

/**
 * The project's own images and videos (its public folder) and the ones saved for frames
 * (.forge/artifacts/frames/assets), with the address the board loads each from.
 */
export async function listAssets(
  dir: string
): Promise<{ path: string; url: string; frames: boolean }[]> {
  const out: { path: string; url: string; frames: boolean }[] = []
  const walk = async (rel: string, depth: number): Promise<void> => {
    if (out.length >= 200 || depth > 3) return
    for (const e of await readProjectDir(dir, rel).catch(() => [])) {
      if (e.name.startsWith('.')) continue
      const child = `${rel}/${e.name}`
      if (e.isDirectory()) await walk(child, depth + 1)
      else if (e.isFile() && MEDIA.test(e.name)) {
        const site = child.slice('public/'.length)
        out.push({
          path: child,
          url: `__site/${site.split('/').map(encodeURIComponent).join('/')}`,
          frames: false
        })
      }
      if (out.length >= 200) return
    }
  }
  for (const e of await readProjectDir(dir, `${FRAMES_DIR}/assets`).catch(() => []))
    if (e.isFile() && MEDIA.test(e.name))
      out.push({
        path: `${FRAMES_DIR}/assets/${e.name}`,
        url: `assets/${encodeURIComponent(e.name)}`,
        frames: true
      })
  await walk('public', 0)
  return out
}

/* ---------- the site's style, edited directly ---------- */

export interface StyleVar {
  name: string
  value: string
  /** The comment after it in style.css, if any ("page", "body copy"). */
  note: string
  kind: 'colour' | 'font' | 'size'
}

const STYLE_FILE = `${FRAMES_DIR}/style.css`
const GOOGLE_FONTS = FONTS.map((f) => f.family)
const VAR_NAME = /^--[a-z0-9-]{1,40}$/i
const COLOUR = /^(#[0-9a-f]{3,8}|(rgb|rgba|hsl|hsla|oklch|oklab|color)\(.*\))$/i

/** The first `:root { … }` block of style.css: where it starts and ends. */
function rootBlock(css: string): { start: number; end: number } | null {
  const m = /:root\s*\{/.exec(css)
  if (!m) return null
  const end = css.indexOf('}', m.index)
  return end < 0 ? null : { start: m.index + m[0].length, end }
}

/** The variables at the top of style.css (colours, fonts, sizes), in file order. */
export async function styleVars(dir: string): Promise<StyleVar[]> {
  const css = await readProjectFile(dir, STYLE_FILE)
  const block = css ? rootBlock(css) : null
  if (!css || !block) return []
  const body = css.slice(block.start, block.end)
  const out: StyleVar[] = []
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);[ \t]*(?:\/\*\s*(.*?)\s*\*\/)?/gi
  for (let m; (m = re.exec(body));) {
    const value = m[2].trim()
    out.push({
      name: m[1],
      value,
      note: m[3] ?? '',
      kind: COLOUR.test(value) ? 'colour' : /font|mono|family/i.test(m[1]) ? 'font' : 'size'
    })
  }
  return out
}

/** Sets one variable in style.css: every frame that uses it changes with it. */
export async function setStyleVar(dir: string, name: string, value: string): Promise<void> {
  if (!VAR_NAME.test(name)) throw new Error('That is not a style variable.')
  const v = value.trim()
  if (!v || v.length > 200 || /[;{}<>]/.test(v))
    throw new Error('That value can’t go in the style.')
  const css = await readProjectFile(dir, STYLE_FILE)
  const block = css ? rootBlock(css) : null
  if (!css || !block) throw new Error('There is no site style yet.')
  const body = css.slice(block.start, block.end)
  const re = new RegExp(`(${name.replace(/-/g, '\\-')}\\s*:\\s*)[^;]+;`)
  if (!re.test(body)) throw new Error('That variable isn’t in the site style.')
  const next = body.replace(re, (_, head: string) => `${head}${v};`)
  let out = css.slice(0, block.start) + next + css.slice(block.end)
  // A Google font picked for a font variable: make sure it's loaded.
  const family = /^["']?([A-Za-z0-9 ]{2,40})["']?/.exec(v)?.[1]
  if (/font|mono|family/i.test(name) && family && GOOGLE_FONTS.includes(family)) {
    const param = family.replace(/ /g, '+')
    if (!out.includes(`family=${param}`))
      out = `@import url("https://fonts.googleapis.com/css2?family=${param}:wght@300;400;500;600;700&display=swap");\n${out}`
  }
  await writeProjectFile(dir, STYLE_FILE, out)
}

/* ---------- style changes that aren't on the site yet ---------- */

/** style.css as the site's look was when it was last on the site (matched or applied). */
const STYLE_BASE = `${ARTIFACTS_DIR}/style.base.css`

export interface StyleChange {
  name: string
  /** Empty for a variable that's new. */
  before: string
  after: string
}

/** Variables of a style sheet's first `:root` block, by name. */
function varsOf(css: string): Map<string, string> {
  const block = rootBlock(css)
  const out = new Map<string, string>()
  if (!block) return out
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi
  for (let m, body = css.slice(block.start, block.end); (m = re.exec(body));)
    out.set(m[1], m[2].trim())
  return out
}

/**
 * What changed in the site's style since it was last on the site. The first time a style
 * is seen, it's taken as the site's look as it is (nothing to apply).
 */
export async function styleChanges(dir: string): Promise<StyleChange[]> {
  const now = await readProjectFile(dir, STYLE_FILE)
  if (now === null) return []
  const base = await readProjectFile(dir, STYLE_BASE)
  if (base === null) {
    await writeProjectFile(dir, STYLE_BASE, now)
    return []
  }
  const before = varsOf(base)
  const out: StyleChange[] = []
  for (const [name, after] of varsOf(now))
    if (before.get(name) !== after) out.push({ name, before: before.get(name) ?? '', after })
  return out
}

/** The style changes are on the site now: they become the new starting point. */
export async function styleApplied(dir: string): Promise<void> {
  const now = await readProjectFile(dir, STYLE_FILE)
  if (now !== null) await writeProjectFile(dir, STYLE_BASE, now)
}

/**
 * Style changes the person chose not to apply yet: the page is built with the site's
 * current look, so it matches the rest of the site.
 */
function keepSection(changes: StyleChange[]): string[] {
  if (!changes.length) return []
  return [
    '',
    '## Site style: keep the site’s current look',
    '',
    'The board’s style has changes that are not on the site yet, and the person chose not to apply them now. Build with the project’s current design tokens, so this page matches the rest of the site. Where the frame shows a changed value, use the site’s value instead:',
    '',
    ...changes.map(
      (c) =>
        `- \`${c.name}\`: use the site’s \`${c.before || '(no such token: leave it out)'}\`, not the board’s \`${c.after}\``
    )
  ]
}

/** The brief's section about style changes to carry across the whole site. */
function styleSection(changes: StyleChange[]): string[] {
  if (!changes.length) return []
  return [
    '',
    '## Site style changes to apply across the whole site',
    '',
    'The person changed the site’s style on the Artifacts board. Apply these to the project’s own design tokens so every page follows, not only the page you build:',
    '',
    ...changes.map(
      (c) => `- \`${c.name}\`: ${c.before ? `\`${c.before}\` → ` : 'new: '}\`${c.after}\``
    ),
    '',
    'Find where this project keeps its look, whatever the framework: a Tailwind theme (`@theme` in CSS or `tailwind.config`), CSS variables in a global stylesheet, a theme file (MUI, Chakra, styled-components), SCSS variables, or plain CSS. Change the values there (map each variable to the matching token by meaning: `--brand` is the brand or primary colour, `--r-btn` the button radius, `--font` the body font), including a font’s import. Then look for the same values written out by hand in components and change them too. Don’t restyle anything else.'
  ]
}

/* ---------- pages of the board ---------- */

export interface BoardPage {
  id: string
  name: string
  /** The site address this page stands for (/, /pricing), if set. */
  route?: string
  /** An icon name from the page icon set (shown in the page list). */
  icon?: string
}
const PAGES = `${ARTIFACTS_DIR}/pages.json`
const PAGE_ONE: BoardPage = { id: 'page-1', name: 'Page 1' }
const STYLE_PAGE: BoardPage = { id: 'site-style', name: 'Site style' }
const COMPONENTS_PAGE: BoardPage = { id: 'components', name: 'Components' }
/** Pages Forge keeps for itself: the style frame, and the component sheets. */
const SYSTEM_PAGES = [STYLE_PAGE.id, COMPONENTS_PAGE.id]
const isSystemName = (name: string): boolean =>
  [STYLE_PAGE.name, COMPONENTS_PAGE.name].some((n) => n.toLowerCase() === name.trim().toLowerCase())

/** The person's first page: where frames without a page go. */
function homePage(pages: BoardPage[]): string {
  return (pages.find((p) => !SYSTEM_PAGES.includes(p.id)) ?? pages[0]).id
}

/** Component sheets fill rows of three, in the order they're made. Exported for tests. */
export function sheetSpot(placed: Box[], size: { w: number; h: number }): { x: number; y: number } {
  const n = placed.length
  const col = n % 3
  const above = placed.filter((_, i) => i < n - col)
  const y = above.length ? Math.max(...above.map((f) => f.y + f.h)) + GAP : 0
  return freeSpot(placed, size.w, size.h, {
    x: col * (size.w + GAP),
    y: col ? placed[n - col].y : y
  })
}

function pageId(name: string, pages: BoardPage[]): string {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'page'
  let id = base
  for (let n = 2; pages.some((p) => p.id === id); n++) id = `${base}-${n}`
  return id
}

/** The board's pages, in order (at least one). */
export async function readPages(dir: string): Promise<BoardPage[]> {
  try {
    const raw = await readProjectFile(dir, PAGES)
    const list = raw ? (JSON.parse(raw) as { pages?: BoardPage[] }).pages : null
    const ok = (list ?? []).filter(
      (p) => p && typeof p.id === 'string' && typeof p.name === 'string'
    )
    return ok.length ? ok : [PAGE_ONE]
  } catch {
    return [PAGE_ONE]
  }
}
async function writePages(dir: string, pages: BoardPage[]): Promise<void> {
  await writeProjectFile(dir, PAGES, JSON.stringify({ pages }, null, 2))
}

export type PageOp =
  | { op: 'add'; name: string }
  | { op: 'rename'; id: string; name: string }
  | { op: 'route'; id: string; route: string }
  | { op: 'icon'; id: string; icon: string }
  | { op: 'order'; ids: string[] }
  | { op: 'remove'; id: string }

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
      const page = { id: pageId(name, pages), name }
      await writePages(dir, [...pages, page])
      return { id: page.id }
    }
    if (change.op === 'rename' || change.op === 'route' || change.op === 'icon') {
      const p = pages.find((x) => x.id === change.id)
      if (!p) throw new Error('That page is gone.')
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
  const pages = (await readPages(dir)).filter((p) => !SYSTEM_PAGES.includes(p.id))
  const board = await readBoard(dir)
  const home = homePage(await readPages(dir))
  const count = (id: string): number =>
    Object.values(board).filter((e) => (e.page ?? home) === id).length
  const list = pages
    .map((p) => `"${p.name}"${p.route ? ` (${p.route})` : ''}: ${count(p.id)} frames`)
    .join('; ')
  return ` The board has pages, like a design tool: ${list}. Put each new frame on the page it belongs to with page="…" in its first line: an existing page by its name, or a new name for a new topic or site page (e.g. page="Pricing"), which the board makes. Keep one page per site page or topic; don't pile unrelated frames onto one page. "Site style" and "Components" are Forge's own pages: never put frames there.`
}

/** The name of the page the board is showing, for the AI. */
export async function boardPageName(projectId: string, dir: string): Promise<string | null> {
  const id = lookingPage.get(projectId)
  // Looking at Site style or Components: new sketches don't go there.
  if (!id || SYSTEM_PAGES.includes(id)) return null
  return (await readPages(dir)).find((p) => p.id === id)?.name ?? null
}

/* ---------- sketches from the Preview go to the page with its address ---------- */

/** Project id: the page new frames from the current message go to (it matched the Preview). */
const turnPage = new Map<string, string>()
export function setTurnPage(projectId: string, page: string | null): void {
  if (page) turnPage.set(projectId, page)
  else turnPage.delete(projectId)
}

const normal = (path: string): string =>
  (path.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/').toLowerCase()

/** The board page whose site address is this path (/pricing), if any. */
export async function pageForRoute(dir: string, path: string): Promise<BoardPage | null> {
  return (await readPages(dir)).find((p) => p.route && normal(p.route) === normal(path)) ?? null
}
