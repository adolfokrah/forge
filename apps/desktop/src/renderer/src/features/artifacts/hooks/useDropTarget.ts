import { useRef, useState } from 'react'
import type { ArtifactFrame } from '@shared/models'
import type { DropOn, Hit } from '../types'

/** An image or component dragged over a frame: where, and what's under the pointer there. */
export function useDropTarget({
  hitAt
}: {
  hitAt: (f: ArtifactFrame, x: number, y: number) => Promise<Hit | null>
}): {
  dropOn: DropOn | null
  setDropOn: React.Dispatch<React.SetStateAction<DropOn | null>>
  dragOver: (f: ArtifactFrame, at: [number, number], time: number, component?: boolean) => void
} {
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
  return { dropOn, setDropOn, dragOver }
}
