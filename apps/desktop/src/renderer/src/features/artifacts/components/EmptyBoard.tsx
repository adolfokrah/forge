import {
  ArrowRight,
  SquaresFour as LayoutDashboard,
  ChatTeardrop as MessageSquare,
  ArrowsClockwise as RefreshCw
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'
import { EXAMPLES } from '../lib/constants'

/** An empty page: what the board is for, with requests to start from (or, on Components, Rebuild). */
export function EmptyBoard({
  hasFrames,
  pageName,
  onComponentsPage,
  onRebuild,
  onExample
}: {
  /** The board has frames on other pages. */
  hasFrames: boolean
  pageName: string | undefined
  onComponentsPage: boolean
  onRebuild: () => void
  onExample: (text: string) => void
}): React.JSX.Element {
  return (
    <Empty
      className="pointer-events-none absolute inset-0 z-[3] p-6 md:p-6"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="pointer-events-auto flex w-[min(440px,100%)] flex-col items-center gap-5 rounded-[16px] border border-line bg-ink-2 p-7 shadow-[0_24px_60px_-16px_var(--shade)]">
        <EmptyHeader>
          <EmptyMedia className="size-10 rounded-[10px] border border-line bg-ink-3 text-paper [&_svg]:size-5">
            <LayoutDashboard />
          </EmptyMedia>
          <EmptyTitle className="text-[16px] font-medium text-paper">
            {hasFrames
              ? `“${pageName ?? 'This page'}” is empty`
              : 'Try ideas here before you build them'}
          </EmptyTitle>
          <EmptyDescription className="text-[14px] text-text-muted">
            {onComponentsPage
              ? 'Components are your site’s buttons, inputs, cards and bigger pieces, built on your site style. Each gets a sheet here with all its variants.'
              : 'Ask in the chat and the AI sketches frames here. Your site doesn’t change until you build one.'}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="max-w-none gap-1.5">
          {onComponentsPage ? (
            <Button size="sm" onClick={onRebuild}>
              <RefreshCw className="size-3.5" /> Rebuild from my site
            </Button>
          ) : (
            EXAMPLES.map((t) => (
              <Button
                key={t}
                variant="outline"
                className="h-auto w-full justify-start gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-[13.5px] font-normal whitespace-normal text-text-muted hover:text-paper"
                onClick={() => onExample(t)}
              >
                <MessageSquare className="size-3.5 text-text-faint" />
                <span className="flex-1">{t}</span>
                <ArrowRight className="size-3.5 text-text-faint" />
              </Button>
            ))
          )}
        </EmptyContent>
      </div>
    </Empty>
  )
}
