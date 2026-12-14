import { Icon } from '@renderer/components/ui/Icon'
import { whenText } from '@renderer/lib/format'
import type { ModelOption } from '@shared/models'
import { usePlanLimit } from './hooks/usePlanLimit'
import { NAME } from './lib/constants'

/**
 * Tells people before they hit a wall: a warning near the plan limit, and a clear
 * notice when it is used up, so an empty reply never looks like a broken app.
 */
export function LimitNotice({ model }: { model: ModelOption | null }): React.JSX.Element | null {
  const { u, w } = usePlanLimit(model)

  if (!model) return null
  const name = NAME[model.agent]
  const other = model.agent === 'claude' ? 'a GPT, DeepSeek or Gemini model' : 'another model'

  if (u?.blocked) {
    return (
      <div className="limit-notice blocked" role="alert">
        <Icon name="error" size={14} />
        <span>
          You&apos;ve used up your {name} plan for now. It resets{' '}
          {u.blockedUntil ? `at ${whenText(u.blockedUntil)}` : 'soon'}. Pick {other} below to keep
          going.
        </span>
      </div>
    )
  }
  if (w && w.usedPercent >= 80) {
    return (
      <div className="limit-notice" role="status">
        <Icon name="warning" size={14} />
        <span>
          {w.usedPercent}% of your {name} {w.label.toLowerCase()} is used
          {w.resetsAt ? `, resets ${whenText(w.resetsAt)}` : ''}.
        </span>
      </div>
    )
  }
  return null
}
