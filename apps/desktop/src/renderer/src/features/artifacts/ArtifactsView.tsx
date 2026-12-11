import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  ArtifactComponent,
  ArtifactFrame,
  ArtifactNote,
  ArtifactNoteKind,
  Artifacts,
  ArtifactSize
} from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@renderer/components/ui/alert-dialog'
import { cn } from '@renderer/lib/cn'
import { queryClient, unwrap } from '@renderer/lib/query'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { FONTS, fontStack } from '@shared/fonts'
import { useArtifacts } from '@renderer/queries/artifacts'
import { useCurrentModel } from '@renderer/queries/models'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'
import { useChatTarget } from '@renderer/features/chat/composerOptions'
import {
  addElement,
  thumbnail,
  toInputs,
  toSent,
  type Draft
} from '@renderer/features/attachments/useAttachments'

// Artifacts: a board where the AI sketches frames (standalone pages) to try ideas before
// anything is built. Frames come from the chat in Artifacts mode; the person moves them,
// pins notes (animations, rules, comments) and presses Build this on the one they want.
// The site doesn't change until then. Frame files live in .forge/artifacts (main process).

type Tool = 'select' | 'hand' | 'note' | 'frame' | 'draw'
/** Ready-made animation notes. */
const MOTIONS = [
  'Fade up as it scrolls into view',
  'Stagger: items appear one after another',
  'Parallax: the image moves slower than the page',
  'Lift slightly with a shadow on hover',
  'Count up the numbers when they appear',
  'Scroll sideways continuously (marquee)'
]
/** What a frame says is under a point. */
type Hit = {
  image: boolean
  selector?: string
  tag?: string
  text?: string
  html?: string
  rect?: { x: number; y: number; w: number; h: number }
}
/** Sides and corners a frame resizes by, like a design tool's frame. */
type Edge = 'l' | 'r' | 't' | 'b' | 'lt' | 'rt' | 'lb' | 'rb'
const EDGES: Edge[] = ['l', 'r', 't', 'b', 'lt', 'rt', 'lb', 'rb']
/** A line drawn over a frame, in the frame's own pixels. */
type Stroke =
  | { kind?: 'line'; color: string; size: number; pts: [number, number][] }
  | { kind: 'text'; color: string; size: number; pts: [[number, number]]; text: string }
const INKS = ['#111111', '#e5484d', '#0b72e7']
interface Rect {
  x: number
  y: number
  w: number
  h: number
}
/** An element the person clicked inside a frame (from the frame helper, frame-helper.ts). */
interface Picked {
  frame: string
  selector: string
  tag: string
  text: string
  html: string
  rect: Rect
  /** A picture of it, taken when it was clicked (while it's outlined). */
  image: Uint8Array | null
}
interface TextEdit {
  frame: string
  selector: string
  before: string
  after: string
  /** A picture of the text where it sits, taken when it was retyped (for the chip). */
  image: Uint8Array | null
}
interface View {
  x: number
  y: number
  z: number
}

/**
 * Frames that go with the chosen ones: in the same group but a different size (the phone
 * version of a page, say). Other options of the same size are alternatives, and
 * "· Current" is how the site looks now, so neither is sent.
 */
function companions(chosen: ArtifactFrame[], frames: ArtifactFrame[]): ArtifactFrame[] {
  return frames.filter(
    (f) =>
      !chosen.includes(f) &&
      !/·\s*current\s*$/i.test(f.name) &&
      chosen.some((c) => c.group === f.group && c.size !== f.size)
  )
}

const KIND: Record<ArtifactNoteKind, { label: string; icon: string }> = {
  animation: { label: 'Animation', icon: 'play-circle' },
  rule: { label: 'Rule', icon: 'shield' },
  comment: { label: 'Comment', icon: 'comment' }
}
const SIZE_LABEL: Record<ArtifactSize, string> = {
  desktop: 'Desktop 1280',
  tablet: 'Tablet 768',
  phone: 'Phone 390',
  section: 'Section'
}
/** A new frame's size before anything is in it (same as the main process's). */
const NEW_SIZE: Record<ArtifactSize, { w: number; h: number }> = {
  desktop: { w: 1280, h: 800 },
  tablet: { w: 768, h: 1024 },
  phone: { w: 390, h: 800 },
  section: { w: 1280, h: 560 }
}
const FRAME_SIZE_KEY = 'forge.artifacts.frameSize'
const EXAMPLES = [
  'Show me 3 directions for the homepage hero',
  'Sketch the pricing page, one light and one dark',
  'What could the menu look like on a phone?'
]

const save = async (
  projectId: string,
  id: string,
  patch: Parameters<typeof window.forge.artifacts.update>[2]
): Promise<void> => {
  await unwrap(window.forge.artifacts.update(projectId, id, patch))
  void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
}

