import type { AgentPrompt, PromptAnswer } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { answeredText } from '../lib/answered-text'
import { usePromptCard } from '../hooks/usePromptCard'
import { PermissionPrompt } from './PermissionPrompt'
import { PlanPrompt } from './PlanPrompt'
import { QuestionPrompt } from './QuestionPrompt'

/** A question, permission request or plan the AI is waiting on. */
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
    icon,
    title
  } = usePromptCard(projectId, prompt)

  if (answer !== undefined)
    return (
      <div className="ask-card done">
        <Icon name={icon} size={14} className="muted" />
        <span className="muted">{answeredText(prompt, answer)}</span>
      </div>
    )

  return (
    <div className="ask-card" role="group" aria-label={title}>
      <div className="ask-title">
        <Icon name={icon} size={16} />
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
        <PermissionPrompt
          title={prompt.title}
          detail={prompt.detail}
          sending={sending}
          reply={reply}
        />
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
      {error && <div className="msg-error">{error}</div>}
    </div>
  )
}
