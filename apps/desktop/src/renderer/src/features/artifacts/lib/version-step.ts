// The version stepper under the selected frame: "V4/5" and the versions either side.

/** Where the frame is among its versions, and the ones the arrows go to (null: none). */
export interface VersionStep {
  /** 1 is the oldest. */
  n: number
  total: number
  older: number | null
  newer: number | null
}

/**
 * The stepper for a frame's versions (newest first) when it shows `current`. Null when there's
 * nothing to step through. A frame showing none of them counts as the newest.
 */
export function versionStep(
  versions: { at: number }[],
  current: number | null
): VersionStep | null {
  if (versions.length < 2) return null
  const found = versions.findIndex((v) => v.at === current)
  const i = found < 0 ? 0 : found
  return {
    n: versions.length - i,
    total: versions.length,
    older: versions[i + 1]?.at ?? null,
    newer: i > 0 ? versions[i - 1].at : null
  }
}
