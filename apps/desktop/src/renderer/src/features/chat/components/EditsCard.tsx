import { PencilSimple as Pencil } from '@phosphor-icons/react'
import type { AgentStep } from '@shared/models'
import { LineCounts } from '@renderer/components/git/LineCounts'
import { fileEdits } from '../lib/steps'
import { EditedFileRow } from './EditedFileRow'

/** "Edited 3 files  +48 −21", then one row per file (.edits). A row opens to the new code. */
export function EditsCard({ steps }: { steps: AgentStep[] }): React.JSX.Element {
  const { files, added, removed } = fileEdits(steps)
  return (
    <div className="flex-none overflow-hidden rounded-[10px] border border-line bg-ink-2 text-[13px]">
      <div className="flex items-center gap-[8px] px-[10px] py-[8px] text-text-muted">
        <Pencil className="size-[13px] flex-none" />
        Edited {files.length} {files.length === 1 ? 'file' : 'files'}
        <LineCounts added={added} removed={removed} className="ml-auto text-[12px]" />
      </div>
      {files.map((f) => (
        <EditedFileRow key={f.path} file={f} />
      ))}
    </div>
  )
}
