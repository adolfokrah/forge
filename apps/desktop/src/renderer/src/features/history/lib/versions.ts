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
