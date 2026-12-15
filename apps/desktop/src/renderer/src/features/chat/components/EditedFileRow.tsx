import { Button } from '@renderer/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@renderer/components/ui/collapsible'
import type { FileEdit } from '../lib/steps'
import { lineCounts } from '../lib/steps'
import { CodePeek } from './CodePeek'

/** One changed file in the "Edited N files" card (.ef); opens to a peek at its new code. */
export function EditedFileRow({ file }: { file: FileEdit }): React.JSX.Element {
  return (
    <Collapsible className="border-t border-line">
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          disabled={!file.preview}
          className="h-auto w-full justify-between gap-[10px] rounded-none py-[6px] pr-[10px] pl-[31px] text-left font-mono text-[11px] font-normal text-text-muted hover:bg-transparent hover:text-paper disabled:opacity-100"
        >
          <span className="min-w-0 truncate">{file.path}</span>
          <em className="flex-none text-text-faint not-italic">
            {lineCounts(file.added, file.removed)}
          </em>
        </Button>
      </CollapsibleTrigger>
      {file.preview && (
        <CollapsibleContent className="px-[10px] pb-[8px]">
          <CodePeek file={null} code={file.preview} />
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}
