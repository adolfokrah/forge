import { StateIcon } from '@renderer/features/chat/components/StateIcon'
import { cn } from '@renderer/lib/cn'

const LINES = [
  'Created your project',
  'Getting the building blocks ready',
  'Starting the live preview'
]

/** Forge's first message in a new project: its setup lines, each done at its time. */
export function SetupList({ done, t }: { done: readonly number[]; t: number }): React.JSX.Element {
  return (
    <div className="setup-list">
      {LINES.map((line, i) => {
        const isDone = t >= done[i]
        const running = !isDone && (i === 0 || t >= done[i - 1])
        return (
          <div key={line} className={cn(isDone && 'done')}>
            <StateIcon state={isDone ? 'done' : running ? 'running' : 'pending'} />
            {line}
          </div>
        )
      })}
    </div>
  )
}
