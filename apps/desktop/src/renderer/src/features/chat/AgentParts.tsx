import { useState } from 'react'
import type { AgentPrompt, AgentQuestion, PromptAnswer, TodoItem } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { Markdown } from './Markdown'

/** What the AI is thinking, folded away unless opened. */
export function ThinkingView({ text, live }: { text: string; live: boolean }): React.JSX.Element {
  return (
    <details className="thinking-block">
      <summary>
        <Icon name="chevron-right" size={12} />
        <span className={cn(live && 'shimmer')}>{live ? 'Thinking…' : 'Thought it through'}</span>
      </summary>
      <div className="thinking-text">{text.trim()}</div>
    </details>
  )
}

/** The AI's own to-do list, updated live. */
export function TodoList({ items }: { items: TodoItem[] }): React.JSX.Element {
  const doneCount = items.filter((t) => t.status === 'completed').length
  return (
    <div className="todo-list">
      <div className="todo-head">
        <Icon name="checklist" size={14} />
        Plan · {doneCount} of {items.length} done
      </div>
      {items.map((t, i) => (
        <div key={i} className={cn('todo', t.status)}>
          <Icon
            name={
              t.status === 'completed'
                ? 'pass-filled'
                : t.status === 'in_progress'
                  ? 'loading'
                  : 'circle-large-outline'
            }
            spin={t.status === 'in_progress'}
            size={14}
            className={t.status === 'completed' ? 'ok' : 'muted'}
          />
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  )
}

function answeredText(prompt: AgentPrompt, answer: PromptAnswer | null): string {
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

function QuestionBlock({
  q,
  value,
  onChange
}: {
  q: AgentQuestion
  value: string[]
  onChange: (v: string[]) => void
}): React.JSX.Element {
  const [other, setOther] = useState('')
  const toggle = (label: string): void =>
    onChange(
      q.multi
        ? value.includes(label)
          ? value.filter((v) => v !== label)
          : [...value, label]
        : [label]
    )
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
          onChange={(e) => {
            setOther(e.target.value)
            const kept = q.multi ? value.filter((v) => q.options.some((o) => o.label === v)) : []
            onChange(e.target.value.trim() ? [...kept, e.target.value.trim()] : kept)
          }}
        />
      </div>
    </div>
  )
}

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
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [picks, setPicks] = useState<Record<string, string[]>>({})
  const [changing, setChanging] = useState(false)
  const [feedback, setFeedback] = useState('')

  const reply = async (a: PromptAnswer): Promise<void> => {
    setSending(true)
    setError(null)
    const res = await window.forge.agents.respond(projectId, prompt.id, a)
    if (!res.success) {
      setSending(false)
      setError(res.error.message)
    }
  }

  const icon =
    prompt.kind === 'question' ? 'question' : prompt.kind === 'plan' ? 'checklist' : 'shield'
  const title =
    prompt.kind === 'question'
      ? 'Forge has a question'
      : prompt.kind === 'plan'
        ? 'Here’s the plan'
        : 'Forge needs your OK'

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
        <>
          {prompt.questions.map((q) => (
            <QuestionBlock
              key={q.id}
              q={q}
              value={picks[q.id] ?? []}
              onChange={(v) => setPicks((p) => ({ ...p, [q.id]: v }))}
            />
          ))}
          <div className="ask-actions">
            <Button
              disabled={sending || prompt.questions.some((q) => !(picks[q.id] ?? []).length)}
              onClick={() => void reply({ kind: 'question', answers: picks })}
            >
              Answer
            </Button>
          </div>
        </>
      )}

      {prompt.kind === 'permission' && (
        <>
          <div className="ask-text">{prompt.title}</div>
          {prompt.detail && <pre className="code-peek ask-detail">{prompt.detail}</pre>}
          <div className="ask-actions">
            <Button
              variant="secondary"
              disabled={sending}
              onClick={() => void reply({ kind: 'permission', decision: 'deny' })}
            >
              Don’t allow
            </Button>
            <Button
              variant="secondary"
              disabled={sending}
              title="Don't ask again for this in this project"
              onClick={() => void reply({ kind: 'permission', decision: 'always' })}
            >
              Always allow
            </Button>
            <Button
              disabled={sending}
              onClick={() => void reply({ kind: 'permission', decision: 'allow' })}
            >
              Allow
            </Button>
          </div>
        </>
      )}

      {prompt.kind === 'plan' && (
        <>
          <div className="ask-plan">
            <Markdown text={prompt.plan || 'The plan is ready.'} />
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
      )}
      {error && <div className="msg-error">{error}</div>}
    </div>
  )
}