export function ArtifactsView({
  projectId,
  active
}: {
  projectId: string
  active: boolean
}): React.JSX.Element {
  const data = useArtifacts(projectId, active)
  const allFrames = useMemo(() => data?.frames ?? [], [data])
  // Pages of the board, like a design tool's pages: one is shown at a time (remembered).
  const pages = useMemo(() => data?.pages ?? [], [data])
  const pageKey = `forge.artifacts.page.${projectId}`
  const [pageSel, setPageSel] = useState<string | null>(() => {
    try {
      return localStorage.getItem(pageKey)
    } catch {
      return null
    }
  })
  const page =
    (pages.some((p) => p.id === pageSel) ? pageSel : null) ??
    (pages.find((p) => !SYSTEM_PAGES.includes(p.id)) ?? pages[0])?.id ??
    'page-1'
  const showPage = (id: string): void => {
    setPageSel(id)
    try {
      localStorage.setItem(pageKey, id)
    } catch {
      // Not remembered this time.
    }
  }
  const frames = useMemo(() => allFrames.filter((f) => f.page === page), [allFrames, page])
  // Components: the one selected in a frame, or a plain element (to make into one).
  const [inst, setInst] = useState<Instance | null>(null)
  const [elSel, setElSel] = useState<Spot | null>(null)
  const board = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>({ x: 60, y: 80, z: 0.35 })
  const [tool, setTool] = useState<Tool>('select')
  // The frame tool: which size it drops (remembered), and where its outline is (board pixels).
  const [frameSize, setFrameSize] = useState<ArtifactSize>(() => {
    try {
      const v = localStorage.getItem(FRAME_SIZE_KEY)
      return v && v in NEW_SIZE ? (v as ArtifactSize) : 'desktop'
    } catch {
      return 'desktop'
    }
  })
  const chooseSize = (s: ArtifactSize): void => {
    setFrameSize(s)
    try {
      localStorage.setItem(FRAME_SIZE_KEY, s)
    } catch {
      // Not remembered this time.
    }
    setTool('frame')
  }
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null)
  // Selected frames. One: clicks go inside it (pick an element, retype text). Several
  // (Shift-click, or a box dragged on the board): they move, build and delete together.
  const [selIds, setSelIds] = useState<string[]>([])
  const sel = selIds.length === 1 ? selIds[0] : null
  const setSel = useCallback((id: string | null) => setSelIds(id ? [id] : []), [])
  const toggleSel = (id: string): void =>
    setSelIds((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  // The box being dragged on the board to select frames (board pixels).
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  // Where frames are while being dragged (saved when the drag ends).
  const [moving, setMoving] = useState<Record<string, { x: number; y: number }>>({})
  // While anything is dragged, frames ignore the mouse so the release always reaches the board.
  const [dragging, setDragging] = useState(false)
  const [note, setNote] = useState<{
    frame: string
    x: number
    y: number
    left: number
    top: number
  } | null>(null)
  const [building, setBuilding] = useState<{ ids: string[]; image: Uint8Array | null } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const setDraft = useUi((s) => s.setDraft)
  const setTarget = useChatTarget((s) => s.setTarget)
  const model = useCurrentModel()
  // Inside the selected frame: picked elements go to the chat as chips; retyped text waits here.
  const frameEls = useRef(new Map<string, HTMLIFrameElement>())
  const [edits, setEdits] = useState<TextEdit[]>([])
  const [reloads, setReloads] = useState<Record<string, number>>({})
  // Frames the AI is writing: what has arrived so far, passed on to their live pages.
  const liveHtml = useRef(new Map<string, string>())
  useEffect(
    () =>
      window.forge.artifacts.onDraft(({ projectId: p, id, html }) => {
        if (p !== projectId) return
        liveHtml.current.set(id, html)
        frameEls.current
          .get(id)
          ?.contentWindow?.postMessage({ forge: 'artifacts', type: 'html', html }, '*')
      }),
    [projectId]
  )
  // Each frame's page height, as its page reports it: frames show the whole page.
  const [heights, setHeights] = useState<Record<string, number>>({})
  // Saved too (once it settles), so frames below move down and nothing overlaps.
  const heightTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const saveHeight = (id: string, h: number): void => {
    clearTimeout(heightTimers.current.get(id))
    heightTimers.current.set(
      id,
      setTimeout(() => {
        // The board as it is now (this timer outlives the render that set it).
        const now = queryClient.getQueryData<Artifacts>(['artifacts', projectId])
        const f = now?.frames.find((x) => x.id === id)
        if (!f || f.fixed || Math.abs(f.h - h) <= 4) return
        void window.forge.artifacts
          .update(projectId, id, { h })
          .then(() => queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] }))
      }, 800)
    )
  }

  // A note being dragged to a new spot on its frame (frame pixels), saved when it's dropped.
  const [noteAt, setNoteAtState] = useState<{ id: string; x: number; y: number } | null>(null)
  const noteAtRef = useRef<typeof noteAt>(null)
  const setNoteAt = (v: typeof noteAt): void => {
    noteAtRef.current = v
    setNoteAtState(v)
  }
  // The side panel's width: drag its left edge (remembered on this computer).
  const [panelW, setPanelW] = useState(() => {
    try {
      const v = Number(localStorage.getItem('forge.artifacts.panelWidth'))
      return v >= 220 && v <= 560 ? v : 280
    } catch {
      return 280
    }
  })
  const setPanel = (w: number): void => {
    const v = Math.round(Math.min(560, Math.max(220, w)))
    setPanelW(v)
    try {
      localStorage.setItem('forge.artifacts.panelWidth', String(v))
    } catch {
      // Not remembered this time.
    }
  }
  const startPanelResize = (e: React.MouseEvent): void => {
    e.preventDefault()
    const x0 = e.clientX,
      w0 = panelW
    const move = (m: MouseEvent): void => setPanel(w0 + (x0 - m.clientX))
    const up = (): void => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      setDragging(false)
    }
    setDragging(true)
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }
  // style.css changed (the editor or the AI): every frame swaps it in place, no reload.
  const styleSeen = useRef<number | null>(null)
  useEffect(() => {
    const v = data?.styleVersion
    if (v === undefined) return
    if (styleSeen.current !== null && styleSeen.current !== v)
      frameEls.current.forEach((el) =>
        el.contentWindow?.postMessage({ forge: 'artifacts', type: 'style', v }, '*')
      )
    styleSeen.current = v
  }, [data?.styleVersion])
  // A component changed (on the board or by the AI): every frame redraws its instances.
  const componentsSeen = useRef<number | null>(null)
  useEffect(() => {
    const v = data?.componentsVersion
    if (v === undefined) return
    if (componentsSeen.current !== null && componentsSeen.current !== v)
      frameEls.current.forEach((el) =>
        el.contentWindow?.postMessage({ forge: 'artifacts', type: 'components', v }, '*')
      )
    componentsSeen.current = v
  }, [data?.componentsVersion])
  // A frame being resized by its handles (board pixels), saved when the drag ends.
  const [sizing, setSizingState] = useState<{
    id: string
    x: number
    y: number
    w: number
    h: number
  } | null>(null)
  // Also in a ref: the drag-end handler must see the size as last dragged.
  const sizingRef = useRef<typeof sizing>(null)
  const setSizing = (v: typeof sizing): void => {
    sizingRef.current = v
    setSizingState(v)
  }
  const at = (f: ArtifactFrame): ArtifactFrame => ({
    ...f,
    // A frame sized by hand keeps its height; others fit their page.
    ...(heights[f.id] && !f.fixed ? { h: heights[f.id] } : {}),
    ...moving[f.id],
    ...(sizing?.id === f.id ? { x: sizing.x, y: sizing.y, w: sizing.w, h: sizing.h } : {})
  })
  const shown = frames.map(at)
  const selected = shown.find((f) => f.id === sel) ?? null
  const many = shown.filter((f) => selIds.includes(f.id))

  /* ---------- view: fit, zoom, pan ---------- */
  const fit = (list = shown): void => {
    const r = board.current?.getBoundingClientRect()
    if (!r || !list.length) return
    const x0 = Math.min(...list.map((f) => f.x)),
      y0 = Math.min(...list.map((f) => f.y))
    const x1 = Math.max(...list.map((f) => f.x + f.w)),
      y1 = Math.max(...list.map((f) => f.y + f.h))
    const z = Math.min(
      1,
      Math.max(0.05, Math.min((r.width - 160) / (x1 - x0), (r.height - 200) / (y1 - y0)))
    )
    setView({
      z,
      x: (r.width - (x1 - x0) * z) / 2 - x0 * z,
      y: (r.height - (y1 - y0) * z) / 2 - y0 * z + 10
    })
  }
  // The first time the board shows, fit everything. After that, frames the AI adds are
  // brought into view (with the rest of their group) as they arrive.
  const known = useRef<Set<string> | null>(null)
  useEffect(() => {
    if (!active || !allFrames.length) return
    const seen = known.current
    known.current = new Set(allFrames.map((f) => f.id))
    const added = seen ? allFrames.filter((f) => !seen.has(f.id)) : frames
    if (!added.length) return
    // New frames on another page: show that page.
    const onPage = added[0].page
    const here = allFrames.filter((f) => f.page === onPage)
    const groups = new Set(added.map((f) => f.group))
    const focus = seen ? here.filter((f) => groups.has(f.group)) : here
    const t = setTimeout(() => {
      if (seen && onPage !== page) showPage(onPage)
      fit(focus)
    }, 0)
    if (seen && added.length === 1) setSel(added[0].id)
    return () => clearTimeout(t)
  }, [allFrames, active]) // eslint-disable-line react-hooks/exhaustive-deps
  // Switching pages: fit what's on the new one.
  const pageSeen = useRef(page)
  useEffect(() => {
    if (pageSeen.current === page) return
    pageSeen.current = page
    const t = setTimeout(() => fit(frames), 0)
    return () => clearTimeout(t)
  }, [page]) // eslint-disable-line react-hooks/exhaustive-deps

  const zoomAt = (factor: number, cx?: number, cy?: number): void => {
    const r = board.current?.getBoundingClientRect()
    if (!r) return
    const px = cx ?? r.width / 2,
      py = cy ?? r.height / 2
    setView((v) => {
      const z = Math.min(2, Math.max(0.05, v.z * factor))
      return { z, x: px - ((px - v.x) * z) / v.z, y: py - ((py - v.y) * z) / v.z }
    })
  }
  // Pinch or Cmd/Ctrl + scroll zooms; plain scrolling moves around.
  useEffect(() => {
    const el = board.current
    if (!el) return
    const onWheel = (e: WheelEvent): void => {
      // Panels over the board (Images, notes) scroll themselves.
      if ((e.target as HTMLElement).closest('.art-images, .art-pop, .art-edits')) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey)
        zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top)
      else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Space held: move around, whatever the tool.
  const [space, setSpace] = useState(false)
  useEffect(() => {
    if (!active) return
    const down = (e: KeyboardEvent): void => {
      const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable]')
      if (typing) return
      if (e.code === 'Space') setSpace(true)
      if (e.key === 'v') setTool('select')
      if (e.key === 'h') setTool('hand')
      if (e.key === 'n') setTool('note')
      if (e.key === 'd') setTool('draw')
      if (e.key === 'f') setTool('frame')
      if (e.key === 'Escape') {
        setTool('select')
        setGhost(null)
        setSelIds((s) => (s.length > 1 ? [] : s))
      }
      if (e.key === '!' || (e.shiftKey && e.key === '1')) fit()
    }
    const up = (e: KeyboardEvent): void => {
      if (e.code === 'Space') setSpace(false)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  })

  // Tell Forge where the board is looking, so frames the AI makes land in view.
  useEffect(() => {
    if (!active) return
    const t = setTimeout(() => {
      const r = board.current?.getBoundingClientRect()
      if (r)
        window.forge.artifacts.looking(
          projectId,
          { x: (r.width / 2 - view.x) / view.z, y: (r.height / 2 - view.y) / view.z },
          page
        )
    }, 400)
    return () => clearTimeout(t)
  }, [view, active, projectId, page])

  /** A point on screen, in board pixels. */
  const toBoard = (e: { clientX: number; clientY: number }): { x: number; y: number } => {
    const r = board.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left - view.x) / view.z, y: (e.clientY - r.top - view.y) / view.z }
  }

  // Set below (it needs state declared later); the drag handler calls it on drop.
  const moveToPageRef = useRef<(ids: string[], to: string) => Promise<void>>(async () => undefined)
  /* ---------- dragging: the board, a frame, several frames, or a selection box ---------- */
  const drag = useRef<
    | { kind: 'pan'; x: number; y: number; vx: number; vy: number }
    | { kind: 'box'; x: number; y: number; base: string[] }
    | { kind: 'note'; frame: string; id: string; x: number; y: number; nx: number; ny: number }
    | {
        kind: 'size'
        id: string
        /** Which sides move: l(eft), r(ight), t(op), b(ottom), or a corner. */
        edge: Edge
        x: number
        y: number
        /** The frame as it was when the drag started (board pixels). */
        fx: number
        fy: number
        w: number
        h: number
      }
    | {
        kind: 'move'
        ids: string[]
        x: number
        y: number
        from: Record<string, { x: number; y: number }>
        moved: boolean
      }
    | null
  >(null)
  useEffect(() => {
    const move = (e: MouseEvent): void => {
      const d = drag.current
      if (!d) return
      if (d.kind === 'pan') {
        setView((v) => ({ ...v, x: d.vx + e.clientX - d.x, y: d.vy + e.clientY - d.y }))
        return
      }
      if (d.kind === 'note') {
        const f = shown.find((x) => x.id === d.frame)
        if (!f) return
        // Stays inside its frame.
        setNoteAt({
          id: d.id,
          x: Math.round(Math.min(f.w - 12, Math.max(0, d.nx + (e.clientX - d.x) / view.z))),
          y: Math.round(Math.min(f.h - 12, Math.max(0, d.ny + (e.clientY - d.y) / view.z)))
        })
        return
      }
      if (d.kind === 'size') {
        const dx = (e.clientX - d.x) / view.z,
          dy = (e.clientY - d.y) / view.z
        const clampW = (w: number): number => Math.round(Math.min(2560, Math.max(320, w)))
        const clampH = (h: number): number => Math.round(Math.min(20000, Math.max(160, h)))
        let { fx: x, fy: y, w, h } = d
        // Dragging the left or top side moves that side: the opposite one stays put.
        if (d.edge.includes('r')) w = clampW(d.w + dx)
        if (d.edge.includes('l')) {
          w = clampW(d.w - dx)
          x = d.fx + d.w - w
        }
        if (d.edge.includes('b')) h = clampH(d.h + dy)
        if (d.edge.includes('t')) {
          h = clampH(d.h - dy)
          y = d.fy + d.h - h
        }
        setSizing({ id: d.id, x: Math.round(x), y: Math.round(y), w, h })
        return
      }
      if (d.kind === 'box') {
        const at = toBoard(e)
        const b = {
          x: Math.min(d.x, at.x),
          y: Math.min(d.y, at.y),
          w: Math.abs(at.x - d.x),
          h: Math.abs(at.y - d.y)
        }
        setBox(b)
        // Every frame the box touches, added to what was selected with Shift.
        const inBox = shown
          .filter((f) => f.x < b.x + b.w && f.x + f.w > b.x && f.y < b.y + b.h && f.y + f.h > b.y)
          .map((f) => f.id)
        setSelIds([...new Set([...d.base, ...inBox])])
        return
      }
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return
      d.moved = true
      const dx = (e.clientX - d.x) / view.z,
        dy = (e.clientY - d.y) / view.z
      setMoving(
        Object.fromEntries(d.ids.map((id) => [id, { x: d.from[id].x + dx, y: d.from[id].y + dy }]))
      )
    }
    const up = (e?: MouseEvent): void => {
      const d = drag.current
      drag.current = null
      setDragging(false)
      setBox(null)
      // Frames dropped on a page in the page list move to that page.
      const target =
        d?.kind === 'move' && d.moved && e
          ? (document
              .elementFromPoint(e.clientX, e.clientY)
              ?.closest('[data-page-id]') as HTMLElement | null)
          : null
      if (target?.dataset.pageId && target.dataset.pageId !== page && d?.kind === 'move') {
        setMoving({})
        void moveToPageRef.current(d.ids, target.dataset.pageId)
        return
      }
      if (d?.kind === 'note') {
        const at = noteAtRef.current
        setNoteAt(null)
        const f = frames.find((x) => x.id === d.frame)
        if (!at || !f) return
        const notes = f.notes.map((n) => (n.id === at.id ? { ...n, x: at.x, y: at.y } : n))
        queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
          old
            ? { ...old, frames: old.frames.map((x) => (x.id === f.id ? { ...x, notes } : x)) }
            : old
        )
        void save(projectId, f.id, { notes }).catch((e: Error) => setError(e.message))
        return
      }
      if (d?.kind === 'size') {
        const s = sizingRef.current
        if (!s) return
        // Keep the new size on screen, then save it: it now keeps this height.
        queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
          old
            ? {
                ...old,
                frames: old.frames.map((f) =>
                  f.id === s.id ? { ...f, x: s.x, y: s.y, w: s.w, h: s.h, fixed: true } : f
                )
              }
            : old
        )
        setSizing(null)
        void window.forge.artifacts
          .update(projectId, s.id, { x: s.x, y: s.y, w: s.w, h: s.h, fixed: true })
          .then((res) => {
            if (!res.success) setError(res.error.message)
            return queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
          })
        return
      }
      if (d?.kind !== 'move' || !d.moved) return
      const moved = moving
      // Keep the new places on screen right away, then save them one after another.
      queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
        old
          ? { ...old, frames: old.frames.map((f) => (moved[f.id] ? { ...f, ...moved[f.id] } : f)) }
          : old
      )
      setMoving({})
      void (async () => {
        for (const [id, p] of Object.entries(moved)) {
          const res = await window.forge.artifacts.update(projectId, id, p)
          if (!res.success) setError(res.error.message)
        }
        await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
      })()
    }
    const lost = (): void => up()
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    // Released outside the window (or the window lost focus): the drag ends there.
    window.addEventListener('blur', lost)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('blur', lost)
    }
  }, [view, moving, projectId, shown, page]) // eslint-disable-line react-hooks/exhaustive-deps

  const startMove = (ids: string[], e: React.MouseEvent): void => {
    e.preventDefault()
    setDragging(true)
    drag.current = {
      kind: 'move',
      ids,
      x: e.clientX,
      y: e.clientY,
      from: Object.fromEntries(
        ids.map((id) => {
          const f = shown.find((x) => x.id === id)!
          return [id, { x: f.x, y: f.y }]
        })
      ),
      moved: false
    }
  }

  /** The frame tool: drop a frame where the outline is (or the nearest free spot). */
  const drop = (e: React.MouseEvent): void => {
    e.stopPropagation()
    const at = toBoard(e)
    setGhost(null)
    setTool('select')
    void addFrame(frameSize, at)
  }
  const onBoardDown = (e: React.MouseEvent): void => {
    if (tool === 'frame' && !space) return drop(e)
    if (e.target !== e.currentTarget && !(e.target as HTMLElement).classList.contains('art-world'))
      return
    setNote(null)
    // With the Select tool, dragging on empty board draws a box that selects frames
    // (Shift adds to the selection); the hand tool, Space or scrolling moves the board.
    if (tool === 'select' && !space) {
      const keep = e.shiftKey || e.metaKey ? selIds : []
      setSelIds(keep)
      drag.current = { kind: 'box', ...toBoard(e), base: keep }
      setDragging(true)
      return
    }
    drag.current = { kind: 'pan', x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }
    setDragging(true)
  }

  /* ---------- drawing on a frame, for the AI to turn into a design ---------- */
  // `sent`: the frame's version when it went to the AI; the drawing clears once the
  // redesigned frame arrives (a new version).
  const [sketch, setSketch] = useState<{
    frame: string
    strokes: Stroke[]
    sent?: number
  } | null>(null)
  const [ink, setInk] = useState(INKS[0])
  // What the person wants the sketch to become (optional): goes first in the message.
  const [sketchAsk, setSketchAsk] = useState('')
  const drawing = useRef(false)
  const framePoint = (
    f: ArtifactFrame,
    e: { clientX: number; clientY: number }
  ): [number, number] => {
    const r = board.current!.getBoundingClientRect()
    return [
      Math.round((e.clientX - r.left - view.x) / view.z - f.x),
      Math.round((e.clientY - r.top - view.y) / view.z - f.y)
    ]
  }
  // The draw tool's pen, or its text: click on the frame and type a label.
  const [pen, setPen] = useState<'line' | 'text' | 'move'>('line')
  // The draw tool's Select: one line or label picked, and the drag moving it.
  const [mark, setMark] = useState<number | null>(null)
  const moving2 = useRef<{ i: number; from: [number, number]; pts: [number, number][] } | null>(
    null
  )
  const [typing, setTyping] = useState<{
    frame: string
    x: number
    y: number
    value: string
  } | null>(null)
  // The label being typed, also in a ref: a click elsewhere both blurs the box and starts
  // the next label, and only one of them may save it.
  const typingRef = useRef<typeof typing>(null)
  const startTyping = (t: NonNullable<typeof typing>): void => {
    typingRef.current = t
    setTyping(t)
  }
  const addText = (): void => {
    const t = typingRef.current
    typingRef.current = null
    setTyping((cur) => (cur === t ? null : cur))
    if (!t?.value.trim()) return
    const label: Stroke = {
      kind: 'text',
      color: ink,
      size: Math.max(14, 18 / view.z),
      pts: [[t.x, t.y]],
      text: t.value.trim()
    }
    setSketch((s) => ({
      frame: t.frame,
      strokes: s?.frame === t.frame ? [...s.strokes, label] : [label]
    }))
  }
  /** The line or label under a point (frame pixels), topmost first. */
  const markAt = (pt: [number, number]): number | null => {
    const list = sketch?.strokes ?? []
    const near = 10 / view.z
    for (let i = list.length - 1; i >= 0; i--) {
      const m = list[i]
      if (m.kind === 'text') {
        const [x, y] = m.pts[0]
        const w = m.text.length * m.size * 0.6
        if (
          pt[0] >= x - near &&
          pt[0] <= x + w + near &&
          pt[1] >= y - near &&
          pt[1] <= y + m.size * 1.3 + near
        )
          return i
      } else if (m.pts.some(([x, y]) => Math.hypot(x - pt[0], y - pt[1]) < near + m.size)) return i
    }
    return null
  }
  const startStroke = (f: ArtifactFrame, e: React.MouseEvent): void => {
    e.preventDefault()
    if (pen === 'move') {
      const pt = framePoint(f, e)
      const i = sketch?.frame === f.id ? markAt(pt) : null
      setMark(i)
      if (i !== null && sketch) {
        drawing.current = true
        moving2.current = { i, from: pt, pts: sketch.strokes[i].pts }
      }
      return
    }
    setMark(null)
    if (pen === 'text') {
      addText()
      const [x, y] = framePoint(f, e)
      setSel(f.id)
      startTyping({ frame: f.id, x, y, value: '' })
      return
    }
    drawing.current = true
    // Lines keep the same width on screen whatever the zoom.
    const stroke: Stroke = { color: ink, size: Math.max(2, 3 / view.z), pts: [framePoint(f, e)] }
    setSel(f.id)
    setSketch((s) => ({
      frame: f.id,
      strokes: s?.frame === f.id ? [...s.strokes, stroke] : [stroke]
    }))
  }
  // The redesigned frame arrived: the drawing has done its job.
  useEffect(() => {
    if (sketch?.sent === undefined) return
    const f = frames.find((x) => x.id === sketch.frame)
    if (!f || (f.version !== sketch.sent && !f.drafting && !f.updating)) {
      const t = setTimeout(() => setSketch(null), 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [frames, sketch])
  useEffect(() => {
    if (!sketch || sketch.sent !== undefined) return
    const f = shown.find((x) => x.id === sketch.frame)
    const move = (e: MouseEvent): void => {
      if (!drawing.current || !f) return
      const pt = framePoint(f, e)
      const mv = moving2.current
      if (mv) {
        // Dragging a picked line or label: every point moves by the same amount.
        const dx = pt[0] - mv.from[0],
          dy = pt[1] - mv.from[1]
        setSketch((s) => {
          if (!s) return s
          const strokes = [...s.strokes]
          const m = strokes[mv.i]
          strokes[mv.i] = {
            ...m,
            pts: mv.pts.map(([x, y]) => [x + dx, y + dy])
          } as Stroke
          return { ...s, strokes }
        })
        return
      }
      setSketch((s) => {
        if (!s?.strokes.length) return s
        const last = s.strokes[s.strokes.length - 1]
        if (last.kind === 'text') return s
        return { ...s, strokes: [...s.strokes.slice(0, -1), { ...last, pts: [...last.pts, pt] }] }
      })
    }
    const up = (): void => {
      drawing.current = false
      moving2.current = null
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
  })
  /**
   * Turn into design: the frame is brought fully into view, pictured with the drawing on
   * it, and sent to the AI as a chip with what to do.
   */
  const designFromSketch = async (): Promise<void> => {
    const f = shown.find((x) => x.id === sketch?.frame)
    if (!f || !sketch?.strokes.length) return
    // No selection box in the picture.
    setMark(null)
    fit([f])
    await new Promise((r) => setTimeout(r, 350))
    const image = await pictureOf(f.id, null)
    const draft = await draftFor(
      f.id,
      { selector: 'body', tag: 'drawing', text: `Sketch on ${f.name}`, html: '' },
      image
    )
    // The drawing stays on the frame until the AI has redesigned it.
    setSketch({ ...sketch, sent: f.version })
    setTool('select')
    const ask = sketchAsk.trim()
    setSketchAsk('')
    const request = ask || 'Turn my sketch into a design.'
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      await addElement(projectId, {
        selector: 'body',
        tag: 'drawing',
        text: `Sketch on ${f.name}`,
        html: '',
        image: image ?? new Uint8Array(),
        frame: f.id
      })
      setDraft(request)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat
      .getState()
      .send(
        projectId,
        request,
        model.id,
        { inputs: toInputs([draft]), shown: toSent([draft]) },
        { target: 'artifacts' }
      )
  }

  const onFrameDown = (f: ArtifactFrame, e: React.MouseEvent): void => {
    if (space || tool === 'hand') return
    if (tool === 'frame') return drop(e)
    e.stopPropagation()
    if (tool === 'draw' && sketch?.sent === undefined) return startStroke(f, e)
    if (tool === 'note') {
      const r = board.current!.getBoundingClientRect()
      setNote({
        frame: f.id,
        x: Math.round((e.clientX - r.left - view.x) / view.z - f.x),
        y: Math.round((e.clientY - r.top - view.y) / view.z - f.y),
        left: Math.min(e.clientX - r.left + 12, r.width - 320),
        top: Math.min(e.clientY - r.top, r.height - 230)
      })
      return
    }
    // Shift- or Cmd-click adds the frame to the selection (or takes it out).
    if (e.shiftKey || e.metaKey) return toggleSel(f.id)
    // A click on a frame only selects it: from then on clicks go inside it (pick an
    // element, retype text). Frames move by dragging their name.
    if (sel !== f.id) {
      setHint('Click text to retype it · double-click anything to add it to the chat')
      setTimeout(() => setHint(null), 4000)
    }
    setSel(f.id)
  }

  /**
   * Puts a frame, or an element picked in one, into the chat box as a chip (with a
   * picture of it), like selecting on the Preview. The person then says what to change.
   */
  const viewNow = useRef(view)
  useEffect(() => {
    viewNow.current = view
  })
  const [hint, setHint] = useState<string | null>(null)
  const [picked, setPicked] = useState<Picked | null>(null)
  /** A picture of a frame (rect null) or of a spot in it, as it is on screen now. */
  const pictureOf = async (frameId: string, rect: Rect | null): Promise<Uint8Array | null> => {
    const el = frameEls.current.get(frameId)
    if (!el) return null
    const r = el.getBoundingClientRect()
    const z = viewNow.current.z
    const box = rect
      ? { x: r.left + rect.x * z, y: r.top + rect.y * z, w: rect.w * z, h: rect.h * z }
      : { x: r.left, y: r.top, w: r.width, h: r.height }
    // Only what's on screen can be pictured.
    const x0 = Math.max(0, box.x),
      y0 = Math.max(0, box.y)
    const x1 = Math.min(window.innerWidth, box.x + box.w)
    const y1 = Math.min(window.innerHeight, box.y + box.h)
    if (x1 - x0 < 2 || y1 - y0 < 2) return null
    return unwrap(
      window.forge.artifacts.capture({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 })
    ).catch(() => null)
  }
  /** The chip for a frame or an element in one: what the chat shows with the message. */
  const draftFor = async (
    frameId: string,
    info: { selector: string; tag: string; text: string; html: string },
    image: Uint8Array | null
  ): Promise<Draft> => {
    const bytes = image ?? new Uint8Array()
    const preview = image
      ? await thumbnail(new Blob([bytes as BlobPart], { type: 'image/png' }))
      : null
    return {
      id: crypto.randomUUID(),
      kind: 'element',
      preview,
      ...info,
      image: bytes,
      frame: frameId
    }
  }
  /** Puts a whole frame in the chat box as a chip; the person asks about it there. */
  const frameChip = async (f: ArtifactFrame): Promise<void> => {
    const image = await pictureOf(f.id, null)
    await addElement(projectId, {
      selector: 'body',
      tag: 'frame',
      text: f.name,
      html: '',
      image: image ?? new Uint8Array(),
      frame: f.id
    })
    setTarget(projectId, 'artifacts')
    setHint('Frame added to your message. Ask about it in the chat.')
    setTimeout(() => setHint(null), 2500)
  }

  /** Build this: a picture of the frame first (the dialog covers the board), for the chip. */
  const openBuild = async (all: string[]): Promise<void> => {
    // Component sheets aren't built: the Components button syncs them with the site.
    const ids = all.filter((id) => !id.startsWith('cmp-'))
    if (!ids.length) return
    const image = await pictureOf(ids[0], null)
    setBuilding({ ids, image })
  }

  /* ---------- frame actions ---------- */
  const askAbout = (f: ArtifactFrame): void => void frameChip(f)
  const duplicate = async (f: ArtifactFrame): Promise<void> => {
    const id = await unwrap(window.forge.artifacts.duplicate(projectId, f.id)).catch((e: Error) => {
      setError(e.message)
      return null
    })
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    if (id) setSel(id)
  }
  // Deleting happens at once; Undo brings the frames back for a few seconds after.
  const [undo, setUndo] = useState<{
    ids: string[]
    label: string
    /** A tidy: where the frames were, to put them back. */
    places?: Record<string, { x: number; y: number }>
  } | null>(null)
  const undoTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  /* ---------- pages ---------- */
  /**
   * Frames to another page, with their notes, keeping how they sit together, in free space
   * there (around `at` when pasted). Site style and Components take nothing.
   */
  const moveToPage = async (
    ids: string[],
    to: string,
    at?: { x: number; y: number }
  ): Promise<void> => {
    // From any page (cut on one, pasted on another), not only the one shown.
    const list = ids.filter((id) => {
      const f = allFrames.find((x) => x.id === id)
      return f && !isStyleFrame(f) && !f.id.startsWith('cmp-')
    })
    if (!list.length || SYSTEM_PAGES.includes(to)) return
    queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
      old
        ? { ...old, frames: old.frames.map((f) => (list.includes(f.id) ? { ...f, page: to } : f)) }
        : old
    )
    setSelIds([])
    const res = await window.forge.artifacts.move(projectId, list, to, at)
    if (!res.success) setError(res.error.message)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    const name = pages.find((p) => p.id === to)?.name ?? 'that page'
    setHint(`Moved ${list.length === 1 ? 'the frame' : `${list.length} frames`} to ${name}.`)
    setTimeout(() => setHint(null), 2500)
  }
  // Cut and paste: ⌘X takes the selected frames, ⌘V on another page puts them there
  // (around the middle of the view), notes and all. The app's Edit menu turns ⌘X and ⌘V
  // into cut and paste events (the keys never arrive), so those are handled too.
  const [cut, setCut] = useState<string[]>([])
  useEffect(() => {
    if (!active) return
    const typing = (t: EventTarget | null): boolean =>
      !!(t as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]')
    const doCut = (): boolean => {
      const ids = selIds.filter((id) => {
        const f = frames.find((x) => x.id === id)
        return f && !isStyleFrame(f) && !f.id.startsWith('cmp-')
      })
      if (!ids.length) return false
      setCut(ids)
      setHint(
        `Cut ${ids.length === 1 ? 'a frame' : `${ids.length} frames`}. Open another page and press ⌘V.`
      )
      setTimeout(() => setHint(null), 3500)
      return true
    }
    const doPaste = (): boolean => {
      if (!cut.length) return false
      if (SYSTEM_PAGES.includes(page)) {
        setHint('Frames can’t go on this page. Paste them on one of your pages.')
        setTimeout(() => setHint(null), 2500)
        return true
      }
      // The cut frames are on another page: look them up across the board.
      const ids = cut.filter((id) => allFrames.some((f) => f.id === id && f.page !== page))
      setCut([])
      const r = board.current?.getBoundingClientRect()
      const mid = r
        ? { x: (r.width / 2 - view.x) / view.z, y: (r.height / 2 - view.y) / view.z }
        : undefined
      if (ids.length) void moveToPage(ids, page, mid)
      return true
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') return setCut([])
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || typing(e.target)) return
      const key = e.key.toLowerCase()
      if ((key === 'x' && doCut()) || (key === 'v' && doPaste())) e.preventDefault()
    }
    const onCut = (e: ClipboardEvent): void => {
      if (!typing(e.target) && doCut()) e.preventDefault()
    }
    const onPaste = (e: ClipboardEvent): void => {
      if (!typing(e.target) && doPaste()) e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('cut', onCut)
    document.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('cut', onCut)
      document.removeEventListener('paste', onPaste)
    }
  })
  useEffect(() => {
    moveToPageRef.current = moveToPage
  })
  const pageOp = async (
    change: Parameters<typeof window.forge.artifacts.pages>[1]
  ): Promise<{ id?: string; removed?: string[] } | null> => {
    const res = await window.forge.artifacts.pages(projectId, change)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    if (!res.success) {
      setError(res.error.message)
      return null
    }
    return res.data
  }
  const addPage = async (): Promise<void> => {
    const made = await pageOp({
      op: 'add',
      name: `Page ${pages.filter((p) => !SYSTEM_PAGES.includes(p.id)).length + 1}`
    })
    if (made?.id) {
      showPage(made.id)
      setRenaming(made.id)
    }
  }
  /** Move to → New page: a page to move frames to; it opens to be renamed. */
  const newPageFor = async (): Promise<string | null> => {
    const made = await pageOp({
      op: 'add',
      name: `Page ${pages.filter((p) => !SYSTEM_PAGES.includes(p.id)).length + 1}`
    })
    if (!made?.id) return null
    setTimeout(() => {
      showPage(made.id!)
      setRenaming(made.id!)
    }, 0)
    return made.id
  }
  const removePage = async (id: string): Promise<void> => {
    const p = pages.find((x) => x.id === id)
    const made = await pageOp({ op: 'remove', id })
    if (!made) return
    if (id === page) setPageSel(null)
    if (made.removed?.length) {
      clearTimeout(undoTimer.current)
      setUndo({
        ids: made.removed,
        label: `Deleted “${p?.name ?? 'page'}” and its ${made.removed.length} frames`
      })
      undoTimer.current = setTimeout(() => setUndo(null), 8000)
    }
  }
  // A page with frames asks first; an empty one goes at once.
  const [confirmPage, setConfirmPage] = useState<string | null>(null)
  const askRemovePage = (id: string): void => {
    const p = pages.find((x) => x.id === id)
    if (p?.count) setConfirmPage(id)
    else void removePage(id)
  }
  const [renaming, setRenaming] = useState<string | null>(null)
  // The page list's width (drag its right edge; remembered on this computer).
  const [pagesW, setPagesW] = useState(() => {
    try {
      const v = Number(localStorage.getItem('forge.artifacts.pagesWidth'))
      return v >= 150 && v <= 360 ? v : 190
    } catch {
      return 190
    }
  })
  const startPagesResize = (e: React.MouseEvent): void => {
    e.preventDefault()
    const x0 = e.clientX,
      w0 = pagesW
    let last = w0
    const move = (m: MouseEvent): void => {
      last = Math.round(Math.min(360, Math.max(150, w0 + m.clientX - x0)))
      setPagesW(last)
    }
    const up = (): void => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      try {
        localStorage.setItem('forge.artifacts.pagesWidth', String(last))
      } catch {
        // Not remembered this time.
      }
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }
  const [pagesOpen, setPagesOpen] = useState(() => {
    try {
      return localStorage.getItem('forge.artifacts.pagesOpen') !== '0'
    } catch {
      return true
    }
  })
  const togglePages = (): void => {
    setPagesOpen((o) => {
      try {
        localStorage.setItem('forge.artifacts.pagesOpen', o ? '0' : '1')
      } catch {
        // Not remembered this time.
      }
      return !o
    })
  }

  const removeFrames = async (list: ArtifactFrame[], label: string): Promise<void> => {
    if (!list.length) return
    // Gone from the board right away.
    queryClient.setQueryData<Artifacts>(['artifacts', projectId], (old) =>
      old ? { ...old, frames: old.frames.filter((f) => !list.includes(f)) } : old
    )
    setSelIds((s) => s.filter((id) => !list.some((f) => f.id === id)))
    clearTimeout(undoTimer.current)
    setUndo({ ids: list.map((f) => f.id), label })
    undoTimer.current = setTimeout(() => setUndo(null), 6000)
    for (const f of list) {
      const res = await window.forge.artifacts.remove(projectId, f.id)
      if (!res.success) setError(res.error.message)
    }
    void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
  }
  const remove = (f: ArtifactFrame): Promise<void> => removeFrames([f], `Deleted “${f.name}”`)
  const restore = async (): Promise<void> => {
    if (!undo) return
    const ids = undo.ids
    setUndo(null)
    if (undo.places) {
      const res = await window.forge.artifacts.arrange(projectId, undo.places)
      if (!res.success) setError(res.error.message)
      void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
      return
    }
    for (const id of ids) {
      const res = await window.forge.artifacts.restore(projectId, id)
      if (!res.success) setError(res.error.message)
    }
    void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
  }
  /** Tidy up: a row per group on this page, big frames first, even gaps (Undo puts it back). */
  const tidy = async (): Promise<void> => {
    const res = await window.forge.artifacts.tidy(projectId, page)
    if (!res.success) return setError(res.error.message)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    const ids = Object.keys(res.data)
    if (!ids.length) return
    clearTimeout(undoTimer.current)
    setUndo({ ids, label: 'Tidied this page', places: res.data })
    undoTimer.current = setTimeout(() => setUndo(null), 8000)
    refit.current = true
  }
  // After a tidy, fit the view to the new layout once it's on the board.
  const refit = useRef(false)
  useEffect(() => {
    if (!refit.current) return
    refit.current = false
    fit()
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  // Delete / Backspace deletes the selected frames (Undo brings them back).
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent): void => {
      if (!(e.key === 'Delete' || e.key === 'Backspace')) return
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return
      // Drawing: the key deletes the picked line or label, never the frame.
      if (tool === 'draw' || sketch) {
        e.preventDefault()
        if (mark === null) return
        setSketch((s) => (s ? { ...s, strokes: s.strokes.filter((_, i) => i !== mark) } : s))
        setMark(null)
        return
      }
      const list = frames.filter((x) => selIds.includes(x.id))
      if (!list.length) return
      e.preventDefault()
      void (list.length === 1
        ? remove(list[0])
        : removeFrames(list, `Deleted ${list.length} frames`))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const addFrame = async (size: ArtifactSize, at?: { x: number; y: number }): Promise<void> => {
    const id = await unwrap(window.forge.artifacts.create(projectId, size, at, page)).catch(
      (e: Error) => {
        setError(e.message)
        return null
      }
    )
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    if (!id) return
    setSel(id)
    setTarget(projectId, 'artifacts')
    setDraft(
      `In the new ${size === 'phone' ? 'phone page' : size === 'tablet' ? 'tablet page' : size === 'section' ? 'section' : 'page'} frame (${id}), sketch `
    )
  }
  const addNote = async (kind: ArtifactNoteKind, text: string): Promise<void> => {
    const f = frames.find((x) => x.id === note?.frame)
    if (!f || !note || !text.trim()) return
    const n: ArtifactNote = {
      id: crypto.randomUUID(),
      kind,
      x: note.x,
      y: note.y,
      text: text.trim()
    }
    setNote(null)
    setTool('select')
    setSel(f.id)
    await save(projectId, f.id, { notes: [...f.notes, n] }).catch((e: Error) => setError(e.message))
  }
  const removeNote = (f: ArtifactFrame, id: string): void =>
    void save(projectId, f.id, { notes: f.notes.filter((n) => n.id !== id) }).catch((e: Error) =>
      setError(e.message)
    )

  /* ---------- after Build this: the frame is "Building" until the reply ends ---------- */
  const chatId = useChat((s) => s.currentChat[projectId])
  const last = useChat((s) => (chatId ? s.messages[chatId]?.at(-1) : undefined))
  const lastStatus = last?.role === 'assistant' ? last.status : null
  const pending = useRef<string[] | null>(null)
  useEffect(() => {
    if (!pending.current || lastStatus === 'working') return
    const ids = pending.current
    pending.current = null
    const build =
      lastStatus === 'done' ? { state: 'built' as const, at: new Date().toISOString() } : null
    void Promise.all(ids.map((id) => window.forge.artifacts.update(projectId, id, { build }))).then(
      () => queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    )
  }, [lastStatus, projectId])
  const onBuilt = (ids: string[]): void => {
    pending.current = ids
  }
  // Syncing with the site, either way (from the site, or applied to it, or a build that
  // carried style changes): once the reply finishes well, the board and the site match, so
  // the board stops counting changes.
  const syncing = useRef<{ style?: boolean; components?: boolean } | null>(null)
  useEffect(() => {
    const what = syncing.current
    if (!what || lastStatus === 'working') return
    syncing.current = null
    if (lastStatus !== 'done') return
    void Promise.all([
      what.style ? window.forge.artifacts.styleApplied(projectId) : null,
      what.components ? window.forge.artifacts.componentsSynced(projectId) : null
    ]).then(() => queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] }))
  }, [lastStatus, projectId])
  /** Board → site: the style changes go into the project's own design tokens. */
  const applyStyle = (): void => {
    syncing.current = { ...syncing.current, style: true }
    ask('Apply my Artifacts site style to the whole site.')
  }
  /** Board → site: added and changed components go into the project's real components. */
  const applyComponents = (): void => {
    const list = data?.componentChanges ?? []
    if (!list.length) return
    syncing.current = { ...syncing.current, components: true }
    const line = (c: (typeof list)[number]): string =>
      `- ${c.title} (\`.forge/artifacts/components/${c.name}.html\`${c.source ? `, the site's \`${c.source}\`` : ''}): ${c.change === 'added' ? 'new on the board' : c.change === 'changed' ? 'changed on the board' : 'removed from the board'}`
    ask(`Apply my Artifacts components to the site:\n${list.map(line).join('\n')}`)
  }

  const k = 1 / view.z

  /* ---------- inside a frame: pick an element, retype text ---------- */
  // The selected frame takes clicks itself (others don't) while the Select tool is on.
  const live = tool === 'select' && !space
  const tell = (id: string, el: HTMLIFrameElement | undefined): void =>
    el?.contentWindow?.postMessage(
      { forge: 'artifacts', type: 'edit', on: live && id === sel },
      '*'
    )
  useEffect(() => {
    for (const [id, el] of frameEls.current) tell(id, el)
  }) // every render: selection, tool and frames may all have changed
  useEffect(() => {
    const onMessage = (e: MessageEvent): void => {
      const d = e.data as { forge?: string; type?: string; h?: number } & Partial<Picked & TextEdit>
      if (d?.forge !== 'artifacts') return
      // Page heights come from every frame (matched by which iframe sent it).
      // A frame being written opened its live page: send what has arrived so far.
      // A frame answering "what's under this point?" (an image dragged over it).
      if (d.type === 'hit') {
        const id = (d as { id?: unknown }).id
        if (typeof id !== 'number') return
        hits.current.get(id)?.(d as unknown as Hit)
        hits.current.delete(id)
        return
      }
      if (d.type === 'live-ready') {
        for (const [id, el] of frameEls.current)
          if (el.contentWindow === e.source && liveHtml.current.has(id))
            el.contentWindow?.postMessage(
              { forge: 'artifacts', type: 'html', html: liveHtml.current.get(id) },
              '*'
            )
        return
      }
      if (d.type === 'size' && typeof d.h === 'number') {
        for (const [id, el] of frameEls.current)
          if (el.contentWindow === e.source) {
            const h = Math.min(8000, Math.max(200, Math.round(d.h)))
            setHeights((all) => (all[id] === h ? all : { ...all, [id]: h }))
            saveHeight(id, h)
          }
        return
      }
      if (!sel) return
      // Only the selected frame's own page is listened to.
      if (e.source !== frameEls.current.get(sel)?.contentWindow) return
      if (d.type === 'pick' && typeof d.selector === 'string' && d.rect) {
        const frame = sel,
          rect = d.rect
        const info = {
          selector: d.selector.slice(0, 500),
          tag: String(d.tag ?? '').slice(0, 20) || 'div',
          text: String(d.text ?? '').slice(0, 300),
          html: String(d.html ?? '').slice(0, 4000)
        }
        // Double-clicked: into the chat box as a chip, like the Preview's Select.
        void pictureOf(frame, rect).then(async (image) => {
          await addElement(projectId, { ...info, image: image ?? new Uint8Array(), frame })
          setTarget(projectId, 'artifacts')
          setHint('Added to your message. Say what to change in the chat.')
          setTimeout(() => setHint(null), 2500)
        })
      }
      // A component in the frame was clicked: its variant and properties show in the panel.
      if (d.type === 'instance') {
        const m = d as unknown as Omit<Instance, 'frame'>
        setElSel(null)
        setInst(typeof m.name === 'string' ? { ...m, frame: sel } : null)
      }
      // Any other element: the panel offers to make it a component.
      if (d.type === 'selected' && typeof d.selector === 'string' && d.rect) {
        setInst(null)
        setElSel({
          frame: sel,
          selector: d.selector.slice(0, 500),
          tag: String(d.tag ?? '').slice(0, 20) || 'div',
          text: String(d.text ?? '').slice(0, 300),
          html: String(d.html ?? '').slice(0, 4000),
          rect: d.rect
        })
      }
      if (d.type === 'escape') {
        setPicked(null)
        setInst(null)
        setElSel(null)
      }
      // Scrolling or pinching over the selected frame moves the board, as anywhere else.
      if (d.type === 'wheel') {
        const w = d as unknown as { dx: number; dy: number; zoom: boolean; x: number; y: number }
        const fr = frameEls.current.get(sel)?.getBoundingClientRect()
        const br = board.current?.getBoundingClientRect()
        if (!fr || !br) return
        const z = viewNow.current.z
        if (w.zoom)
          zoomAt(Math.exp(-w.dy * 0.01), fr.left - br.left + w.x * z, fr.top - br.top + w.y * z)
        else setView((v) => ({ ...v, x: v.x - w.dx, y: v.y - w.dy }))
      }
      if (d.type === 'text' && typeof d.selector === 'string') {
        const frame = sel,
          selector = d.selector.slice(0, 500)
        const rect = d.rect as Rect | undefined
        void (rect ? pictureOf(frame, rect) : Promise.resolve(null)).then((image) => {
          const edit: TextEdit = {
            frame,
            selector,
            before: String(d.before ?? '').slice(0, 1000),
            after: String(d.after ?? '').slice(0, 1000),
            image
          }
          setEdits((list) => [
            ...list.filter((x) => !(x.frame === edit.frame && x.selector === edit.selector)),
            edit
          ])
        })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Sends a request about the board to the AI (Artifacts mode), or leaves it in the chat box while a reply runs. */
  const chatIdNow = useChat((s) => s.currentChat[projectId])
  const replying = useChat((s) => {
    const m = chatIdNow ? s.messages[chatIdNow]?.at(-1) : undefined
    return m?.role === 'assistant' && m.status === 'working'
  })

  /** Sends a request to the AI now, or leaves it in the chat box while a reply runs. */
  const ask = (text: string): void => {
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      setDraft(text)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat.getState().send(projectId, text, model.id, undefined, { target: 'artifacts' })
  }
  /**
   * Sends a short request with frames as chips (each with its picture; the file path
   * travels in the chip for the AI), like picking on the Preview. Extra chips (an image)
   * can ride along.
   */
  const askWith = async (
    list: { id: string; name: string }[],
    text: string,
    pictures = true,
    extra: (Parameters<typeof addElement>[1] & { frame: string })[] = []
  ): Promise<void> => {
    const elements = [
      ...(await Promise.all(
        list.map(async (f) => ({
          selector: 'body',
          tag: 'frame',
          text: f.name,
          html: '',
          frame: f.id,
          image: (pictures ? await pictureOf(f.id, null) : null) ?? new Uint8Array()
        }))
      )),
      ...extra
    ]
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      for (const el of elements) await addElement(projectId, el)
      setDraft(text)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    const drafts = await Promise.all(
      elements.map((el) => draftFor(el.frame, el, el.image.length ? el.image : null))
    )
    void useChat
      .getState()
      .send(
        projectId,
        text,
        model.id,
        { inputs: toInputs(drafts), shown: toSent(drafts) },
        { target: 'artifacts' }
      )
  }
  /** The site's style for frames: created (or refreshed) from the project's real styles. */
  /** Site → board: the site's style for frames, created or refreshed from its real styles. */
  const matchStyle = (): void => {
    syncing.current = { ...syncing.current, style: true }
    ask(
      data?.style
        ? 'Update the site style in Artifacts from my site.'
        : "Match my site's style in Artifacts."
    )
  }
  /** Phone and tablet versions of a frame, in its group, laid out for each width. */
  const makeSizes = (f: ArtifactFrame): void =>
    void askWith([f], 'Make phone and tablet versions of this frame.')

  /** Mix several frames into a new one, taking what the person says from each. */
  const [mixWhat, setMixWhat] = useState('')
  const mix = (list: ArtifactFrame[]): void => {
    void askWith(
      list,
      `Mix these into a new frame${mixWhat.trim() ? `: ${mixWhat.trim()}` : ': take the strongest parts of each'}.`
    )
    setMixWhat('')
  }
  useEffect(() => {
    const t = setTimeout(() => {
      setInst(null)
      setElSel(null)
    })
    return () => clearTimeout(t)
  }, [sel])
  const components = data?.components ?? []
  const [componentsOpen, setComponentsOpen] = useState(false)
  /** Changes a component instance's variant or property: shown at once, then saved. */
  const setInstance = async (attr: string, value: string | null): Promise<void> => {
    if (!inst) return
    frameEls.current.get(inst.frame)?.contentWindow?.postMessage(
      {
        forge: 'artifacts',
        type: 'set-instance',
        name: inst.name,
        index: inst.index,
        attr,
        value
      },
      '*'
    )
    const attrs = { ...inst.attrs }
    if (value === null) delete attrs[attr]
    else attrs[attr] = value
    setInst({ ...inst, attrs })
    const res = await window.forge.artifacts.instance(
      projectId,
      inst.frame,
      inst.name,
      inst.index,
      {
        op: 'set',
        attr,
        value
      }
    )
    if (!res.success) setError(res.error.message)
  }
  /** Detach: the instance becomes plain HTML in this frame only. */
  const detach = async (): Promise<void> => {
    if (!inst) return
    const res = await window.forge.artifacts.instance(
      projectId,
      inst.frame,
      inst.name,
      inst.index,
      {
        op: 'detach',
        html: inst.html
      }
    )
    if (!res.success) return setError(res.error.message)
    setInst(null)
    setHint('Detached. It’s plain HTML in this frame now.')
    setTimeout(() => setHint(null), 2500)
  }
  /** Shows a component's main sheet on the Components page. */
  const goToComponent = (name: string): void => {
    const sheet = allFrames.find((f) => f.id === `cmp-${name}`)
    if (!sheet) return
    showPage(sheet.page)
    setSel(sheet.id)
  }
  const componentChip = (c: { name: string; title: string }, frame: string): Chip => ({
    selector: `c-${c.name}`,
    tag: 'component',
    text: c.title,
    html: `<c-${c.name}>`,
    image: new Uint8Array(),
    frame
  })
  /** A component dropped on a frame: placed at the element under the pointer. */
  const dropComponent = async (
    c: { name: string; title: string },
    f: ArtifactFrame,
    [x, y]: [number, number]
  ): Promise<void> => {
    setDropOn(null)
    const hit = await hitAt(f, x, y)
    if (!hit?.selector || hit.selector === 'body')
      return void askWith(
        [f],
        `Use the ${c.title} component in this frame, where it fits best.`,
        true,
        [componentChip(c, f.id)]
      )
    const picture = hit.rect ? await pictureOf(f.id, hit.rect) : null
    void askWith(
      [],
      `Put the ${c.title} component here: replace this element with it if they're the same kind of thing, otherwise add it right after it. Fill its properties to fit.`,
      false,
      [
        {
          selector: hit.selector,
          tag: hit.tag ?? 'div',
          text: hit.text ?? '',
          html: hit.html ?? '',
          image: picture ?? new Uint8Array(),
          frame: f.id
        },
        componentChip(c, f.id)
      ]
    )
  }
  /** Clicked in the Components panel: into the selected frame, or into the chat box. */
  const componentInto = async (c: { name: string; title: string }): Promise<void> => {
    if (selected && !selected.id.startsWith('cmp-'))
      return void askWith(
        [selected],
        `Use the ${c.title} component in this frame, where it fits best.`,
        true,
        [componentChip(c, selected.id)]
      )
    await addElement(projectId, componentChip(c, `cmp-${c.name}`))
    setTarget(projectId, 'artifacts')
    setHint('Added to your message. Say where to use it.')
    setTimeout(() => setHint(null), 2500)
  }
  /** Make component: the selected element becomes a reusable component, used where it was. */
  const makeComponent = async (): Promise<void> => {
    if (!elSel) return
    const picture = await pictureOf(elSel.frame, elSel.rect)
    const { rect: _rect, ...spot } = elSel
    void _rect
    setElSel(null)
    void askWith(
      [],
      'Make this a reusable component: give it a fitting name, variants if it has them, and properties for its text and images. Then use it here in place of this element.',
      false,
      [{ ...spot, image: picture ?? new Uint8Array() }]
    )
  }
  /** The page Forge keeps component sheets on (matched by name, like the sheets are). */
  const onComponentsPage = pages.find((p) => p.id === page)?.name.toLowerCase() === 'components'
  /** Rebuild components from the site: its code, and how the preview draws it. */
  const rebuildComponents = async (): Promise<void> => {
    setTarget(projectId, 'artifacts')
    syncing.current = { style: syncing.current?.style || !data?.style, components: true }
    const read = await window.forge.artifacts.readSiteComponents(projectId)
    const seen = read.success ? read.data : null
    const text =
      (data?.style
        ? ''
        : `There's no site style in Artifacts yet: match my site's style first (style.css and the Site style frame), then build the components on it. `) +
      `Make components for the board from every reusable piece you can find, however many there are: the small ones first (buttons, links, fields, badges, cards, text styles…), then the bigger ones built from them (header, nav, footer, and every block that repeats or could be reused). No fixed list: look through the site's code and the frames on my board, and when the site has little or nothing yet, take them from the frames. ` +
      `Read how the project defines its components in code (whatever the framework) for their variants and properties` +
      (seen
        ? `, and match their exact look to how the site really draws them: ${seen.file} (read from ${seen.page}; found ${seen.kinds.join(', ') || 'little'}).`
        : '. The preview isn’t running, so take the look from the code and styles.') +
      ` Keep components I already changed on the board unless they're missing variants. Tell me in one short list what you made and anything you couldn't rebuild.`
    if (!model || replying) {
      setDraft(text)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat.getState().send(projectId, text, model.id, undefined, { target: 'artifacts' })
  }
  // The Images panel (from the dock): drag the site's images onto frames.
  const [imagesOpen, setImagesOpen] = useState(false)
  /** Images and videos frames can use: the site's own and those saved for frames. */
  const assets = useQuery({
    queryKey: ['artifact-assets', projectId],
    queryFn: () => unwrap(window.forge.artifacts.assets(projectId)),
    enabled: active,
    staleTime: 10_000
  })
  const assetInto = (a: { path: string; url: string }, f: ArtifactFrame, where?: string): void =>
    void askWith(
      [f],
      `Use this image here${where ? `, ${where}` : ', where it fits best'}.`,
      true,
      [
        {
          selector: a.path,
          tag: 'site-image',
          text: a.path.split('/').pop() ?? a.path,
          html: '',
          image: new Uint8Array(),
          frame: f.id
        }
      ]
    )

  // Dragging an image over a frame: ask the frame what's under the pointer (throttled), so
  // the board can say whether the drop replaces an image or adds one there.
  const hits = useRef(new Map<number, (h: Hit | null) => void>())
  const hitSeq = useRef(0)
  const hitAt = (f: ArtifactFrame, x: number, y: number): Promise<Hit | null> =>
    new Promise((resolve) => {
      const id = ++hitSeq.current
      hits.current.set(id, resolve)
      frameEls.current
        .get(f.id)
        ?.contentWindow?.postMessage({ forge: 'artifacts', type: 'hit', id, x, y }, '*')
      setTimeout(() => {
        if (hits.current.delete(id)) resolve(null)
      }, 400)
    })
  const [dropOn, setDropOn] = useState<{
    frame: string
    x: number
    y: number
    hit: Hit | null
    component?: boolean
  } | null>(null)
  const lastHit = useRef(0)
  const dragOver = (
    f: ArtifactFrame,
    [x, y]: [number, number],
    at: number,
    component = false
  ): void => {
    setDropOn((d) =>
      d?.frame === f.id ? { ...d, x, y } : { frame: f.id, x, y, hit: null, component }
    )
    if (at - lastHit.current < 120) return
    lastHit.current = at
    void hitAt(f, x, y).then((hit) => setDropOn((d) => (d?.frame === f.id ? { ...d, hit } : d)))
  }
  /** Dropped: replace the image under the pointer, or use the image at that spot. */
  const dropAsset = async (
    a: { path: string; url: string },
    f: ArtifactFrame,
    [x, y]: [number, number]
  ): Promise<void> => {
    setDropOn(null)
    const hit = await hitAt(f, x, y)
    const asset = {
      selector: a.path,
      tag: 'site-image',
      text: a.path.split('/').pop() ?? a.path,
      html: '',
      image: new Uint8Array(),
      frame: f.id
    }
    if (!hit?.selector || hit.selector === 'body') return assetInto(a, f)
    const picture = hit.rect ? await pictureOf(f.id, hit.rect) : null
    const spot = {
      selector: hit.selector,
      tag: hit.tag ?? 'div',
      text: hit.text ?? '',
      html: hit.html ?? '',
      image: picture ?? new Uint8Array(),
      frame: f.id
    }
    void askWith(
      [],
      hit.image ? 'Replace this image with the new one.' : 'Use this image here.',
      false,
      [spot, asset]
    )
  }
  /** The selected frame's saved versions. */
  const versions = useQuery({
    queryKey: ['artifact-versions', projectId, sel, selected?.version],
    queryFn: () => unwrap(window.forge.artifacts.versions(projectId, sel!)),
    enabled: !!sel && active
  })
  const restoreAt = async (id: string, at: number): Promise<void> => {
    const res = await window.forge.artifacts.restoreVersion(projectId, id, at)
    if (!res.success) setError(res.error.message)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    setHint('Version restored. The one before it is still in Versions.')
    setTimeout(() => setHint(null), 3000)
  }

  /** Sends "change this" with the picked element as a chip (picture + where it is), not pasted HTML. */
  const askChange = async (p: Picked, request: string): Promise<void> => {
    setPicked(null)
    const draft = await draftFor(p.frame, p, p.image)
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      // A reply is running: the chip and the words wait in the chat box.
      await addElement(projectId, { ...p, image: p.image ?? new Uint8Array() })
      setDraft(request)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat
      .getState()
      .send(
        projectId,
        request.trim(),
        model.id,
        { inputs: toInputs([draft]), shown: toSent([draft]) },
        { target: 'artifacts' }
      )
  }
  /**
   * Retyped text goes to the AI like a pick: each text as a chip (its picture, with where
   * it is for the AI), and plain words in the message: Change “old” to “new”.
   */
  const sendEdits = async (): Promise<void> => {
    const list = edits
    setEdits([])
    const request = list.map((e) => `Change “${e.before}” to “${e.after}”.`).join('\n')
    const elements = list.map((e) => ({
      selector: e.selector,
      tag: 'text',
      text: e.before,
      html: '',
      frame: e.frame
    }))
    setTarget(projectId, 'artifacts')
    if (!model || replying) {
      for (const [i, el] of elements.entries())
        await addElement(projectId, { ...el, image: list[i].image ?? new Uint8Array() })
      setDraft(request)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    const drafts = await Promise.all(elements.map((el, i) => draftFor(el.frame, el, list[i].image)))
    void useChat
      .getState()
      .send(
        projectId,
        request,
        model.id,
        { inputs: toInputs(drafts), shown: toSent(drafts) },
        { target: 'artifacts' }
      )
  }
  const discardEdits = (): void => {
    const ids = new Set(edits.map((e) => e.frame))
    setEdits([])
    setReloads((r) =>
      Object.fromEntries([...Object.entries(r), ...[...ids].map((id) => [id, (r[id] ?? 0) + 1])])
    )
  }
  const cursor =
    space || tool === 'hand'
      ? 'grab'
      : tool === 'note' || tool === 'frame' || tool === 'draw'
        ? 'crosshair'
        : 'default'

  return (
    <div
      className={cn(
        'art',
        (selected || many.length > 1) && 'with-panel',
        pagesOpen && 'with-pages'
      )}
      style={{ '--panel-w': `${panelW}px`, '--pages-w': `${pagesW}px` } as React.CSSProperties}
    >
      {pagesOpen ? (
        <PageList
          pages={pages}
          current={page}
          renaming={renaming}
          onShow={showPage}
          onAdd={() => void addPage()}
          onRename={(id, name) => {
            setRenaming(null)
            if (name.trim()) void pageOp({ op: 'rename', id, name })
          }}
          onStartRename={setRenaming}
          onRoute={(id, route) => void pageOp({ op: 'route', id, route })}
          onIcon={(id, icon) => void pageOp({ op: 'icon', id, icon })}
          onRemove={askRemovePage}
          onOrder={(ids) => void pageOp({ op: 'order', ids })}
          onClose={togglePages}
          onResize={startPagesResize}
        />
      ) : (
        <button type="button" className="art-pages-open" title="Show pages" onClick={togglePages}>
          <Icon name="layers" size={14} />
          {pages.find((p) => p.id === page)?.name}
        </button>
      )}
      {confirmPage && (
        <DeletePageDialog
          page={pages.find((x) => x.id === confirmPage) ?? null}
          onCancel={() => setConfirmPage(null)}
          onDelete={(id) => {
            setConfirmPage(null)
            void removePage(id)
          }}
        />
      )}
      <div
        ref={board}
        className={cn('art-board', dragging && 'dragging')}
        style={{ cursor }}
        onMouseDown={onBoardDown}
        onMouseMove={(e) => tool === 'frame' && setGhost(toBoard(e))}
        onMouseLeave={() => setGhost(null)}
      >
        <div
          className="art-world"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
        >
          {shown.map((f) => (
            <div
              key={f.id}
              data-frame-id={f.id}
              className={cn(
                'art-frame',
                f.size === 'phone' && 'phone',
                // The Site style frame stands out, like a design tool's components.
                isStyleFrame(f) && 'style-frame',
                // A component sheet: no page behind it, a dashed purple outline.
                f.id.startsWith('cmp-') && 'cmp-sheet',
                selIds.includes(f.id) && 'sel',
                f.id === sel && live && 'live'
              )}
              style={{ left: f.x, top: f.y, width: f.w }}
              onMouseDown={(e) => onFrameDown(f, e)}
              onDragOver={(e) => {
                const types = e.dataTransfer.types
                if (
                  !types.includes('application/x-forge-asset') &&
                  !types.includes('application/x-forge-component')
                )
                  return
                e.preventDefault()
                dragOver(
                  f,
                  framePoint(f, e),
                  e.timeStamp,
                  types.includes('application/x-forge-component')
                )
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropOn(null)
              }}
              onDrop={(e) => {
                const comp = e.dataTransfer.getData('application/x-forge-component')
                if (comp) {
                  e.preventDefault()
                  return void dropComponent(JSON.parse(comp), f, framePoint(f, e))
                }
                const raw = e.dataTransfer.getData('application/x-forge-asset')
                if (!raw) return
                e.preventDefault()
                void dropAsset(JSON.parse(raw), f, framePoint(f, e))
              }}
            >
              <div
                className="art-frame-head"
                title="Drag to move"
                style={{ fontSize: 12 * k, top: -26 * k, height: 22 * k, gap: 6 * k }}
                onMouseDown={(e) => {
                  if (space || tool !== 'select') return
                  e.stopPropagation()
                  if (e.shiftKey || e.metaKey) return toggleSel(f.id)
                  // Dragging one of several selected frames moves them all.
                  if (selIds.length > 1 && selIds.includes(f.id)) return startMove(selIds, e)
                  setSel(f.id)
                  startMove([f.id], e)
                }}
              >
                <span className="name">
                  {isStyleFrame(f) && <Icon name="symbol-color" size={12} />}
                  {f.name}
                </span>
                <span className="size">{SIZE_LABEL[f.size]}</span>
                {f.drafting && <span className="pill sketching">Sketching…</span>}
                {f.updating && <span className="pill sketching">Updating…</span>}
                {f.build?.state === 'building' && <span className="pill building">Building…</span>}
                {f.build?.state === 'built' && <span className="pill built">Built</span>}
              </div>
              <div className="art-frame-body" style={{ height: f.h }}>
                {sketch?.frame === f.id && (
                  <svg
                    className="art-sketch"
                    viewBox={`0 0 ${f.w} ${f.h}`}
                    width={f.w}
                    height={f.h}
                  >
                    {sketch.strokes.map((st, i) =>
                      st.kind === 'text' ? (
                        <text
                          key={i}
                          x={st.pts[0][0]}
                          y={st.pts[0][1]}
                          fill={st.color}
                          fontSize={st.size}
                          fontFamily="'Comic Sans MS', 'Marker Felt', 'Segoe Print', sans-serif"
                          dominantBaseline="hanging"
                        >
                          {st.text}
                        </text>
                      ) : (
                        <polyline
                          key={i}
                          points={st.pts.map((p) => p.join(',')).join(' ')}
                          fill="none"
                          stroke={st.color}
                          strokeWidth={st.size}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )
                    )}
                    {mark !== null &&
                      sketch.strokes[mark] &&
                      (() => {
                        const m = sketch.strokes[mark]
                        const xs = m.pts.map((p) => p[0]),
                          ys = m.pts.map((p) => p[1])
                        const pad = 8 / view.z
                        const x0 = Math.min(...xs) - pad,
                          y0 = Math.min(...ys) - pad
                        const x1 =
                          m.kind === 'text'
                            ? xs[0] + m.text.length * m.size * 0.6 + pad
                            : Math.max(...xs) + pad
                        const y1 =
                          m.kind === 'text' ? ys[0] + m.size * 1.3 + pad : Math.max(...ys) + pad
                        return (
                          <rect
                            x={x0}
                            y={y0}
                            width={x1 - x0}
                            height={y1 - y0}
                            fill="none"
                            stroke="#0078d4"
                            strokeWidth={1.5 / view.z}
                            strokeDasharray={`${5 / view.z} ${4 / view.z}`}
                          />
                        )
                      })()}
                  </svg>
                )}
                {dropOn?.frame === f.id && (
                  <>
                    <span className="art-drop" />
                    {(dropOn.component || dropOn.hit?.image) && dropOn.hit?.rect && (
                      <span
                        className="art-drop-target"
                        style={{
                          left: dropOn.hit.rect.x,
                          top: dropOn.hit.rect.y,
                          width: dropOn.hit.rect.w,
                          height: dropOn.hit.rect.h
                        }}
                      />
                    )}
                    <span
                      className="art-drop-label"
                      style={{ left: dropOn.x, top: dropOn.y, transform: `scale(${k})` }}
                    >
                      {dropOn.component
                        ? dropOn.hit?.selector && dropOn.hit.selector !== 'body'
                          ? 'Put the component here'
                          : 'Add the component to this frame'
                        : dropOn.hit?.image
                          ? 'Replace this image'
                          : 'Use this image here'}
                    </span>
                  </>
                )}
                {typing?.frame === f.id && (
                  <input
                    className="art-sketch-type"
                    autoFocus
                    placeholder="Type, then Enter"
                    value={typing.value}
                    style={{
                      left: typing.x,
                      top: typing.y,
                      color: ink,
                      fontSize: Math.max(14, 18 / view.z)
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onChange={(e) => startTyping({ ...typing, value: e.target.value })}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key === 'Enter') addText()
                      if (e.key === 'Escape') {
                        typingRef.current = null
                        setTyping(null)
                      }
                    }}
                    onBlur={addText}
                  />
                )}
                {data && (
                  <iframe
                    key={`${reloads[f.id] ?? 0}${f.drafting ? '-live' : ''}`}
                    ref={(el) => {
                      if (el) frameEls.current.set(f.id, el)
                      else frameEls.current.delete(f.id)
                    }}
                    title={f.name}
                    src={
                      f.drafting
                        ? `${data.base}/__live/${f.id}`
                        : `${data.base}/${f.id}.html?v=${f.version}`
                    }
                    sandbox="allow-scripts"
                    scrolling="no"
                    tabIndex={-1}
                    onLoad={(e) => tell(f.id, e.currentTarget)}
                  />
                )}
              </div>
              {selIds.length === 1 && sel === f.id && tool === 'select' && (
                <>
                  {EDGES.map((edge) => (
                    <span
                      key={edge}
                      className={`art-size art-size-${edge}`}
                      style={{ '--k': k } as React.CSSProperties}
                      title={
                        edge === 'b'
                          ? 'Drag to change the height. Double-click to fit the page again.'
                          : 'Drag to resize'
                      }
                      onMouseDown={(e) => {
                        e.stopPropagation()
                        e.preventDefault()
                        setDragging(true)
                        drag.current = {
                          kind: 'size',
                          id: f.id,
                          edge,
                          x: e.clientX,
                          y: e.clientY,
                          fx: f.x,
                          fy: f.y,
                          w: f.w,
                          h: f.h
                        }
                      }}
                      onDoubleClick={(e) => {
                        if (edge !== 'b' || !f.fixed) return
                        e.stopPropagation()
                        // Back to fitting its page.
                        void window.forge.artifacts
                          .update(projectId, f.id, {
                            fixed: false,
                            ...(heights[f.id] ? { h: heights[f.id] } : {})
                          })
                          .then(() =>
                            queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
                          )
                      }}
                    />
                  ))}
                  {sizing?.id === f.id && (
                    <span className="art-size-label" style={{ '--k': k } as React.CSSProperties}>
                      {sizing.w} × {sizing.h}
                    </span>
                  )}
                </>
              )}
              {f.notes.map((n) => (
                <div
                  key={n.id}
                  className={cn('art-pin', noteAt?.id === n.id && 'dragging')}
                  style={{
                    left: noteAt?.id === n.id ? noteAt.x : n.x,
                    top: noteAt?.id === n.id ? noteAt.y : n.y,
                    transform: `scale(${k})`
                  }}
                  title="Drag to move this note"
                  onMouseDown={(e) => {
                    if (space || tool === 'hand') return
                    e.stopPropagation()
                    e.preventDefault()
                    setDragging(true)
                    drag.current = {
                      kind: 'note',
                      frame: f.id,
                      id: n.id,
                      x: e.clientX,
                      y: e.clientY,
                      nx: n.x,
                      ny: n.y
                    }
                  }}
                >
                  <span className={cn('dot', `kind-${n.kind}`)}>
                    <Icon name={KIND[n.kind].icon} size={14} />
                  </span>
                  {f.id === sel && (
                    <span className="text">
                      <b className={`kind-${n.kind}-fg`}>{KIND[n.kind].label}</b>
                      {n.text}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {tool === 'frame' && ghost && (
          <div
            className="art-ghost"
            style={{
              left: view.x + ghost.x * view.z,
              top: view.y + ghost.y * view.z,
              width: NEW_SIZE[frameSize].w * view.z,
              height: NEW_SIZE[frameSize].h * view.z
            }}
          >
            <span>{SIZE_LABEL[frameSize]}</span>
          </div>
        )}

        {!frames.length && data && (
          <div className="art-empty">
            <div className="art-empty-card">
              <span className="art-empty-icon">
                <Icon name="layout" size={20} />
              </span>
              <h3>
                {allFrames.length
                  ? `“${pages.find((p) => p.id === page)?.name ?? 'This page'}” is empty`
                  : 'Try ideas here before you build them'}
              </h3>
              {onComponentsPage ? (
                <>
                  <p>
                    Components are your site’s buttons, inputs, cards and bigger pieces, built on
                    your site style. Each gets a sheet here with all its variants.
                  </p>
                  <button type="button" className="btn" onClick={() => void rebuildComponents()}>
                    <Icon name="refresh" size={13} /> Rebuild from my site
                  </button>
                </>
              ) : (
                <p>
                  Ask in the chat and the AI sketches frames here. Your site doesn’t change until
                  you build one.
                </p>
              )}
              <div className="art-examples" hidden={onComponentsPage}>
                {EXAMPLES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTarget(projectId, 'artifacts')
                      setDraft(t)
                    }}
                  >
                    <Icon name="comment" size={13} />
                    <span>{t}</span>
                    <Icon name="arrow-right" size={13} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <span className="art-note">
          <Icon name="lock" size={12} /> Sketches only · your site is unchanged
        </span>
        {data && (
          <div className="art-pills" onMouseDown={(e) => e.stopPropagation()}>
            <SyncPill
              icon={data.style ? 'pass-filled' : 'symbol-color'}
              on={data.style}
              label={data.style ? 'Site style' : "Match my site's style"}
              changes={data.styleChanges.length}
              changesTitle={data.styleChanges
                .map((c) => `${c.name}: ${c.before || 'new'} → ${c.after}`)
                .join('\n')}
              pull={{
                label: data.style ? 'Update from my site' : "Match my site's style",
                detail: data.styleChanges.length
                  ? `Replaces the board's style with the site's, including ${data.styleChanges.length} change${data.styleChanges.length === 1 ? '' : 's'} not on the site yet.`
                  : "Copies the site's colours, fonts, corners and spacing onto the board.",
                run: matchStyle
              }}
              push={
                data.style
                  ? {
                      label: 'Apply to my site',
                      detail: data.styleChanges.length
                        ? `Puts ${data.styleChanges.length} style change${data.styleChanges.length === 1 ? '' : 's'} from the board into the site's own design tokens.`
                        : 'The board and the site already match.',
                      run: applyStyle,
                      disabled: !data.styleChanges.length
                    }
                  : null
              }
            />
            <SyncPill
              icon={components.length ? 'pass-filled' : 'symbol-class'}
              on={components.length > 0}
              label={components.length ? `Components · ${components.length}` : 'Make components'}
              changes={data.componentChanges.length}
              changesTitle={data.componentChanges.map((c) => `${c.title}: ${c.change}`).join('\n')}
              pull={{
                label: components.length ? 'Update from my site' : 'Make components from my site',
                detail: data.componentChanges.length
                  ? `Rebuilds them from the site. Components you changed here are kept unless they miss variants.`
                  : 'Every reusable piece of the site and your frames, built on the site style.',
                run: () => void rebuildComponents()
              }}
              push={
                components.length
                  ? {
                      label: 'Apply to my site',
                      detail: data.componentChanges.length
                        ? `Updates the site's real components to match ${data.componentChanges.length} change${data.componentChanges.length === 1 ? '' : 's'} on the board, and adds new ones.`
                        : 'The board and the site already match.',
                      run: applyComponents,
                      disabled: !data.componentChanges.length
                    }
                  : null
              }
            />
          </div>
        )}

        {box && (
          <div
            className="art-box"
            style={{
              left: view.x + box.x * view.z,
              top: view.y + box.y * view.z,
              width: box.w * view.z,
              height: box.h * view.z
            }}
          />
        )}

        {many.length > 1 && !box && !many.some((f) => moving[f.id]) && (
          <div
            className="art-actions"
            style={{
              left: Math.max(8, view.x + Math.max(...many.map((f) => f.x + f.w)) * view.z),
              top: Math.max(8, view.y + Math.min(...many.map((f) => f.y)) * view.z - 34)
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <Button onClick={() => void openBuild(many.map((f) => f.id))}>
              <Icon name="rocket" size={14} /> Build {many.length} frames
            </Button>
            <span className="sep" />
            <input
              className="input art-mix"
              placeholder="Mix: e.g. this layout with that one's colours"
              value={mixWhat}
              onChange={(e) => setMixWhat(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Enter') mix(many)
              }}
            />
            <Button variant="secondary" onClick={() => mix(many)}>
              <Icon name="git-merge" size={14} /> Mix
            </Button>
            <span className="sep" />
            <MovePicker
              pages={pages}
              page={page}
              onMove={(to) =>
                moveToPage(
                  many.map((f) => f.id),
                  to
                )
              }
              onNew={newPageFor}
            />
            <button
              type="button"
              className="icon-btn"
              title="Delete these frames (Delete key)"
              onClick={() => void removeFrames(many, `Deleted ${many.length} frames`)}
            >
              <Icon name="trash" />
            </button>
          </div>
        )}

        {selected && !moving[selected.id] && (
          <div
            className="art-actions"
            style={{
              left: Math.max(8, view.x + (selected.x + selected.w) * view.z),
              top: Math.max(8, view.y + selected.y * view.z - 34)
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* The Site style frame isn't a page: it applies to the site instead of building. */}
            {isStyleFrame(selected) ? (
              <Button onClick={applyStyle}>
                <Icon name="cloud-upload" size={14} /> Apply to my site
                {(data?.styleChanges.length ?? 0) > 0 && (
                  <span className="art-count">{data!.styleChanges.length}</span>
                )}
              </Button>
            ) : selected.id.startsWith('cmp-') ? null : (
              <Button onClick={() => void openBuild([selected.id])}>
                <Icon name="rocket" size={14} /> Build this
              </Button>
            )}
            {/* A component sheet has no Build: the Components button syncs with the site. */}
            {!selected.id.startsWith('cmp-') && <span className="sep" />}
            <button
              type="button"
              className="icon-btn"
              title="Ask about this frame in the chat"
              onClick={() => askAbout(selected)}
            >
              <Icon name="comment-discussion" />
            </button>
            {!isStyleFrame(selected) && selected.size !== 'phone' && selected.size !== 'tablet' && (
              <button
                type="button"
                className="icon-btn"
                title="Make phone and tablet versions"
                onClick={() => makeSizes(selected)}
              >
                <Icon name="device-mobile" />
              </button>
            )}
            {!isStyleFrame(selected) && !selected.id.startsWith('cmp-') && (
              <MovePicker
                pages={pages}
                page={page}
                onMove={(to) => moveToPage([selected.id], to)}
                onNew={newPageFor}
              />
            )}
            {!isStyleFrame(selected) && (
              <button
                type="button"
                className="icon-btn"
                title="Duplicate"
                onClick={() => void duplicate(selected)}
              >
                <Icon name="copy" />
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              title="Delete (Delete key)"
              onClick={() => void remove(selected)}
            >
              <Icon name="trash" />
            </button>
          </div>
        )}

        {hint && <div className="art-hint">{hint}</div>}
        {undo && (
          <div className="art-undo" onMouseDown={(e) => e.stopPropagation()}>
            {undo.label}
            <Button variant="secondary" onClick={() => void restore()}>
              Undo
            </Button>
          </div>
        )}
        {picked &&
          (() => {
            const f = shown.find((x) => x.id === picked.frame)
            if (!f) return null
            return (
              <ChangePopover
                key={picked.selector + picked.rect.y}
                picked={picked}
                left={Math.max(8, view.x + (f.x + picked.rect.x) * view.z)}
                top={view.y + (f.y + picked.rect.y + picked.rect.h) * view.z + 8}
                onCancel={() => setPicked(null)}
                onSend={(t) => void askChange(picked, t)}
              />
            )
          })()}

        {sketch?.sent !== undefined && (
          <div className="art-edits art-draw" onMouseDown={(e) => e.stopPropagation()}>
            <Icon name="loading" spin size={14} />
            Turning your sketch into a design…
            <Button variant="secondary" onClick={() => setSketch(null)}>
              Hide sketch
            </Button>
          </div>
        )}
        {(tool === 'draw' || sketch) && sketch?.sent === undefined && (
          <div className="art-edits art-draw" onMouseDown={(e) => e.stopPropagation()}>
            <Icon name="edit" size={14} />
            {sketch
              ? `Drawing on “${shown.find((f) => f.id === sketch.frame)?.name ?? ''}”`
              : 'Draw on a frame: boxes, scribbles, arrows, words'}
            <input
              className="input art-draw-ask"
              placeholder="What should it become? (optional)"
              value={sketchAsk}
              onChange={(e) => setSketchAsk(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Enter' && sketch?.strokes.length) void designFromSketch()
              }}
            />
            <span className="art-pens">
              <button
                type="button"
                className={cn('icon-btn', pen === 'move' && 'on')}
                title="Select: click a line or label to pick it, drag to move it, Delete to remove it"
                onClick={() => setPen('move')}
              >
                <Icon name="inspect" size={14} />
              </button>
              <button
                type="button"
                className={cn('icon-btn', pen === 'line' && 'on')}
                title="Pen: draw boxes, lines, arrows"
                onClick={() => setPen('line')}
              >
                <Icon name="edit" size={14} />
              </button>
              <button
                type="button"
                className={cn('icon-btn', pen === 'text' && 'on')}
                title="Text: click on the frame and type a label"
                onClick={() => setPen('text')}
              >
                <Icon name="text-size" size={14} />
              </button>
            </span>
            <span className="art-inks">
              {INKS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={cn(c === ink && 'on')}
                  style={{ background: c }}
                  title="Ink"
                  onClick={() => setInk(c)}
                />
              ))}
            </span>
            <Button
              variant="secondary"
              disabled={!sketch?.strokes.length}
              onClick={() => {
                setMark(null)
                setSketch((s) => (s ? { ...s, strokes: s.strokes.slice(0, -1) } : s))
              }}
            >
              Undo
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setSketch(null)
                setTool('select')
              }}
            >
              {sketch?.strokes.length ? 'Discard' : 'Done'}
            </Button>
            <Button disabled={!sketch?.strokes.length} onClick={() => void designFromSketch()}>
              <Icon name="sparkle" size={14} /> Turn into design
            </Button>
          </div>
        )}

        {edits.length > 0 && (
          <div className="art-edits" onMouseDown={(e) => e.stopPropagation()}>
            <Icon name="edit" size={14} />
            {edits.length === 1 ? '1 text change' : `${edits.length} text changes`}
            <Button onClick={() => void sendEdits()}>Send to AI</Button>
            <Button variant="secondary" onClick={discardEdits}>
              Discard
            </Button>
          </div>
        )}

        {note && (
          <NotePopover
            left={note.left}
            top={note.top}
            onCancel={() => setNote(null)}
            onAdd={(kind, text) => void addNote(kind, text)}
          />
        )}

        {imagesOpen && (
          <div className="art-images" onMouseDown={(e) => e.stopPropagation()}>
            <div className="art-images-head">
              <b>Images</b>
              <button
                type="button"
                className="icon-btn"
                title="Close"
                onClick={() => setImagesOpen(false)}
              >
                <Icon name="close" size={14} />
              </button>
            </div>
            {(assets.data?.length ?? 0) > 0 ? (
              <AssetGrid
                assets={assets.data ?? []}
                base={data?.base ?? ''}
                hint={
                  selected
                    ? 'Click to use one in the selected frame, or drag it onto any frame.'
                    : 'Drag an image onto a frame to use it there.'
                }
                onPick={selected ? (a) => assetInto(a, selected) : undefined}
              />
            ) : (
              <div className="muted small">
                No images yet. Add some to your site’s public folder, or ask the AI to make some.
              </div>
            )}
          </div>
        )}
        {componentsOpen && (
          <ComponentsPanel
            components={components}
            onClose={() => setComponentsOpen(false)}
            onUse={(c) => void componentInto(c)}
            onGoTo={goToComponent}
            onRebuild={() => void rebuildComponents()}
            selectedName={selected && !selected.id.startsWith('cmp-') ? selected.name : null}
          />
        )}
        <Dock
          tool={tool}
          setTool={setTool}
          zoom={view.z}
          onZoomIn={() => zoomAt(1.25)}
          onZoomOut={() => zoomAt(0.8)}
          onFit={() => fit()}
          onTidy={page === 'components' ? undefined : () => void tidy()}
          frameSize={frameSize}
          onFrameSize={chooseSize}
          imagesOpen={imagesOpen}
          onImages={() => setImagesOpen((o) => !o)}
          componentsOpen={componentsOpen}
          onComponents={() => setComponentsOpen((o) => !o)}
        />
        {error && (
          <div className="art-error msg-error" onClick={() => setError(null)}>
            {error}
          </div>
        )}
      </div>

      {/* The inspector: only while something is selected. */}
      {(selected || many.length > 1) && (
        <aside className="art-inspector">
          <span
            className="art-panel-edge"
            title="Drag to resize. Double-click to reset."
            onMouseDown={startPanelResize}
            onDoubleClick={() => setPanel(280)}
          />
          {selected && inst ? (
            <InstancePanel
              inst={inst}
              component={components.find((c) => c.name === inst.name)}
              onSet={(attr, value) => void setInstance(attr, value)}
              onGoTo={() => goToComponent(inst.name)}
              onDetach={() => void detach()}
              onChat={() =>
                void (async () => {
                  const c = components.find((x) => x.name === inst.name)
                  await addElement(projectId, {
                    ...componentChip({ name: inst.name, title: c?.title ?? inst.name }, inst.frame),
                    html: `<c-${inst.name}${Object.entries(inst.attrs)
                      .map(([k, v]) => ` ${k}="${v.replace(/"/g, '&quot;')}"`)
                      .join('')}>`
                  })
                  setTarget(projectId, 'artifacts')
                })()
              }
              onBack={() => setInst(null)}
            />
          ) : selected && elSel ? (
            <div className="art-element">
              <h3>
                <Icon name="symbol-field" />
                {`<${elSel.tag}>`}
                <button
                  type="button"
                  className="icon-btn"
                  title="Back to the frame"
                  onClick={() => setElSel(null)}
                >
                  <Icon name="close" size={13} />
                </button>
              </h3>
              {elSel.text && <div className="muted small art-element-text">{elSel.text}</div>}
              <button type="button" className="btn primary" onClick={() => void makeComponent()}>
                <Icon name="symbol-class" size={13} /> Make component
              </button>
              <div className="muted small">
                Turns this into a reusable component on the Components page, used here in its place.
              </div>
            </div>
          ) : selected && data?.style && isStyleFrame(selected) ? (
            <StyleEditor
              projectId={projectId}
              version={data.styleVersion}
              changes={data.styleChanges.length}
              onApply={applyStyle}
              live={(name, value) =>
                frameEls.current.forEach((el) =>
                  el.contentWindow?.postMessage(
                    { forge: 'artifacts', type: 'var', name, value },
                    '*'
                  )
                )
              }
            />
          ) : many.length > 1 ? (
            <>
              <h3>
                <Icon name="layout" />
                {many.length} frames selected
              </h3>
              <div className="art-notes">
                {many.map((f) => (
                  <div key={f.id} className="art-note-item">
                    <Icon name={f.size === 'phone' ? 'device-mobile' : 'browser'} size={12} />
                    <span className="grow">
                      {f.name}
                      <small>{SIZE_LABEL[f.size]}</small>
                    </span>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Leave out"
                      onClick={() => toggleSel(f.id)}
                    >
                      <Icon name="close" size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <Button onClick={() => void openBuild(many.map((f) => f.id))}>
                <Icon name="rocket" size={14} /> Build these into my site
              </Button>
              <MovePicker
                pages={pages}
                page={page}
                onMove={(to) =>
                  moveToPage(
                    many.map((f) => f.id),
                    to
                  )
                }
                onNew={newPageFor}
              />
              <div className="muted small">
                Shift-click a frame to add it or leave it out. The AI builds them together, with
                their notes. To move them to another page: Move to, drag them onto a page in the
                list, or ⌘X here and ⌘V there.
              </div>
            </>
          ) : selected ? (
            <>
              <h3>
                <Icon name={selected.size === 'phone' ? 'device-mobile' : 'browser'} />
                {selected.name}
              </h3>
              <div className="muted">
                {SIZE_LABEL[selected.size]} · {selected.group}
                <br />
                {selected.build?.state === 'built'
                  ? 'Built into your site.'
                  : selected.build?.state === 'building'
                    ? 'Being built into your site…'
                    : 'Not on your site yet.'}
              </div>
              <div>
                <div className="section-label">Notes for the AI</div>
                {selected.notes.length ? (
                  <div className="art-notes">
                    {selected.notes.map((n) => (
                      <div key={n.id} className="art-note-item">
                        <span className={cn('dot', `kind-${n.kind}`)}>
                          <Icon name={KIND[n.kind].icon} size={11} />
                        </span>
                        <span className="grow">
                          {n.text}
                          <small>{KIND[n.kind].label}</small>
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Remove note"
                          onClick={() => removeNote(selected, n.id)}
                        >
                          <Icon name="close" size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="muted small">
                    None yet. Pick the note tool in the dock, then click where something should
                    move, what a form should check, or anything else.
                  </div>
                )}
              </div>
              {!selected.id.startsWith('cmp-') && (
                <Button onClick={() => void openBuild([selected.id])}>
                  <Icon name="rocket" size={14} /> Build this into my site
                </Button>
              )}
              <div className="muted small">
                {selected.id.startsWith('cmp-')
                  ? 'A component sheet. To put components on your site, or update them from it, use the Components button at the top of the board.'
                  : 'Frames are quick sketches. Building turns one into real pages in your project and saves a version you can undo.'}
              </div>
              {(versions.data?.length ?? 0) > 1 && (
                <div>
                  <div className="section-label">Versions</div>
                  <div className="art-versions">
                    {versions.data!.map((v, i) => (
                      <button
                        key={v.at}
                        type="button"
                        disabled={i === 0}
                        title={i === 0 ? 'What the frame shows now' : 'Put this version back'}
                        onClick={() => void restoreAt(selected.id, v.at)}
                      >
                        <Icon name={i === 0 ? 'circle-filled' : 'history'} size={12} />
                        {i === 0
                          ? 'Now'
                          : new Date(v.at).toLocaleString([], {
                              dateStyle: 'short',
                              timeStyle: 'short'
                            })}
                        {i > 0 && <small>Restore</small>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <AssetGrid
                assets={assets.data ?? []}
                base={data?.base ?? ''}
                hint="Click an image to use it in this frame, or drag it onto any frame."
                onPick={(a) => assetInto(a, selected)}
              />
            </>
          ) : null}
        </aside>
      )}

      {building && (
        <BuildDialog
          projectId={projectId}
          ids={building.ids}
          image={building.image}
          frames={frames}
          base={data?.base ?? ''}
          onClose={() => setBuilding(null)}
          styleChanges={data?.styleChanges.length ?? 0}
          onStarted={(ids, withStyle) => {
            onBuilt(ids)
            if (withStyle) syncing.current = { ...syncing.current, style: true }
            setBuilding(null)
          }}
        />
      )}
    </div>
  )
}

/* ---------- asking for a change to one element ---------- */

function ChangePopover({
  picked,
  left,
  top,
  onCancel,
  onSend
}: {
  picked: Picked
  left: number
  top: number
  onCancel: () => void
  onSend: (text: string) => void
}): React.JSX.Element {
  const [text, setText] = useState('')
  const what = picked.text
    ? `“${picked.text.slice(0, 60)}${picked.text.length > 60 ? '…' : ''}”`
    : `this ${picked.tag}`
  return (
    <div
      className="art-pop art-change"
      style={{ left, top }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <small>Change {what}</small>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && text.trim()) {
            e.preventDefault()
            onSend(text)
          }
          if (e.key === 'Escape') onCancel()
        }}
        placeholder="e.g. make it bigger, rounder corners, say “Order now”"
      />
      <div className="art-row">
        <span className="hint">Press E to retype highlighted text yourself</span>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={!text.trim()} onClick={() => onSend(text)}>
          Send
        </Button>
      </div>
    </div>
  )
}

/* ---------- the dock at the bottom ---------- */

function Dock({
  tool,
  setTool,
  zoom,
  onZoomIn,
  onZoomOut,
  onFit,
  onTidy,
  frameSize,
  onFrameSize,
  imagesOpen,
  onImages,
  componentsOpen,
  onComponents
}: {
  tool: Tool
  setTool: (t: Tool) => void
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  /** Tidy up this page (not on Components, whose sheets keep their grid). */
  onTidy?: () => void
  frameSize: ArtifactSize
  onFrameSize: (s: ArtifactSize) => void
  imagesOpen: boolean
  onImages: () => void
  componentsOpen: boolean
  onComponents: () => void
}): React.JSX.Element {
  const [menu, setMenu] = useState(false)
  return (
    <div className="art-dock" onMouseDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        className={cn('icon-btn', tool === 'select' && 'on')}
        title="Select and move (V)"
        onClick={() => setTool('select')}
      >
        <Icon name="inspect" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', tool === 'hand' && 'on')}
        title="Move around (H, or hold Space)"
        onClick={() => setTool('hand')}
      >
        <Icon name="move" />
      </button>
      <div className="art-menu-wrap">
        <button
          type="button"
          className={cn('icon-btn', tool === 'frame' && 'on')}
          title={`New frame: ${SIZE_LABEL[frameSize]} (F). Then click on the board to place it.`}
          onClick={() => {
            if (tool === 'frame') setMenu(!menu)
            else {
              setTool('frame')
              setMenu(true)
            }
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <path d="M6 2v14M12 2v14M2 6h14M2 12h14" />
          </svg>
        </button>
        {menu && (
          <div className="art-menu">
            {(
              [
                ['desktop', 'device-desktop', 'Desktop', '1280'],
                ['tablet', 'device-mobile', 'Tablet', '768'],
                ['phone', 'device-mobile', 'Phone', '390'],
                ['section', 'split-vertical', 'Section only', '1280']
              ] as const
            ).map(([s, icon, label, hint]) => (
              <button
                key={s}
                type="button"
                className={cn(s === frameSize && 'on')}
                onClick={() => {
                  setMenu(false)
                  onFrameSize(s)
                }}
              >
                <Icon name={icon} />
                {label}
                <small>{hint}</small>
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        className={cn('icon-btn', imagesOpen && 'on')}
        title="Images: drag your site's images onto frames"
        onClick={onImages}
      >
        <Icon name="file-media" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', componentsOpen && 'on')}
        title="Components: drag them onto frames"
        onClick={onComponents}
      >
        <Icon name="symbol-class" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', tool === 'draw' && 'on')}
        title="Draw on a frame, then turn it into a design (D)"
        onClick={() => setTool('draw')}
      >
        <Icon name="edit" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', tool === 'note' && 'on')}
        title="Pin a note for the AI (N)"
        onClick={() => setTool('note')}
      >
        <Icon name="comment" />
      </button>
      <span className="sep" />
      {onTidy && (
        <button
          type="button"
          className="icon-btn"
          title="Tidy up this page: a row per group, even gaps"
          onClick={onTidy}
        >
          <Icon name="layout" />
        </button>
      )}
      <button type="button" className="icon-btn" title="Zoom out" onClick={onZoomOut}>
        <Icon name="zoom-out" />
      </button>
      <button type="button" className="art-zoom" title="Fit everything (Shift+1)" onClick={onFit}>
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" className="icon-btn" title="Zoom in" onClick={onZoomIn}>
        <Icon name="zoom-in" />
      </button>
    </div>
  )
}

/* ---------- pages ---------- */

type PageItem = { id: string; name: string; route?: string; icon?: string; count: number }
/** Icons a page can have (codicons). */
const PAGE_ICONS = [
  'file',
  'home',
  'tag',
  'credit-card',
  'package',
  'account',
  'organization',
  'mail',
  'info',
  'book',
  'note',
  'question',
  'star-full',
  'heart',
  'rocket',
  'globe',
  'calendar',
  'gift',
  'graph',
  'device-mobile',
  'shield',
  'lock',
  'settings-gear',
  'comment-discussion',
  'bell',
  'location',
  'megaphone',
  'briefcase',
  'mortar-board',
  'beaker'
]

/** The board's pages, like a design tool's: click to show, drag to reorder, right-click for more. */
function PageList({
  pages,
  current,
  renaming,
  onShow,
  onAdd,
  onRename,
  onStartRename,
  onRoute,
  onRemove,
  onOrder,
  onClose,
  onResize,
  onIcon
}: {
  pages: PageItem[]
  current: string
  renaming: string | null
  onShow: (id: string) => void
  onAdd: () => void
  onRename: (id: string, name: string) => void
  onStartRename: (id: string) => void
  onRoute: (id: string, route: string) => void
  onRemove: (id: string) => void
  onOrder: (ids: string[]) => void
  onClose: () => void
  onResize: (e: React.MouseEvent) => void
  onIcon: (id: string, icon: string) => void
}): React.JSX.Element {
  const [picking, setPicking] = useState<{ id: string; x: number; y: number } | null>(null)
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null)
  const [routing, setRouting] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const others = pages.filter((p) => !SYSTEM_PAGES.includes(p.id)).length
  /** Forge's own pages (Site style, Components): fixed name and icon, can't be dragged. */
  const own = (id: string): boolean => SYSTEM_PAGES.includes(id)
  return (
    <nav
      className="art-pages"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => setMenu(null)}
    >
      <div className="art-pages-head">
        <span>Pages</span>
        <button type="button" className="icon-btn" title="New page" onClick={onAdd}>
          <Icon name="add" size={14} />
        </button>
        <button type="button" className="icon-btn" title="Hide pages" onClick={onClose}>
          <Icon name="layout-sidebar-left-off" size={14} />
        </button>
      </div>
      {pages.map((p) => (
        <div
          key={p.id}
          data-page-id={p.id}
          className={cn(
            'art-page',
            p.id === current && 'on',
            p.id === 'site-style' && 'style',
            p.id === 'components' && 'components',
            dragId === p.id && 'dragging'
          )}
          draggable={renaming !== p.id && !own(p.id)}
          onDragStart={(e) => {
            setDragId(p.id)
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('application/x-forge-page', p.id)
          }}
          onDragEnd={() => setDragId(null)}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('application/x-forge-page')) e.preventDefault()
          }}
          onDrop={(e) => {
            const from = e.dataTransfer.getData('application/x-forge-page')
            if (!from || from === p.id) return
            const ids = pages.map((x) => x.id).filter((id) => id !== from)
            ids.splice(ids.indexOf(p.id), 0, from)
            onOrder(ids)
          }}
          onClick={() => onShow(p.id)}
          onDoubleClick={() => !own(p.id) && onStartRename(p.id)}
          onContextMenu={(e) => {
            e.preventDefault()
            setMenu({ id: p.id, x: e.clientX, y: e.clientY })
          }}
        >
          <button
            type="button"
            className="art-page-icon"
            title={own(p.id) ? undefined : 'Change icon'}
            disabled={own(p.id)}
            onClick={(e) => {
              e.stopPropagation()
              const r = e.currentTarget.getBoundingClientRect()
              setPicking({ id: p.id, x: r.left, y: r.bottom + 4 })
            }}
          >
            <Icon
              name={
                p.id === 'site-style'
                  ? 'symbol-color'
                  : p.id === 'components'
                    ? 'symbol-class'
                    : (p.icon ?? 'file')
              }
              size={13}
            />
          </button>
          {renaming === p.id ? (
            <input
              className="input"
              autoFocus
              defaultValue={p.name}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Enter') onRename(p.id, (e.target as HTMLInputElement).value)
                if (e.key === 'Escape') onRename(p.id, '')
              }}
              onBlur={(e) => onRename(p.id, e.target.value)}
            />
          ) : routing === p.id ? (
            <input
              className="input"
              autoFocus
              placeholder="/pricing"
              defaultValue={p.route ?? ''}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation()
                if (e.key === 'Enter') {
                  onRoute(p.id, (e.target as HTMLInputElement).value)
                  setRouting(null)
                }
                if (e.key === 'Escape') setRouting(null)
              }}
              onBlur={(e) => {
                onRoute(p.id, e.target.value)
                setRouting(null)
              }}
            />
          ) : (
            <span className="art-page-name">
              {p.name}
              {p.route && <small>{p.route}</small>}
            </span>
          )}
          <span className="art-page-count">{p.count}</span>
        </div>
      ))}
      {picking && (
        <div
          className="menu art-page-menu art-icon-pick"
          style={{ left: picking.x, top: picking.y }}
          onClick={(e) => e.stopPropagation()}
          onMouseLeave={() => setPicking(null)}
        >
          {PAGE_ICONS.map((name) => (
            <button
              key={name}
              type="button"
              title={name.replace(/-/g, ' ')}
              className={cn(pages.find((x) => x.id === picking.id)?.icon === name && 'on')}
              onClick={() => {
                onIcon(picking.id, name === 'file' ? '' : name)
                setPicking(null)
              }}
            >
              <Icon name={name} size={15} />
            </button>
          ))}
        </div>
      )}
      <div className="art-pages-hint">Drag frames onto a page to move them there.</div>
      <span className="art-pages-edge" title="Drag to resize" onMouseDown={onResize} />
      {menu && (
        <div
          className="menu art-page-menu"
          style={{ left: menu.x, top: menu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          {!own(menu.id) && (
            <>
              <button
                type="button"
                className="menu-row"
                onClick={() => (onStartRename(menu.id), setMenu(null))}
              >
                <Icon name="edit" size={13} />
                <span className="menu-text">Rename</span>
              </button>
              <button
                type="button"
                className="menu-row"
                onClick={() => {
                  setPicking({ id: menu.id, x: menu.x, y: menu.y })
                  setMenu(null)
                }}
              >
                <Icon name="symbol-misc" size={13} />
                <span className="menu-text">Icon…</span>
              </button>
              <button
                type="button"
                className="menu-row"
                onClick={() => (setRouting(menu.id), setMenu(null))}
              >
                <Icon name="link" size={13} />
                <span className="menu-text">
                  Site address<small>The page on your site it stands for, like /pricing</small>
                </span>
              </button>
            </>
          )}
          {(own(menu.id) || others > 1) && (
            <button
              type="button"
              className="menu-row danger"
              onClick={() => {
                // A page with frames asks in a dialog first (askRemovePage).
                setMenu(null)
                onRemove(menu.id)
              }}
            >
              <Icon name="trash" size={13} />
              <span className="menu-text">Delete page</span>
            </button>
          )}
        </div>
      )}
    </nav>
  )
}

/* ---------- the site's style ---------- */

/** The Site style frame: the one that shows style.css. */
const isStyleFrame = (f: ArtifactFrame): boolean =>
  f.group === 'Site style' ||
  f.name === 'Site style' ||
  f.id === 'style-guide' ||
  f.id === 'site-style'

type StyleVar = { name: string; value: string; note: string; kind: 'colour' | 'font' | 'size' }

/**
 * The site's look, edited directly: each variable in style.css, with a colour picker for
 * colours. A change is written at once and every frame reloads with it, no AI involved.
 */
function StyleEditor({
  projectId,
  version,
  live,
  changes,
  onApply
}: {
  projectId: string
  version: number
  /** Sets a variable in every frame at once (no reload). */
  live: (name: string, value: string) => void
  changes: number
  onApply: () => void
}): React.JSX.Element {
  const vars = useQuery({
    queryKey: ['artifact-style', projectId, version],
    queryFn: () => unwrap(window.forge.artifacts.styleVars(projectId)),
    // Keep the rows (and an open colour picker) while the new values load.
    placeholderData: keepPreviousData
  })
  const [error, setError] = useState<string | null>(null)
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const save = (name: string, value: string, wait = 300): void => {
    clearTimeout(timers.current.get(name))
    timers.current.set(
      name,
      setTimeout(() => {
        void window.forge.artifacts.setStyleVar(projectId, name, value).then((res) => {
          setError(res.success ? null : res.error.message)
          if (res.success)
            void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
        })
      }, wait)
    )
  }
  const list = vars.data ?? []
  const groups: [string, StyleVar[]][] = [
    ['Colours', list.filter((v) => v.kind === 'colour')],
    ['Fonts', list.filter((v) => v.kind === 'font')],
    ['Sizes, corners and spacing', list.filter((v) => v.kind === 'size')]
  ]
  return (
    <>
      <h3>
        <Icon name="symbol-color" />
        Site style
      </h3>
      <div className="muted small">
        Every frame uses these. Change one and all frames follow at once. Ask the AI in the chat for
        bigger changes (&ldquo;make it warmer&rdquo;, &ldquo;use a serif for headings&rdquo;).
      </div>
      <Button onClick={onApply}>
        <Icon name="cloud-upload" size={14} /> Apply to my site
        {changes > 0 && <span className="art-count">{changes}</span>}
      </Button>
      <div className="muted small">
        Changes here only affect the board. Apply to my site updates your site&apos;s own colours,
        fonts and sizes so every page follows.
      </div>
      {error && <div className="msg-error">{error}</div>}
      {groups.map(
        ([label, items]) =>
          items.length > 0 && (
            <div key={label}>
              <div className="section-label">{label}</div>
              <div className="art-vars">
                {items.map((v) => (
                  <StyleRow
                    key={v.name}
                    v={v}
                    onChange={(value, wait) => save(v.name, value, wait)}
                    onLive={(value) => live(v.name, value)}
                  />
                ))}
              </div>
            </div>
          )
      )}
    </>
  )
}

function StyleRow({
  v,
  onChange,
  onLive
}: {
  v: StyleVar
  onChange: (value: string, wait?: number) => void
  /** Shows a value in every frame at once, before it's saved. */
  onLive: (value: string) => void
}): React.JSX.Element {
  // What's being typed or picked; otherwise the saved value (which the AI may change too).
  const [draft, setDraft] = useState<string | null>(null)
  const [other, setOther] = useState(false)
  const value = draft ?? v.value
  const set = (x: string, wait = 300): void => {
    setDraft(x)
    onLive(x)
    onChange(x, wait)
  }
  const label = (
    <span className="art-var-name">
      {v.name.replace(/^--/, '')}
      {v.note && <small>{v.note}</small>}
    </span>
  )
  const text = (
    <input
      className="input"
      value={value}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft !== null && draft !== v.value) {
          onLive(draft)
          onChange(draft, 0)
        }
        setDraft(null)
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
      }}
    />
  )

  if (v.kind === 'colour') {
    const hex = /^#[0-9a-f]{6}$/i.test(value)
      ? value
      : /^#[0-9a-f]{3}$/i.test(value)
        ? '#' + value.slice(1).replace(/./g, (c) => c + c)
        : null
    return (
      <label className="art-var" title={v.name}>
        <span className="art-swatch" style={{ background: value }}>
          {hex && (
            <input
              type="color"
              value={hex}
              aria-label={`${v.name} colour`}
              onChange={(e) => set(e.target.value, 200)}
            />
          )}
        </span>
        {label}
        {text}
      </label>
    )
  }

  if (v.kind === 'font' && !other) {
    const current = /^["']?([^"',]+)/.exec(value)?.[1]?.trim() ?? ''
    const known = FONTS.some((f) => f.family === current)
    const groups: [string, typeof FONTS][] = [
      ['Sans', FONTS.filter((f) => f.kind === 'sans')],
      ['Display', FONTS.filter((f) => f.kind === 'display')],
      ['Serif', FONTS.filter((f) => f.kind === 'serif')],
      ['Mono', FONTS.filter((f) => f.kind === 'mono')]
    ]
    return (
      <label className="art-var" title={value}>
        {label}
        <select
          className="input"
          value={current}
          style={{ fontFamily: value }}
          onChange={(e) => {
            if (e.target.value === '__other') return setOther(true)
            set(fontStack(e.target.value), 0)
          }}
        >
          {!known && current && <option value={current}>{current}</option>}
          {groups.map(([g, list]) => (
            <optgroup key={g} label={g}>
              {list.map((f) => (
                <option key={f.family} value={f.family}>
                  {f.family}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="__other">Other…</option>
        </select>
      </label>
    )
  }

  // Sizes: a number with its unit, stepped with the arrows.
  const m = /^(-?\d*\.?\d+)(px|rem|em|%|vw|vh|ch)?$/.exec(value)
  if (v.kind === 'size' && m) {
    const unit = m[2] ?? ''
    return (
      <label className="art-var" title={v.name}>
        {label}
        <span className="art-num">
          <input
            className="input"
            type="number"
            value={m[1]}
            step={unit === 'rem' || unit === 'em' ? 0.125 : 1}
            onChange={(e) => e.target.value !== '' && set(`${e.target.value}${unit}`)}
            onKeyDown={(e) => e.stopPropagation()}
          />
          <select
            className="input art-unit"
            value={unit}
            aria-label={`${v.name} unit`}
            onChange={(e) => {
              const to = e.target.value
              const n = Number(m[1])
              // px, rem and em convert (16px = 1rem), so the size stays the same.
              const px = unit === 'rem' || unit === 'em' ? n * 16 : n
              const next =
                (unit === 'px' || unit === 'rem' || unit === 'em') &&
                (to === 'px' || to === 'rem' || to === 'em')
                  ? to === 'px'
                    ? Math.round(px)
                    : Math.round((px / 16) * 1000) / 1000
                  : n
              set(`${next}${to}`, 0)
            }}
          >
            {(['px', 'rem', 'em', '%', 'vw', 'ch'] as const).map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
            {unit && !['px', 'rem', 'em', '%', 'vw', 'ch'].includes(unit) && (
              <option value={unit}>{unit}</option>
            )}
          </select>
        </span>
      </label>
    )
  }

  return (
    <label className="art-var" title={v.name}>
      {label}
      {text}
    </label>
  )
}

/* ---------- images frames can use ---------- */

function AssetGrid({
  assets,
  base,
  hint,
  onPick
}: {
  assets: { path: string; url: string; frames: boolean }[]
  base: string
  hint: string
  onPick?: (a: { path: string; url: string }) => void
}): React.JSX.Element | null {
  if (!assets.length || !base) return null
  return (
    <div>
      <div className="section-label">Images</div>
      <div className="art-assets">
        {assets.slice(0, 60).map((a) => (
          <button
            key={a.path}
            type="button"
            title={a.path}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-forge-asset', JSON.stringify(a))
              e.dataTransfer.effectAllowed = 'copy'
            }}
            onClick={() => onPick?.(a)}
          >
            {/\.(mp4|webm)$/i.test(a.path) ? (
              <video src={`${base}/${a.url}`} muted preload="metadata" />
            ) : (
              <img src={`${base}/${a.url}`} alt="" loading="lazy" />
            )}
          </button>
        ))}
      </div>
      <div className="muted small">{hint}</div>
    </div>
  )
}

/* ---------- pinning a note ---------- */

function NotePopover({
  left,
  top,
  onCancel,
  onAdd
}: {
  left: number
  top: number
  onCancel: () => void
  onAdd: (kind: ArtifactNoteKind, text: string) => void
}): React.JSX.Element {
  const [kind, setKind] = useState<ArtifactNoteKind>('animation')
  const [text, setText] = useState('')
  return (
    <div className="art-pop" style={{ left, top }} onMouseDown={(e) => e.stopPropagation()}>
      <div className="kinds">
        {(Object.keys(KIND) as ArtifactNoteKind[]).map((k) => (
          <button
            key={k}
            type="button"
            className={cn(k === kind && `on kind-${k}`)}
            onClick={() => setKind(k)}
          >
            <Icon name={KIND[k].icon} size={12} />
            {KIND[k].label}
          </button>
        ))}
      </div>
      {kind === 'animation' && (
        <div className="art-motions">
          {MOTIONS.map((m) => (
            <button key={m} type="button" onClick={() => setText(m)}>
              {m.split(':')[0].replace(/ as it.*| with .*| when .*| continuously.*/, '')}
            </button>
          ))}
        </div>
      )}
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="How should this move, what should it check, or anything else the AI should know"
      />
      <small>Pinned to this spot. The AI gets it when you build.</small>
      <div className="art-row">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={!text.trim()} onClick={() => onAdd(kind, text)}>
          Add note
        </Button>
      </div>
    </div>
  )
}

interface SyncAction {
  label: string
  detail: string
  run: () => void
  disabled?: boolean
}

/**
 * The site style or the components, synced either way: from the site onto the board, or
 * from the board into the site. Shows how many board changes aren't on the site yet.
 */
function SyncPill({
  icon,
  on,
  label,
  changes,
  changesTitle,
  pull,
  push
}: {
  icon: string
  on: boolean
  label: string
  changes: number
  changesTitle: string
  pull: SyncAction
  push: SyncAction | null
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent): void => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', away)
    return () => window.removeEventListener('mousedown', away)
  }, [open])
  const pick = (a: SyncAction): void => {
    setOpen(false)
    a.run()
  }
  return (
    <div className="art-sync" ref={ref}>
      <button
        type="button"
        className={cn('art-style', on && 'on', changes > 0 && 'changed')}
        title={changes ? `Not on the site yet:\n${changesTitle}` : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={icon} size={13} />
        {label}
        {changes > 0 && <span className="art-count">{changes}</span>}
        <Icon name="chevron-down" size={12} />
      </button>
      {open && (
        <div className="menu art-sync-menu" role="menu">
          <button type="button" role="menuitem" className="menu-row" onClick={() => pick(pull)}>
            <Icon name="cloud-download" size={14} />
            <span className="menu-text">
              {pull.label}
              <small>{pull.detail}</small>
            </span>
          </button>
          {push && (
            <button
              type="button"
              role="menuitem"
              className="menu-row"
              disabled={push.disabled}
              onClick={() => pick(push)}
            >
              <Icon name="cloud-upload" size={14} />
              <span className="menu-text">
                {push.label}
                <small>{push.detail}</small>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Deleting a page that has frames: say what goes with it, and how to keep them. */
function DeletePageDialog({
  page,
  onCancel,
  onDelete
}: {
  page: Artifacts['pages'][number] | null
  onCancel: () => void
  onDelete: (id: string) => void
}): React.JSX.Element | null {
  if (!page) return null
  const what = page.count === 1 ? 'frame' : `${page.count} frames`
  return (
    <AlertDialog open onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “{page.name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Its {what} and their notes are deleted with it. To keep them, move them to another page
            first: select them, then Move to, or ⌘X and ⌘V.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className="danger" onClick={() => onDelete(page.id)}>
            Delete page and {what}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Pages Forge keeps for itself: frames can't be moved there. */
const SYSTEM_PAGES = ['site-style', 'components']

/** Move to…: the person's other pages, and a new one. Notes go with the frames. */
function MovePicker({
  pages,
  page,
  onMove,
  onNew
}: {
  pages: Artifacts['pages']
  page: string
  onMove: (to: string) => Promise<void>
  /** Makes a new page and returns its id. */
  onNew: () => Promise<string | null>
}): React.JSX.Element {
  const to = pages.filter((p) => p.id !== page && !SYSTEM_PAGES.includes(p.id))
  return (
    <select
      className="input art-move-page"
      value=""
      title="Move to page (or ⌘X, then ⌘V on the page)"
      aria-label="Move to page"
      onChange={async (e) => {
        const v = e.target.value
        if (!v) return
        const id = v === '+' ? await onNew() : v
        if (id) await onMove(id)
      }}
    >
      <option value="">Move to…</option>
      {to.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
      <option value="+">New page</option>
    </select>
  )
}

/* ---------- Build this ---------- */

function BuildDialog({
  projectId,
  ids,
  image,
  frames,
  base,
  onClose,
  onStarted,
  styleChanges
}: {
  projectId: string
  ids: string[]
  image: Uint8Array | null
  frames: ArtifactFrame[]
  base: string
  onClose: () => void
  onStarted: (ids: string[], withStyle: boolean) => void
  /** Style changes on the board that aren't on the site yet. */
  styleChanges: number
}): React.JSX.Element {
  const [withStyle, setWithStyle] = useState(styleChanges > 0)
  const chosen = frames.filter((f) => ids.includes(f.id))
  const linked = companions(chosen, frames)
  const first = chosen[0]
  // Several frames (not just one with its phone version): one page, top to bottom.
  const inOrder = [...chosen].sort((a, b) => a.y - b.y || a.x - b.x)
  const [ask, setAsk] = useState(
    chosen.length > 1
      ? `Build these as one page, top to bottom in this order: ${inOrder.map((f) => f.name).join(', ')}.`
      : first?.size === 'section'
        ? 'Add this section to the Home page, with our real content.'
        : 'Build this into the site, replacing what it replaces, and use its colors and fonts across the site.'
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const model = useCurrentModel()
  const chatId = useChat((s) => s.currentChat[projectId])
  const working = useChat((s) => {
    const last = chatId ? s.messages[chatId]?.at(-1) : undefined
    return last?.role === 'assistant' && last.status === 'working'
  })
  const notes = [...chosen, ...linked].flatMap((f) => f.notes.map((n) => ({ ...n, frame: f.name })))

  const start = async (): Promise<void> => {
    if (!model) return setError('Pick a model in the chat first.')
    if (working) return setError('Wait for the current reply to finish first.')
    setBusy(true)
    try {
      const brief = await unwrap(window.forge.artifacts.brief(projectId, ids, ask, withStyle))
      await Promise.all(
        ids.map((id) =>
          window.forge.artifacts.update(projectId, id, {
            build: { state: 'building', at: new Date().toISOString() }
          })
        )
      )
      void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
      onStarted(ids, withStyle)
      // The message is the person's words with the frame as a chip; the brief rides in
      // the chip's details for the AI.
      const bytes = image ?? new Uint8Array()
      const draft: Draft = {
        id: crypto.randomUUID(),
        kind: 'element',
        preview: image
          ? await thumbnail(new Blob([bytes as BlobPart], { type: 'image/png' }))
          : null,
        selector: 'body',
        tag: 'frame',
        text: chosen.map((f) => f.name).join(', '),
        html: '',
        image: bytes,
        frame: first.id,
        brief
      }
      await useChat
        .getState()
        .send(
          projectId,
          ask.trim(),
          model.id,
          { inputs: toInputs([draft]), shown: toSent([draft]) },
          { target: 'site' }
        )
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <div
      className="modal-overlay open"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal art-build" role="dialog" aria-label="Build this">
        <div className="art-build-head">
          {first && base && (
            <div className={cn('thumb', first.size === 'phone' && 'phone')}>
              <iframe
                title={first.name}
                src={`${base}/${first.id}.html?v=${first.version}`}
                sandbox="allow-scripts"
                tabIndex={-1}
                style={{ width: first.w, height: first.h }}
              />
            </div>
          )}
          <div>
            <div className="h2">
              Build {chosen.length === 1 ? `“${first?.name}”` : `${chosen.length} frames`} into your
              site
            </div>
            <div className="muted small">
              The AI builds it properly in your project, with your pages and data, and saves a
              version you can undo in History.
            </div>
          </div>
        </div>
        <div className="modal-body">
          <label className="field">
            <span>What should the AI do with it?</span>
            <textarea
              className="input"
              rows={3}
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
            />
          </label>
          {styleChanges > 0 && (
            <label className="art-check">
              <input
                type="checkbox"
                checked={withStyle}
                onChange={(e) => setWithStyle(e.target.checked)}
              />
              <span>
                Also apply my{' '}
                {styleChanges === 1 ? 'style change' : `${styleChanges} style changes`} to the whole
                site
                <small>
                  {withStyle
                    ? 'Your new colours, fonts and sizes go on every page, not just this one.'
                    : 'This page is built with your site’s current look, so it matches the rest. Your style changes stay on the board until you apply them.'}
                </small>
              </span>
            </label>
          )}
          <div>
            <div className="section-label">What the AI gets</div>
            <div className="art-brief">
              {chosen.map((f) => (
                <div key={f.id} className="art-row">
                  <Icon name="browser" size={14} />
                  <span>
                    {f.name}
                    <small>The frame itself</small>
                  </span>
                </div>
              ))}
              {linked.map((f) => (
                <div key={f.id} className="art-row">
                  <Icon name={f.size === 'phone' ? 'device-mobile' : 'link'} size={14} />
                  <span>
                    {f.name}
                    <small>{f.size === 'phone' ? 'The phone version' : 'Goes with it'}</small>
                  </span>
                </div>
              ))}
              {notes.map((n) => (
                <div key={n.id} className="art-row">
                  <span className={cn('dot', `kind-${n.kind}`)}>
                    <Icon name={KIND[n.kind].icon} size={10} />
                  </span>
                  <span>
                    {n.text}
                    <small>
                      {KIND[n.kind].label} on {n.frame}
                    </small>
                  </span>
                </div>
              ))}
              <div className="art-row">
                <Icon name="symbol-color" size={14} />
                <span>
                  Colors and fonts
                  <small>Added to the project’s design notes, so later pages match</small>
                </span>
              </div>
            </div>
          </div>
          {error && <div className="msg-error">{error}</div>}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy || !ask.trim()} onClick={() => void start()}>
            <Icon name="rocket" size={14} /> {busy ? 'Starting…' : 'Start building'}
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ---------- components ---------- */

/** An element in a frame (what the chat box gets as a chip). */
type Chip = {
  selector: string
  tag: string
  text: string
  html: string
  image: Uint8Array
  frame: string
}
type Spot = Omit<Chip, 'image'> & { rect: Rect }

type Instance = {
  frame: string
  name: string
  index: number
  attrs: Record<string, string>
  /** What it draws (for Detach). */
  html: string
  rect: Rect
}

/** The Components panel (from the dock): drag a component onto a frame, or click it. */
function ComponentsPanel({
  components,
  onClose,
  onUse,
  onGoTo,
  onRebuild,
  selectedName
}: {
  components: ArtifactComponent[]
  onClose: () => void
  onUse: (c: ArtifactComponent) => void
  onGoTo: (name: string) => void
  onRebuild: () => void
  selectedName: string | null
}): React.JSX.Element {
  const [q, setQ] = useState('')
  const shown = components.filter(
    (c) => !q.trim() || `${c.title} ${c.name}`.toLowerCase().includes(q.trim().toLowerCase())
  )
  const group = (kind: ArtifactComponent['kind'], label: string): React.JSX.Element | null => {
    const list = shown.filter((c) => c.kind === kind)
    if (!list.length) return null
    return (
      <>
        <div className="section-label">{label}</div>
        {list.map((c) => (
          <div
            key={c.name}
            className="art-comp"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData(
                'application/x-forge-component',
                JSON.stringify({ name: c.name, title: c.title })
              )
              e.dataTransfer.effectAllowed = 'copy'
            }}
            onClick={() => onUse(c)}
            title={selectedName ? `Use it in “${selectedName}”` : 'Add to your message'}
          >
            <Icon name="symbol-class" size={13} />
            <span className="grow">
              {c.title}
              <small>
                {c.variants.length > 1 ? `${c.variants.length} variants` : 'one variant'}
                {c.usedIn.length
                  ? ` · in ${c.usedIn.length} frame${c.usedIn.length > 1 ? 's' : ''}`
                  : ''}
              </small>
            </span>
            <button
              type="button"
              className="icon-btn"
              title="Show the main component"
              onClick={(e) => {
                e.stopPropagation()
                onGoTo(c.name)
              }}
            >
              <Icon name="go-to-file" size={13} />
            </button>
          </div>
        ))}
      </>
    )
  }
  return (
    <div className="art-images art-components" onMouseDown={(e) => e.stopPropagation()}>
      <div className="art-images-head">
        <b>Components</b>
        <button type="button" className="icon-btn" title="Close" onClick={onClose}>
          <Icon name="close" size={14} />
        </button>
      </div>
      {components.length > 0 && (
        <input
          className="input art-comp-search"
          placeholder="Find a component"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      )}
      <div className="art-comp-list">
        {group('primitive', 'Primitives')}
        {group('composite', 'Built from them')}
        {!components.length && (
          <div className="muted small">
            No components yet. Rebuild them from your site, or select an element in a frame and
            press Make component.
          </div>
        )}
      </div>
      <button type="button" className="btn" onClick={onRebuild}>
        <Icon name="refresh" size={13} /> Rebuild from my site
      </button>
      <div className="muted small">
        {selectedName
          ? `Click one to use it in “${selectedName}”, or drag it onto any frame.`
          : 'Drag one onto a frame, or click it to add it to your message.'}
      </div>
    </div>
  )
}

/** A component selected in a frame: its variant and properties, like a design tool. */
function InstancePanel({
  inst,
  component,
  onSet,
  onGoTo,
  onDetach,
  onChat,
  onBack
}: {
  inst: Instance
  component: ArtifactComponent | undefined
  onSet: (attr: string, value: string | null) => void
  onGoTo: () => void
  onDetach: () => void
  onChat: () => void
  onBack: () => void
}): React.JSX.Element {
  const variants = component?.variants ?? []
  return (
    <div className="art-instance">
      <h3>
        <Icon name="symbol-class" />
        <span className="grow">{component?.title ?? inst.name}</span>
        <button type="button" className="icon-btn" title="Back to the frame" onClick={onBack}>
          <Icon name="close" size={13} />
        </button>
      </h3>
      <div className="muted small">
        {`<c-${inst.name}>`}
        {component?.source ? ` · ${component.source}` : ''}
      </div>
      {!component && (
        <div className="msg-error small">
          This component is gone. Detach it to keep what it shows.
        </div>
      )}
      {variants.length > 1 && (
        <label className="art-field">
          <span>Variant</span>
          <select
            className="input"
            value={inst.attrs.variant ?? variants[0]}
            onChange={(e) =>
              onSet('variant', e.target.value === variants[0] ? null : e.target.value)
            }
          >
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
      )}
      {(component?.props ?? []).map((p) => (
        <InstanceProp
          key={`${inst.frame}-${inst.index}-${p}`}
          name={p}
          value={inst.attrs[p]}
          fallback={component?.defaults[p] ?? ''}
          onSet={(v) => onSet(p, v)}
        />
      ))}
      <div className="art-instance-actions">
        <button type="button" className="btn" onClick={onGoTo} disabled={!component}>
          <Icon name="go-to-file" size={13} /> Go to main component
        </button>
        <button type="button" className="btn" onClick={onChat}>
          <Icon name="comment" size={13} /> Add to chat
        </button>
        <button
          type="button"
          className="btn"
          onClick={onDetach}
          title="Make it plain HTML in this frame only"
        >
          <Icon name="debug-disconnect" size={13} /> Detach
        </button>
      </div>
      <div className="muted small">
        Changes to the main component show up in every frame that uses it.
      </div>
    </div>
  )
}

function InstanceProp({
  name,
  value,
  fallback,
  onSet
}: {
  name: string
  value: string | undefined
  fallback: string
  onSet: (value: string | null) => void
}): React.JSX.Element {
  const [text, setText] = useState(value ?? '')
  const commit = (): void => {
    if (text === (value ?? '')) return
    onSet(text === '' ? null : text)
  }
  return (
    <label className="art-field">
      <span>{name.replace(/[-_]/g, ' ')}</span>
      <input
        className="input"
        value={text}
        placeholder={fallback}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') setText(value ?? '')
        }}
      />
    </label>
  )
}
