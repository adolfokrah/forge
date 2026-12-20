import type { IconName } from '@renderer/lib/icons'
// The project page's pane tabs, and the small decisions about them and their badges.

export type Tab = 'preview' | 'artifacts' | 'motion' | 'code' | 'terminal' | 'history' | 'analytics'

/** The pane's tool tabs: every tab but the site's own (which lives with the browser tabs). */
export type ToolTab = Exclude<Tab, 'preview'>

/** The project's full pages, opened from the sidebar in place of the chat and the pane. */
export type ProjectPage = 'connectors' | 'neon'

/**
 * Every tool tab, in the order they sit in the row. Analytics only exists while the site is
 * live. Terminals aren't here: each is a tab of its own (see useProjectTerminals).
 */
export const TOOL_TABS: { id: ToolTab; icon: IconName; label: string }[] = [
  { id: 'artifacts', icon: 'layout', label: 'Design' },
  { id: 'code', icon: 'code', label: 'Code' },
  { id: 'history', icon: 'clock', label: 'History' },
  { id: 'motion', icon: 'film', label: 'Motion' },
  { id: 'analytics', icon: 'graph', label: 'Analytics' }
]

/**
 * The tool tabs a new project opens with: none. Tabs join the row when the person opens
 * them ("+", the palette, a card in the chat); each project remembers its own.
 */
export const DEFAULT_TOOL_TABS: ToolTab[] = []

/** A project's pane: the tab showing, the tool tabs in the row, and the lazy tabs mounted so far. */
export interface PaneTabs {
  tab: Tab
  openTools: ToolTab[]
  codeOpened: boolean
  artifactsOpened: boolean
  motionOpened: boolean
  /** The site's own tab was closed from the row ("+" brings it back). */
  siteClosed: boolean
}

/**
 * A project's pane before anything was opened: no tabs, not even the site's (showing the
 * pane, a card or the AI opens it).
 */
export const FRESH_PANE: PaneTabs = {
  tab: 'preview',
  openTools: DEFAULT_TOOL_TABS,
  codeOpened: false,
  artifactsOpened: false,
  motionOpened: false,
  siteClosed: true
}

/** The pane after showing a tab: it joins the row and, if lazy, stays mounted from now on. */
export function paneShowing(pane: PaneTabs, t: Tab): PaneTabs {
  return {
    tab: t,
    openTools: t === 'preview' ? pane.openTools : withToolTab(pane.openTools, t),
    codeOpened: pane.codeOpened || t === 'code',
    artifactsOpened: pane.artifactsOpened || t === 'artifacts',
    motionOpened: pane.motionOpened || t === 'motion',
    siteClosed: pane.siteClosed
  }
}

/** Whether the pane has any tab open: a tool tab, or the site's. */
export function hasOpenTabs(pane: PaneTabs): boolean {
  return pane.openTools.length > 0 || !pane.siteClosed
}

/**
 * The pane after closing the site's tab: if it was showing and no other browser tab is
 * there to show instead, the first tool tab shows (or nothing, when none is open).
 */
export function paneClosingSite(pane: PaneTabs, otherBrowserTab: boolean): PaneTabs {
  const leaving = pane.tab === 'preview' && !otherBrowserTab
  // Nothing else open: the pane stays on the (now empty) Preview, which says how to open a tab.
  return {
    ...pane,
    siteClosed: true,
    tab: leaving ? (pane.openTools[0] ?? 'preview') : pane.tab
  }
}

/**
 * Whether the project is (or has become) a website or app: design and video projects aren't,
 * so there's nothing to run, save to GitHub or publish yet.
 */
export function hasAppKind(kind: string | undefined): boolean {
  return kind !== 'design' && kind !== 'motion'
}

/** Whether the project has a website to show: a video or design project only once it runs one. */
export function siteAvailable(kind: string | undefined, previewState: string | undefined): boolean {
  if (kind !== 'motion' && kind !== 'design') return true
  return !!previewState && previewState !== 'stopped'
}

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
