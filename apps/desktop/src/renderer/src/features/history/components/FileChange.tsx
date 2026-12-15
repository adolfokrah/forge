import { LineCounts } from '@renderer/components/git/LineCounts'
import { gitTextClass } from '@renderer/lib/git-status'
import { cn } from '@renderer/lib/cn'
import type { VersionFile } from '@shared/models'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@renderer/components/ui/collapsible'
import { useFileDiff } from '../hooks/useFileDiff'
import { fileStatusLabel } from '../lib/versions'
import { DiffView } from './DiffView'

/** A file a version changed (frames split-history: .fc): its path and counts; opens to its diff. */
export function FileChange({
  projectId,
  hash,
  file,
  startOpen
}: {
  projectId: string
  hash: string
  file: VersionFile
  startOpen?: boolean
}): React.JSX.Element {
  const { open, setOpen, diff } = useFileDiff(projectId, hash, file.path, startOpen)
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        title={`${fileStatusLabel(file.status)} ${file.label}`}
        className="mb-[6px] flex w-full items-center justify-between rounded-[8px] border border-line bg-ink-2 px-[10px] py-[7px] text-left text-[13px] hover:bg-ink-3"
      >
        <span
          className={cn('mr-2 min-w-0 truncate font-mono text-[12.5px]', gitTextClass(file.status))}
        >
          {file.path}
        </span>
        <LineCounts added={file.added} removed={file.removed} className="flex-none text-[12px]" />
      </CollapsibleTrigger>
      <CollapsibleContent>{diff !== null && <DiffView text={diff} />}</CollapsibleContent>
    </Collapsible>
  )
}
