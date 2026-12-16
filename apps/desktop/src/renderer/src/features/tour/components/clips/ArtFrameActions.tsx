import { DotsThree as Ellipsis } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import {
  BAR_ACTION,
  BAR_DIVIDER,
  BAR_PRIMARY,
  FLOAT_BAR
} from '@renderer/features/artifacts/lib/classes'
import { cn } from '@renderer/lib/cn'

/** The selected frame's bar at the board's bottom: its name, ask about it, Build this. */
export function ArtFrameActions({ name = 'Hero · Bold' }: { name?: string }): React.JSX.Element {
  return (
    <div className={cn(FLOAT_BAR, 'bottom-[66px] left-1/2 -translate-x-1/2')}>
      <span className="font-medium">{name}</span>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button variant="ghost" tabIndex={-1} className={BAR_ACTION}>
        Ask about it
      </Button>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button tabIndex={-1} className={BAR_PRIMARY} data-tour="build-this">
        Build this
      </Button>
      <Button variant="ghost" tabIndex={-1} className={cn(BAR_ACTION, 'px-1.5')}>
        <Ellipsis className="size-3.5" />
      </Button>
    </div>
  )
}
