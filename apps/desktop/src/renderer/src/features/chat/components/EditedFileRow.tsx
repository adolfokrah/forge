import type { FileEdit } from '../lib/steps'
import { lineCounts } from '../lib/steps'
import { useStepRow } from '../hooks/useStepRow'
import { CodePeek } from './CodePeek'

/** One changed file in the "Edited N files" card (.ef); opens to a peek at its new code. */
export function EditedFileRow({ file }: { file: FileEdit }): React.JSX.Element {
  const { open, setOpen } = useStepRow()
  return (
    <div className="border-t border-line">
      <button
        type="button"
        disabled={!file.preview}
        aria-expanded={open}
        className="flex w-full justify-between gap-[10px] py-[6px] pr-[10px] pl-[31px] text-left font-mono text-[11px] text-text-muted enabled:hover:text-paper"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="min-w-0 truncate">{file.path}</span>
        <em className="flex-none text-text-faint not-italic">
          {lineCounts(file.added, file.removed)}
        </em>
      </button>
      {open && file.preview && (
        <div className="px-[10px] pb-[8px]">
          <CodePeek file={null} code={file.preview} />
        </div>
      )}
    </div>
  )
}
