import type { PromptAnswer } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Textarea } from '@renderer/components/ui/textarea'
import { CARD_BUTTON, CARD_BUTTON_PRIMARY } from '../lib/classes'
import { planSteps } from '../lib/plan-steps'
import { Markdown } from './Markdown'

/** The AI's plan (numbered when it is one list): go ahead, or say what should be different. */
export function PlanPrompt({
  plan,
  changing,
  setChanging,
  feedback,
  setFeedback,
  sending,
  reply
}: {
  plan: string
  changing: boolean
  setChanging: (changing: boolean) => void
  feedback: string
  setFeedback: (feedback: string) => void
  sending: boolean
  reply: (a: PromptAnswer) => Promise<void>
}): React.JSX.Element {
  const steps = planSteps(plan)
  return (
    <>
      {steps ? (
        <ol className="mt-[4px] mb-[10px]">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-[8px] py-[3px] text-text-muted">
              <span className="grid size-[18px] flex-none place-items-center rounded-full border border-line bg-ink-3 text-[11px] text-paper">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      ) : (
        plan && (
          <div className="mb-[10px]">
            <Markdown text={plan} />
          </div>
        )
      )}
      {changing && (
        <Textarea
          rows={3}
          autoFocus
          placeholder="What should be different?"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className="mb-[10px] min-h-16 rounded-[8px] border-line bg-ink text-[13.5px]"
        />
      )}
      <div className="flex flex-wrap items-center gap-[6px]">
        <Button
          className={CARD_BUTTON_PRIMARY}
          disabled={sending}
          onClick={() => void reply({ kind: 'plan', approve: true })}
        >
          Go ahead
        </Button>
        {changing ? (
          <Button
            variant="outline"
            className={CARD_BUTTON}
            disabled={sending || !feedback.trim()}
            onClick={() => void reply({ kind: 'plan', approve: false, feedback })}
          >
            Send changes
          </Button>
        ) : (
          <Button
            variant="ghost"
            className={CARD_BUTTON}
            disabled={sending}
            onClick={() => setChanging(true)}
          >
            What should be different?
          </Button>
        )}
      </div>
    </>
  )
}
