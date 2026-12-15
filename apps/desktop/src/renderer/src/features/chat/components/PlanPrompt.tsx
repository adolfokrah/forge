import type { PromptAnswer } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Markdown } from './Markdown'

/** The AI's plan: build it, or say what should change. */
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
  return (
    <>
      <div className="ask-plan">
        <Markdown text={plan || 'The plan is ready.'} />
      </div>
      {changing && (
        <textarea
          className="input"
          rows={3}
          autoFocus
          placeholder="What should be different?"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />
      )}
      <div className="ask-actions">
        {changing ? (
          <Button
            variant="secondary"
            disabled={sending || !feedback.trim()}
            onClick={() => void reply({ kind: 'plan', approve: false, feedback })}
          >
            Send changes
          </Button>
        ) : (
          <Button variant="secondary" disabled={sending} onClick={() => setChanging(true)}>
            Change something…
          </Button>
        )}
        <Button disabled={sending} onClick={() => void reply({ kind: 'plan', approve: true })}>
          <Icon name="play" size={14} /> Build it
        </Button>
      </div>
    </>
  )
}
