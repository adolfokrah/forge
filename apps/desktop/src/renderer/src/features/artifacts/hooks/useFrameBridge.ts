import { useEffect, useRef } from 'react'
import type { ArtifactFrame, Artifacts } from '@shared/models'
import { artifactsApi } from '@renderer/queries/artifacts'
import type { Hit } from '../types'

/**
 * The board's line to each frame's page (the frame helper in its iframe): the iframes,
 * what the AI has written so far, style and component changes, and what's under a point.
 */
export function useFrameBridge({
  projectId,
  data
}: {
  projectId: string
  data: Artifacts | null
}): {
  frameEls: React.RefObject<Map<string, HTMLIFrameElement>>
  liveHtml: React.RefObject<Map<string, string>>
  hits: React.RefObject<Map<number, (h: Hit | null) => void>>
  setFrameEl: (id: string, el: HTMLIFrameElement | null) => void
  hitAt: (f: ArtifactFrame, x: number, y: number) => Promise<Hit | null>
  styleVarLive: (name: string, value: string) => void
} {
  // Inside the selected frame: picked elements go to the chat as chips; retyped text waits here.
  const frameEls = useRef(new Map<string, HTMLIFrameElement>())
  /** Keeps each frame's iframe, by frame id, while it's on the board. */
  const setFrameEl = (id: string, el: HTMLIFrameElement | null): void => {
    if (el) frameEls.current.set(id, el)
    else frameEls.current.delete(id)
  }
  // Frames the AI is writing: what has arrived so far, passed on to their live pages.
  const liveHtml = useRef(new Map<string, string>())
  useEffect(
    () =>
      artifactsApi().onDraft(({ projectId: p, id, html }) => {
        if (p !== projectId) return
        liveHtml.current.set(id, html)
        frameEls.current
          .get(id)
          ?.contentWindow?.postMessage({ forge: 'artifacts', type: 'html', html }, '*')
      }),
    [projectId]
  )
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
  /** Sets a style variable in every frame at once (no reload). */
  const styleVarLive = (name: string, value: string): void =>
    frameEls.current.forEach((el) =>
      el.contentWindow?.postMessage({ forge: 'artifacts', type: 'var', name, value }, '*')
    )
  return { frameEls, liveHtml, hits, setFrameEl, hitAt, styleVarLive }
}
