import { ArrowRight, ChatTeardrop as MessageSquare } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'
import { IDEAS } from '../lib/constants'

/** No videos yet: requests to start from (they go in the chat box), or an empty video. */
export function MotionEmpty({
  onIdea,
  onNewVideo
}: {
  onIdea: (text: string) => void
  onNewVideo: () => void
}): React.JSX.Element {
  return (
    <Empty className="flex-1 p-6">
      <div className="flex w-[min(460px,100%)] flex-col items-center gap-5 rounded-[16px] border border-line bg-ink-2 p-7">
        <EmptyHeader>
          <EmptyMedia className="size-10 rounded-[10px] border border-line bg-ink-3 text-paper [&_svg]:size-5">
            <Icon name="film" />
          </EmptyMedia>
          <EmptyTitle className="text-[16px] font-medium text-paper">No videos yet</EmptyTitle>
          <EmptyDescription className="text-[14px] text-text-muted">
            Say what you want in the chat. The AI uses your project’s look, logo and real screens.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="max-w-none gap-1.5">
          {IDEAS.map((t) => (
            <Button
              key={t}
              variant="outline"
              className="h-auto w-full justify-start gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-[13.5px] font-normal whitespace-normal text-text-muted hover:text-paper"
              onClick={() => onIdea(t)}
            >
              <MessageSquare className="size-3.5 text-text-faint" />
              <span className="flex-1">{t}</span>
              <ArrowRight className="size-3.5 text-text-faint" />
            </Button>
          ))}
          <Button variant="ghost" size="sm" className="mt-1 text-text-muted" onClick={onNewVideo}>
            <Icon name="add" /> Start an empty video
          </Button>
        </EmptyContent>
      </div>
    </Empty>
  )
}
