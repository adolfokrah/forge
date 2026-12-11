import type { AgentPrompt, PromptAnswer } from '@shared/models'

/** What the person said to a card, shown once it's answered. */
export function answeredText(prompt: AgentPrompt, answer: PromptAnswer | null): string {
  if (!answer) return 'Not answered (the reply stopped).'
  if (answer.kind === 'permission')
    return answer.decision === 'deny'
      ? 'You said no.'
      : answer.decision === 'always'
        ? 'You allowed it from now on.'
        : 'You allowed it.'
  if (answer.kind === 'plan')
    return answer.approve
      ? 'You approved the plan.'
      : answer.feedback
        ? `You asked for changes: ${answer.feedback}`
        : 'You did not approve the plan.'
  if (prompt.kind !== 'question') return ''
  return prompt.questions
    .map(
      (q) => `${q.header || q.question}: ${(answer.answers[q.id] ?? []).join(', ') || 'no answer'}`
    )
    .join(' · ')
}
