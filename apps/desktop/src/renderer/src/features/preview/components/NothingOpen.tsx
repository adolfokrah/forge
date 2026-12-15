import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'

/** The pane with no tab to show: how to open one (and, in a video project, Motion). */
export function NothingOpen({
  isVideoProject,
  onOpenMotion
}: {
  isVideoProject: boolean
  onOpenMotion: () => void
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
      {isVideoProject && (
        <Button size="sm" onClick={onOpenMotion}>
          <Icon name="film" /> Open Motion
        </Button>
      )}
    </Empty>
  )
}
