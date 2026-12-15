import type { AgentQuestion, PromptAnswer } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { QuestionBlock } from './QuestionBlock'

/** The AI's questions, answered together with one button. */
export function QuestionPrompt({
  questions,
  picks,
  setPicks,
  sending,
  reply
}: {
  questions: AgentQuestion[]
  picks: Record<string, string[]>
  setPicks: React.Dispatch<React.SetStateAction<Record<string, string[]>>>
  sending: boolean
  reply: (a: PromptAnswer) => Promise<void>
}): React.JSX.Element {
  return (
    <>
      {questions.map((q) => (
        <QuestionBlock
          key={q.id}
          q={q}
          value={picks[q.id] ?? []}
          onChange={(v) => setPicks((p) => ({ ...p, [q.id]: v }))}
        />
      ))}
      <div className="ask-actions">
        <Button
          disabled={sending || questions.some((q) => !(picks[q.id] ?? []).length)}
          onClick={() => void reply({ kind: 'question', answers: picks })}
        >
          Answer
        </Button>
      </div>
    </>
  )
}
