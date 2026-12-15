import { Composer } from './Composer'
import { SetupCard } from './SetupCard'

/** A chat with nothing in it yet: the chat box in the middle of the column (with any project setup above it). */
export function EmptyChat({ projectId }: { projectId: string }): React.JSX.Element {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-[14px] overflow-y-auto py-6">
      <div className="px-[22px] empty:hidden">
        <SetupCard projectId={projectId} />
      </div>
      <Composer projectId={projectId} />
    </div>
  )
}
