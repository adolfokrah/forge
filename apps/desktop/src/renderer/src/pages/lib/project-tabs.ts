// The project page's editor tabs, and the small decisions about their badges.

export type Tab = 'preview' | 'artifacts' | 'code' | 'history' | 'neon' | 'analytics' | 'connectors'

/** The tabs every project has, in order. Neon, Analytics and Connectors come and go. */
export const TABS: {
  id: Exclude<Tab, 'connectors' | 'neon' | 'analytics'>
  icon: string
  label: string
}[] = [
  { id: 'preview', icon: 'browser', label: 'Preview' },
  { id: 'artifacts', icon: 'layout', label: 'Artifacts' },
  { id: 'code', icon: 'code', label: 'Code' },
  { id: 'history', icon: 'history', label: 'History' }
]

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
