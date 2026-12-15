import type { AgentQuestion } from '@shared/models'
import { Input } from '@renderer/components/ui/input'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { OTHER } from '../lib/constants'
import { useQuestionBlock } from '../hooks/useQuestionBlock'

const CHIP =
  'h-auto min-w-0 flex-none rounded-full border border-line px-[10px] py-[4px] text-[12px] font-normal text-text-muted shadow-none hover:bg-ink-3 hover:text-paper data-[state=on]:border-transparent data-[state=on]:bg-paper data-[state=on]:text-ink'

/** One of the AI's questions (.qq): its choices as chips, and "Something else…" for your own words. */
export function QuestionBlock({
  q,
  value,
  onChange
}: {
  q: AgentQuestion
  value: string[]
  onChange: (v: string[]) => void
}): React.JSX.Element {
  const { selected, otherOpen, other, pick, typeOther } = useQuestionBlock({ q, value, onChange })
  return (
    <div className="mb-[10px]">
      <b className="mb-[6px] block font-medium">{q.question}</b>
      {q.options.length > 0 && (
        <ToggleGroup
          type="multiple"
          value={selected}
          onValueChange={pick}
          spacing={1.5}
          aria-label={q.question}
          className="flex w-full flex-wrap"
        >
          {q.options.map((o) => (
            <ToggleGroupItem
              key={o.label}
              value={o.label}
              title={o.description || undefined}
              className={CHIP}
            >
              {o.label}
            </ToggleGroupItem>
          ))}
          <ToggleGroupItem value={OTHER} className={CHIP}>
            Something else…
          </ToggleGroupItem>
        </ToggleGroup>
      )}
      {otherOpen && (
        <Input
          autoFocus={q.options.length > 0}
          placeholder={q.options.length ? 'Say it in your own words' : 'Your answer'}
          value={other}
          onChange={(e) => typeOther(e.target.value)}
          className="mt-[8px] h-8 rounded-[8px] border-line bg-ink text-[12.5px]"
        />
      )}
    </div>
  )
}
