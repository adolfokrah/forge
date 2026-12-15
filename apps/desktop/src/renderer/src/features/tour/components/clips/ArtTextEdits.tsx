import { PencilSimple as Pencil } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import {
  BAR_ACTION,
  BAR_DIVIDER,
  BAR_PRIMARY,
  FLOAT_BAR
} from '@renderer/features/artifacts/lib/classes'
import { cn } from '@renderer/lib/cn'

/** The bar for text retyped in a frame, waiting to go to the AI. */
export function ArtTextEdits(): React.JSX.Element {
  return (
    <div className={cn(FLOAT_BAR, 'top-14 left-1/2 -translate-x-1/2')} data-tour="art-edits">
      <Pencil className="size-3.5 text-text-faint" />1 text change
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button variant="ghost" tabIndex={-1} className={BAR_ACTION}>
        Discard
      </Button>
      <Button tabIndex={-1} className={BAR_PRIMARY} data-tour="send-edits">
        Send to AI
      </Button>
    </div>
  )
}
