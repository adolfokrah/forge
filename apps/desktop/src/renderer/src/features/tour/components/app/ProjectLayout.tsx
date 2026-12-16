import { WELL } from '@renderer/pages/lib/pane-classes'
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
    <div className="flex min-w-0 flex-1">
      <div className={paneOpen ? 'flex w-[424px] shrink-0' : 'flex min-w-0 flex-1'}>{chat}</div>
      {paneOpen && (
        <main className="tour-in on flex h-full min-h-0 min-w-0 flex-1 flex-col border-l border-line bg-ink-2">
          <DemoTabBar tab={tab} tabs={tabs} siteTitle={siteTitle} />
          {browser ? children : <div className={WELL}>{children}</div>}
        </main>
      )}
    </div>
  )
}
