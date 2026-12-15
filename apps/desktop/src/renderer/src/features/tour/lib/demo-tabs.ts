import {
  Code,
  Globe,
  ClockCounterClockwise as History,
  GridFour as LayoutGrid,
  Plugs as Unplug,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react'

/** A tab in the pretend window's pane. */
export interface DemoTab {
  id: 'preview' | 'artifacts' | 'connectors' | 'code' | 'history'
  label: string
  Glyph: PhosphorIcon
}

const TABS: DemoTab[] = [
  { id: 'preview', label: 'Crumb & Co. · Preview', Glyph: Globe },
  { id: 'artifacts', label: 'Artifacts', Glyph: LayoutGrid },
  { id: 'connectors', label: 'Connectors', Glyph: Unplug },
  { id: 'code', label: 'Code', Glyph: Code },
  { id: 'history', label: 'History', Glyph: History }
]

/** The pane's tabs: the site, Artifacts or Connectors while open, then Code and History. */
export function shownTabs(open: DemoTab['id'], connectorsTab: boolean): DemoTab[] {
  return TABS.filter(
    (t) =>
      (t.id !== 'artifacts' || open === 'artifacts') && (t.id !== 'connectors' || connectorsTab)
  )
}
