import { LOG_LINE } from '@renderer/features/chat/lib/classes'
import { workingText } from '@renderer/features/chat/lib/reply'

/** "Working · 6s" with its ring, as the chat shows it, counted from the clip's time. */
export function DemoWorking({ seconds }: { seconds: number }): React.JSX.Element {
  return (
    <div className={LOG_LINE}>
      <i className="size-[12px] flex-none animate-spin rounded-full border-[1.5px] border-line border-t-paper motion-reduce:animate-none" />
      {workingText({ quiet: false, started: true, seconds: Math.floor(seconds) })}
    </div>
  )
}
