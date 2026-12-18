import { CARD, WELL } from '@renderer/pages/lib/pane-classes'
import { cn } from '@renderer/lib/cn'
import { rowTabs, type DemoTabId } from '../../lib/demo-tabs'
import { DemoTabBar } from './DemoTabBar'

/**
 * A project, laid out like the app: the chat, and (once something is opened) the pane beside
 * it with its tab row and the open tab: a browser tab's own toolbar and page, or a tool in
 * the pane's well.
 */
export function ProjectLayout({
  chat,
  paneOpen,
  tab,
  tabs,
  siteTitle,
  children
}: {
  /** The site tab's name (its page title). */
  siteTitle?: string
  chat: React.ReactNode
  /** The pane shows; closed, the chat has the whole width. */
  paneOpen: boolean
  tab: DemoTabId
  /** The tabs opened so far in this story, in order (a new project opens with none). */
  tabs: DemoTabId[]
  children?: React.ReactNode
}): React.JSX.Element {
  const browser = rowTabs(tabs).find((t) => t.id === tab)?.browser ?? false
  return (
    <div className="flex min-w-0 flex-1 gap-2 bg-ink p-2">
      <div className={cn(CARD, 'flex', paneOpen ? 'w-[424px] shrink-0' : 'min-w-0 flex-1')}>
        {chat}
      </div>
      {paneOpen && (
        <main className={cn(CARD, 'tour-in on flex min-h-0 min-w-0 flex-1 flex-col')}>
          <DemoTabBar tab={tab} tabs={tabs} siteTitle={siteTitle} />
          {browser ? children : <div className={WELL}>{children}</div>}
        </main>
      )}
    </div>
  )
}
