import { PaneMenuTrigger } from '@renderer/components/menu/PaneMenuTrigger'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { useExportPopover } from '../hooks/useExportPopover'
import { ExportChoose } from './ExportChoose'
import { ExportRunning } from './ExportRunning'
import { ExportDone } from './ExportDone'

/** Export in the tab row on Motion: pick a quality, watch it render, then find the MP4. */
export function ExportPopover({ projectId }: { projectId: string }): React.JSX.Element {
  const e = useExportPopover(projectId)
  const running = e.status?.state === 'running'
  return (
    <Popover open={e.open} onOpenChange={e.setOpen}>
      <PopoverTrigger asChild>
        <PaneMenuTrigger
          solid
          busy={running}
          icon="film"
          label={
            running
              ? `Exporting ${e.status?.state === 'running' ? e.status.percent : 0}%`
              : 'Export'
          }
          disabled={!e.videoName}
        />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[320px] gap-0 p-0">
        <div className="border-b border-line px-[14px] pt-[12px] pb-[10px]">
          <b className="block truncate text-[14px] font-medium text-paper">
            {e.videoName ?? 'Your video'}
          </b>
          <small className="block text-[12.5px] text-text-faint">MP4 video</small>
        </div>
        {e.status?.state === 'running' ? (
          <ExportRunning percent={e.status.percent} />
        ) : e.status?.state === 'done' ? (
          <ExportDone
            file={e.status.file}
            poster={e.poster}
            onReveal={e.reveal}
            onAgain={e.again}
          />
        ) : (
          <ExportChoose
            quality={e.quality}
            onQuality={e.setQuality}
            error={e.status?.state === 'failed' ? e.status.error : null}
            onExport={e.start}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}
