import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { useMotionActions } from '../hooks/useMotionActions'
import { ExportPopover } from './ExportPopover'

/** In the tab row while Motion is showing (in place of Save and Publish): New video and Export. */
export function MotionActions({ projectId }: { projectId: string }): React.JSX.Element {
  const { newVideo } = useMotionActions(projectId)
  return (
    <>
      <Button
        variant="outline"
        className="h-7 gap-[6px] rounded-[8px] px-[10px] text-[13.5px] font-normal [&_svg:not([class*=size-])]:size-[14px]"
        onClick={newVideo}
      >
        <Icon name="add" /> New video
      </Button>
      <ExportPopover projectId={projectId} />
    </>
  )
}
