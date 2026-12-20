import { CaretRight as ChevronRight } from '@phosphor-icons/react'
import type { AgentStep } from '@shared/models'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@renderer/components/ui/collapsible'
import { failureIsLoud, isFileEdit } from '../lib/steps'
import { LOG_LINE } from '../lib/classes'
import { EditsCard } from './EditsCard'
import { StepRow } from './StepRow'

/** The actions a reply took: faint lines, and the files it changed in one card. Long finished lists fold. */
export function Steps({
  steps,
  open,
  lastPart,
  replyFailed,
  editsOnly = false
}: {
  steps: AgentStep[]
  open: boolean
  /** These are the reply's last actions. */
  lastPart: boolean
  replyFailed: boolean
  /** Only the changed files (the reply's other work is folded away). */
  editsOnly?: boolean
}): React.JSX.Element {
  const others = steps.filter((s) => !isFileEdit(s))
  const edits = steps.filter(isFileEdit)
  const lines = others.map((s, i) => (
    <StepRow key={s.id} step={s} loud={failureIsLoud(others, i, lastPart, replyFailed)} />
  ))
  if (editsOnly) return <>{edits.length > 0 && <EditsCard steps={edits} />}</>
  return (
    <>
      {open || others.length <= 3 ? (
        lines
      ) : (
        <Collapsible className="flex flex-col gap-[10px]">
          <CollapsibleTrigger className={`${LOG_LINE} group w-fit hover:text-paper`}>
            <ChevronRight className="size-[15px] transition-transform group-data-[state=open]:rotate-90" />
            {others.length} steps
          </CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-[10px]">{lines}</CollapsibleContent>
        </Collapsible>
      )}
      {edits.length > 0 && <EditsCard steps={edits} />}
    </>
  )
}
