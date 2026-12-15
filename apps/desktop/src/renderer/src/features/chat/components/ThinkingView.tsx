import { CaretRight as ChevronRight } from '@phosphor-icons/react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@renderer/components/ui/collapsible'
import { cn } from '@renderer/lib/cn'
import { LOG_LINE } from '../lib/classes'

/** What the AI is thinking, as a faint line that opens to the text. */
export function ThinkingView({ text, live }: { text: string; live: boolean }): React.JSX.Element {
  return (
    <Collapsible className="flex flex-col gap-[6px]">
      <CollapsibleTrigger className={cn(LOG_LINE, 'group w-fit hover:text-paper')}>
        <ChevronRight className="size-[15px] transition-transform group-data-[state=open]:rotate-90" />
        <span className={cn(live && 'shimmer')}>{live ? 'Thinking…' : 'Thought it through'}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="border-l border-line pl-[12px] whitespace-pre-wrap text-text-faint">
        {text.trim()}
      </CollapsibleContent>
    </Collapsible>
  )
}
