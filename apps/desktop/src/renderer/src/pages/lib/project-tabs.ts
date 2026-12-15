import type { IconName } from '@renderer/lib/icons'
// The project page's pane tabs, and the small decisions about them and their badges.

export type Tab = 'preview' | 'artifacts' | 'code' | 'history' | 'analytics'

/** The pane's tool tabs: every tab but the site's own (which lives with the browser tabs). */
export type ToolTab = Exclude<Tab, 'preview'>

/** The project's full pages, opened from the sidebar in place of the chat and the pane. */
export type ProjectPage = 'connectors' | 'neon'

/** Every tool tab, in the order they sit in the row. Analytics only exists while the site is live. */
export const TOOL_TABS: { id: ToolTab; icon: IconName; label: string }[] = [
  { id: 'code', icon: 'code', label: 'Code' },
  { id: 'history', icon: 'clock', label: 'History' },
  { id: 'artifacts', icon: 'layout', label: 'Artifacts' },
  { id: 'analytics', icon: 'graph', label: 'Analytics' }
]

/** The tool tabs a project opens with; the rest join the row when opened. */
export const DEFAULT_TOOL_TABS: ToolTab[] = ['code', 'history']

/** The open tool tabs with one more, in the row's order. */
export function withToolTab(open: ToolTab[], tab: ToolTab): ToolTab[] {
  if (open.includes(tab)) return open
  return TOOL_TABS.map((t) => t.id).filter((id) => id === tab || open.includes(id))
}

/** The open tool tabs with one closed. */
export function withoutToolTab(open: ToolTab[], tab: ToolTab): ToolTab[] {
  return open.filter((t) => t !== tab)
}

/** The tool tabs that can be opened from "+": closed ones, and Analytics only while live. */
export function closedToolTabs(open: ToolTab[], isLive: boolean): ToolTab[] {
  return TOOL_TABS.map((t) => t.id).filter(
    (id) => !open.includes(id) && (id !== 'analytics' || isLive)
  )
}

/** The tool tabs the row shows: the open ones, less Analytics once the site is offline. */
export function shownToolTabs(open: ToolTab[], isLive: boolean): ToolTab[] {
  return open.filter((id) => id !== 'analytics' || isLive)
}

/** The site's own tab: the project's name, then Preview ("Forge · Preview"). */
export function siteTabLabel(projectName: string | undefined): string {
  return projectName ? `${projectName} · Preview` : 'Preview'
}

/** Frames the AI sketched since the person last looked at the board. */
export function newFrameCount(frameCount: number | undefined, framesSeen: number | null): number {
  return framesSeen === null || frameCount === undefined ? 0 : frameCount - framesSeen
}

/** Whether the board's frames now count as seen: first load, the board is open, or frames went away. */
export function shouldMarkFramesSeen(
  frameCount: number,
  framesSeen: number | null,
  tab: Tab
): boolean {
  return framesSeen === null || tab === 'artifacts' || frameCount < framesSeen
}

/** Whether a reply just sketched new frames while the board isn't showing. */
export function shouldOpenBoard({
  replying,
  before,
  frameCount,
  tab
}: {
  replying: boolean
  before: number | undefined
  frameCount: number | undefined
  tab: Tab
}): boolean {
  return (
    replying &&
    before !== undefined &&
    frameCount !== undefined &&
    frameCount > before &&
    tab !== 'artifacts'
  )
}
