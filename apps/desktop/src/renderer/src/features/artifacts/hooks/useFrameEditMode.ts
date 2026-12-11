import { useEffect } from 'react'

/* ---------- inside a frame: pick an element, retype text ---------- */
/** Tells every frame whether it takes clicks itself: only the selected one, with the Select tool. */
export function useFrameEditMode({
  frameEls,
  tool,
  space,
  sel
}: {
  frameEls: React.RefObject<Map<string, HTMLIFrameElement>>
  tool: string
  space: boolean
  sel: string | null
}): { live: boolean; tell: (id: string, el: HTMLIFrameElement | undefined) => void } {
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
  return { live, tell }
}
