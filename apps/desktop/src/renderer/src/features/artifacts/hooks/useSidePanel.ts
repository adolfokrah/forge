import { useState } from 'react'
import type { ArtifactFrame } from '@shared/models'
import { isStyleFrame } from '../lib/frames'
import type { Instance, Spot } from '../types'

/**
 * What's down the board's right side: the selected frame's versions, its details (the
 * inspector), or nothing. Details open by themselves for a component or element picked in a
 * frame and for the Site style frame; otherwise from the selection bar's Details.
 */
export function useSidePanel({
  selected,
  many,
  hasStyle,
  versionsOpen,
  inst,
  setInst,
  elSel,
  setElSel,
  setSel,
  panelW
}: {
  selected: ArtifactFrame | null
  many: ArtifactFrame[]
  /** The board has a site style to edit. */
  hasStyle: boolean
  versionsOpen: boolean
  inst: Instance | null
  setInst: (i: Instance | null) => void
  elSel: Spot | null
  setElSel: (s: Spot | null) => void
  setSel: (id: string | null) => void
  panelW: number
}): {
  showVersions: boolean
  showDetails: boolean
  openDetails: () => void
  closeDetails: () => void
  /** The width the panel takes from the board (bars and the dock centre in what's left). */
  shift: number
} {
  const [details, setDetails] = useState(false)
  const showVersions = !!selected && versionsOpen
  const styleOpen = !!selected && hasStyle && isStyleFrame(selected)
  const showDetails =
    !showVersions &&
    (!!selected || many.length > 1) &&
    (details || (!!selected && (!!inst || !!elSel)) || styleOpen)
  const closeDetails = (): void => {
    if (selected && inst) return setInst(null)
    if (selected && elSel) return setElSel(null)
    if (details) return setDetails(false)
    setSel(null)
  }
  return {
    showVersions,
    showDetails,
    openDetails: () => setDetails(true),
    closeDetails,
    shift: showVersions ? 230 : showDetails ? panelW : 0
  }
}
