import type { AgentQuestion } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { useQuestionBlock } from '../hooks/useQuestionBlock'

/** One of the AI's questions: its options, plus a box for the person's own answer. */
export function QuestionBlock({
  q,
  value,
  onChange
}: {
  q: AgentQuestion
  value: string[]
  onChange: (v: string[]) => void
}): React.JSX.Element {
  const { other, toggle, typeOther } = useQuestionBlock({ q, value, onChange })
  return (
    <div className="ask-q">
      {q.header && <span className="ask-chip">{q.header}</span>}
      <div className="ask-text">{q.question}</div>
      <div className="ask-options">
        {q.options.map((o) => (
          <button
            key={o.label}
            type="button"
            className={cn('ask-option', value.includes(o.label) && 'on')}
            aria-pressed={value.includes(o.label)}
            onClick={() => toggle(o.label)}
          >
            <Icon
              name={
                q.multi
                  ? value.includes(o.label)
                    ? 'pass-filled'
                    : 'circle-large-outline'
                  : value.includes(o.label)
                    ? 'circle-filled'
                    : 'circle-large-outline'
              }
              size={14}
            />
            <span>
              {o.label}
              {o.description && <small>{o.description}</small>}
            </span>
          </button>
        ))}
        <input
          className="input"
          placeholder={q.options.length ? 'Something else…' : 'Your answer'}
          value={other}
          onChange={(e) => typeOther(e.target.value)}
        />
      </div>
    </div>
  )
}
