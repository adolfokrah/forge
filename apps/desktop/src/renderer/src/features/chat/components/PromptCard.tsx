import type { AgentPrompt, PromptAnswer } from '@shared/models'
import { Card } from '@renderer/components/ui/card'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { answeredText } from '../lib/answered-text'
import { CARD, CARD_HOT, CARD_TITLE, LOG_LINE } from '../lib/classes'
import { stepIcon } from '../lib/steps'
import { usePromptCard } from '../hooks/usePromptCard'
import { PermissionPrompt } from './PermissionPrompt'
import { PlanPrompt } from './PlanPrompt'
import { QuestionPrompt } from './QuestionPrompt'

/** A question, permission request or plan the AI is waiting on (.cc2.hot); one faint line once answered. */
export function PromptCard({
  projectId,
  prompt,
  answer
}: {
  projectId: string
  prompt: AgentPrompt
  answer: PromptAnswer | null | undefined
}): React.JSX.Element {
  const {
    sending,
    error,
    picks,
    setPicks,
    changing,
    setChanging,
    feedback,
    setFeedback,
    reply,
    title,
    note
  } = usePromptCard(projectId, prompt)

  if (answer !== undefined)
    return (
      <div className={LOG_LINE} data-testid="ask-card" data-answered="">
        <Icon
          name={
            prompt.kind === 'question' ? 'comment' : prompt.kind === 'plan' ? 'checklist' : 'shield'
          }
          size={15}
          className="flex-none"
        />
        <span className="min-w-0">{answeredText(prompt, answer)}</span>
      </div>
    )

  return (
    <Card role="group" aria-label={title} data-testid="ask-card" className={cn(CARD, CARD_HOT)}>
      <div className={CARD_TITLE}>
        {prompt.kind === 'permission' && <Icon name={stepIcon(prompt.title)} />}
        {title}
      </div>

      {prompt.kind === 'question' && (
        <QuestionPrompt
          questions={prompt.questions}
          picks={picks}
          setPicks={setPicks}
          sending={sending}
          reply={reply}
        />
      )}

      {prompt.kind === 'permission' && (
        <PermissionPrompt note={note} detail={prompt.detail} sending={sending} reply={reply} />
      )}

      {prompt.kind === 'plan' && (
        <PlanPrompt
          plan={prompt.plan}
          changing={changing}
          setChanging={setChanging}
          feedback={feedback}
          setFeedback={setFeedback}
          sending={sending}
          reply={reply}
        />
      )}
      {error && <div className="mt-[8px] text-destructive">{error}</div>}
    </Card>
  )
}
