import type { ArtifactFrame, BuildAs } from '@shared/models'

/** The choices in Build this, with their names. */
export const BUILD_AS: { id: BuildAs; label: string }[] = [
  { id: 'site', label: 'Website' },
  { id: 'app', label: 'Mobile app' },
  { id: 'video', label: 'Video' }
]

/** What the project can take: its website (a design project grows one), its mobile app, a video. */
export function buildChoices(
  kind: string | undefined,
  apps: { website: boolean; phone: boolean } | null
): BuildAs[] {
  const website = apps ? apps.website : kind !== 'mobile'
  const phone = apps ? apps.phone : kind === 'mobile'
  return BUILD_AS.map((b) => b.id).filter(
    // A desktop app's screens are web pages in its window: built the way a site's are.
    (id) =>
      id === 'video' || (id === 'site' ? website || kind === 'design' || kind === 'desktop' : phone)
  )
}

/** The choice a project starts on: a video project's videos, a mobile-only project's app, else its site. */
export function defaultBuildAs(kind: string | undefined, choices: BuildAs[]): BuildAs {
  if (kind === 'motion') return 'video'
  return choices[0] ?? 'video'
}

/** The words the box starts with, for what is being built from these frames. */
export function defaultAsk(as: BuildAs, chosen: ArtifactFrame[]): string {
  const first = chosen[0]
  const names = [...chosen]
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((f) => f.name)
    .join(', ')
  if (as === 'video')
    return chosen.length > 1
      ? `Make a short video from these, one scene each, in this order: ${names}.`
      : 'Make a short video from this, with its look brought to life.'
  if (as === 'app')
    return chosen.length > 1
      ? `Build these as screens of the mobile app: ${names}.`
      : 'Build this as a screen of the mobile app.'
  return chosen.length > 1
    ? `Build these as one page, top to bottom in this order: ${names}.`
    : first?.size === 'section'
      ? 'Add this section to the Home page, with our real content.'
      : 'Build this into the site, replacing what it replaces, and use its colors and fonts across the site.'
}
