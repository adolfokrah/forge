import { TodoRow } from '@renderer/features/chat/components/TodoRow'

const LINES = [
  'Created your project',
  'Getting the building blocks ready',
  'Starting the live preview'
]

/** A new project's setup card, as the chat shows it: each line done at its time. */
export function SetupList({ done, t }: { done: readonly number[]; t: number }): React.JSX.Element {
  const finished = done.filter((at) => t >= at).length
  return (
    <div className="rounded-[10px] border border-line bg-ink-2 px-[10px] py-[8px] text-[13px]">
      <div className="mb-[4px] flex justify-between text-[12px] text-text-faint">
        <span>Setting up</span>
        <span>
          {finished} of {LINES.length}
        </span>
      </div>
      {LINES.map((line, i) => {
        const isDone = t >= done[i]
        const running = !isDone && (i === 0 || t >= done[i - 1])
        return (
          <TodoRow key={line} text={line} state={isDone ? 'done' : running ? 'now' : 'pending'} />
        )
      })}
    </div>
  )
}
