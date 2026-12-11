import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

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
