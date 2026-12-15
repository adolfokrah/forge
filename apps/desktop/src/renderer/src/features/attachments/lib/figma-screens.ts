import type { FigmaScreen } from '@shared/models'
import { MAX_ATTACHMENTS } from '@shared/constants'

type Kind = FigmaScreen['kind']

/** The picker's tabs, in the order they're shown. */
export const KINDS: { id: Kind; label: string }[] = [
  { id: 'website', label: 'Website pages' },
  { id: 'phone', label: 'Phone screens' },
  { id: 'other', label: 'Other designs' },
  { id: 'component', label: 'Components' }
]

/** How many screens of each kind the file has. */
export function countKinds(screens: FigmaScreen[]): Record<Kind, number> {
  const c: Record<FigmaScreen['kind'], number> = { website: 0, phone: 0, other: 0, component: 0 }
  for (const s of screens) c[s.kind]++
  return c
}

/** The tab to open on when none was picked. */
export function defaultKind(counts: Record<Kind, number>): Kind {
  return KINDS.find((k) => counts[k.id] > 0)?.id ?? 'website'
}

/** The screens to show for the search or the open tab. */
export function filterScreens(screens: FigmaScreen[], query: string, tab: Kind): FigmaScreen[] {
  return screens.filter(
    (s) =>
      // A search looks through every kind; otherwise show the open tab.
      (query ? true : s.kind === tab) &&
      `${s.page} ${s.name} ${s.hint ?? ''}`.toLowerCase().includes(query.toLowerCase())
  )
}

/** Picks or unpicks a screen, up to the attachment limit. */
export function togglePick(p: string[], id: string): string[] {
  return p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_ATTACHMENTS ? [...p, id] : p
}

/** The Figma draft for the picked screens; the first one's picture is its preview. */
export function figmaDraft(
  file: { name: string; screens: FigmaScreen[] },
  path: string,
  picked: string[],
  thumbs: Record<string, string | null>
): { path: string; name: string; screens: { id: string; name: string }[]; preview: string | null } {
  const screens = file.screens.filter((s) => picked.includes(s.id))
  return {
    path,
    name: file.name,
    screens: screens.map((s) => ({ id: s.id, name: s.name })),
    preview: thumbs[screens[0]?.id] ?? null
  }
}

/** The line under a screen's name: "Desktop · 1440 wide", "Phone · 390 wide", or its size. */
export function screenSize(s: Pick<FigmaScreen, 'kind' | 'width' | 'height'>): string {
  const w = Math.round(s.width)
  if (s.kind !== 'website' && s.kind !== 'phone') return `${w}×${Math.round(s.height)}`
  const device = w >= 1024 ? 'Desktop' : w >= 600 ? 'Tablet' : 'Phone'
  return `${device} · ${w} wide`
}
