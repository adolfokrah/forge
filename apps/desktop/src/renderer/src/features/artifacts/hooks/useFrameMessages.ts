import { useEffect } from 'react'
import { addElement } from '@renderer/features/attachments/useAttachments'
import type { Hit, Instance, Picked, Rect, Spot, TextEdit, View } from '../types'

/**
 * Messages from the frames' pages: their heights, what's under a point, live pages ready
 * for what the AI has written, and, from the selected frame only, picks, components and
 * elements selected, retyped text, Escape and scrolling.
 */
export function useFrameMessages({
  projectId,
  sel,
  frameEls,
  liveHtml,
  hits,
  setHeights,
  saveHeight,
  pictureOf,
  setTarget,
  setHint,
  setInst,
  setElSel,
  setPicked,
  setEdits,
  board,
  viewNow,
  zoomAt,
  setView,
  setSpace,
  setZoomHeld
}: {
  projectId: string
  sel: string | null
  frameEls: React.RefObject<Map<string, HTMLIFrameElement>>
  liveHtml: React.RefObject<Map<string, string>>
  hits: React.RefObject<Map<number, (h: Hit | null) => void>>
  setHeights: React.Dispatch<React.SetStateAction<Record<string, number>>>
  saveHeight: (id: string, h: number) => void
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  setTarget: (projectId: string, target: 'artifacts') => void
  setHint: (hint: string | null) => void
  setInst: (inst: Instance | null) => void
  setElSel: (spot: Spot | null) => void
  setPicked: (p: Picked | null) => void
  setEdits: React.Dispatch<React.SetStateAction<TextEdit[]>>
  board: React.RefObject<HTMLDivElement | null>
  viewNow: React.RefObject<View>
  zoomAt: (factor: number, cx?: number, cy?: number) => void
  setView: React.Dispatch<React.SetStateAction<View>>
  /** Space held inside the selected frame: the board pans, as with Space anywhere else. */
  setSpace: (held: boolean) => void
  /** Z held inside the selected frame: the zoom tool, as with Z anywhere else. */
  setZoomHeld: (held: boolean) => void
}): void {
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
      if (d.type === 'space') setSpace((d as { down?: unknown }).down === true)
      if (d.type === 'zoomkey') setZoomHeld((d as { down?: unknown }).down === true)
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
}
