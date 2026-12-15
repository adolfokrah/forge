import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'

/** The pane with no tab to show: how to open one (and the project's own tab: Motion, Design). */
export function NothingOpen({
  insteadLabel,
  isVideoProject,
  onOpenInstead
}: {
  /** "Open Motion", "Open Design", or null when there's nothing to offer. */
  insteadLabel: string | null
  isVideoProject: boolean
  onOpenInstead: () => void
}): React.JSX.Element {
  return (
    <Empty className="flex-1 p-6">
      <EmptyHeader>
        <EmptyMedia className="size-10 rounded-[10px] border border-line bg-ink-3 text-paper [&_svg]:size-5">
          <Icon name={isVideoProject ? 'film' : 'add'} />
        </EmptyMedia>
        <EmptyTitle className="text-[16px] font-medium text-paper">Nothing open here</EmptyTitle>
        <EmptyDescription className="text-[14px] text-text-muted">
          Open a tab with + above: a browser tab, Code, History and more.
        </EmptyDescription>
      </EmptyHeader>
      {insteadLabel && (
        <Button size="sm" onClick={onOpenInstead}>
          <Icon name={isVideoProject ? 'film' : 'layout'} /> {insteadLabel}
        </Button>
      )}
    </Empty>
  )
}
