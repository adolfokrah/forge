import type { Version, VersionFile } from '@shared/models'

/** The picked version while it still exists, else the newest. */
export function selectedVersionHash(
  versions: Version[] | null,
  picked: string | null
): string | null {
  return picked && versions?.some((v) => v.hash === picked) ? picked : (versions?.[0]?.hash ?? null)
}

/** "Added", "Removed" or "Changed", for a file in a version. */
export function fileStatusLabel(status: VersionFile['status']): string {
  return status === 'added' ? 'Added' : status === 'removed' ? 'Removed' : 'Changed'
}

/** When a version was saved, the way the design writes it: "Today, 10:42", "Yesterday, 9:05", "12 Dec, 14:02". */
export function versionDate(iso: string, now: Date = new Date()): string {
  const d = new Date(iso)
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  const days = Math.round(
    (new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000
  )
  if (days === 0) return `Today, ${time}`
  if (days === 1) return `Yesterday, ${time}`
  const day = d.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' })
  })
  return `${day}, ${time}`
}
