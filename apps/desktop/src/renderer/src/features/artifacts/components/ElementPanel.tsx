import { Cube as Box, SelectionPlus as SquareDashedMousePointer } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { PANEL_NOTE } from '../lib/classes'
import type { Spot } from '../types'
import { PanelHeader } from './PanelHeader'

/** A plain element selected in a frame: make it a reusable component. */
export function ElementPanel({
  elSel,
  onBack,
  onMakeComponent
}: {
  elSel: Spot
  onBack: () => void
  onMakeComponent: () => void
}): React.JSX.Element {
  return (
    <>
      <PanelHeader
        icon={<SquareDashedMousePointer />}
        title={`<${elSel.tag}>`}
        closeTitle="Back to the frame"
        onClose={onBack}
      />
      {elSel.text && <p className="line-clamp-4 text-[13px] text-text-muted">{elSel.text}</p>}
      <Button size="sm" onClick={onMakeComponent}>
        <Box className="size-3.5" /> Make component
      </Button>
      <p className={PANEL_NOTE}>
        Turns this into a reusable component on the Components page, used here in its place.
      </p>
    </>
  )
}
