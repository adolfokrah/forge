// Naming exported files and reading the video tool's render progress.

/** The next free file name for an export: <video>.mp4, then <video>-2.mp4, -3… */
export function exportFileName(videoId: string, existing: Iterable<string>): string {
  const taken = new Set(existing)
  if (!taken.has(`${videoId}.mp4`)) return `${videoId}.mp4`
  for (let n = 2; ; n++) if (!taken.has(`${videoId}-${n}.mp4`)) return `${videoId}-${n}.mp4`
}

/** The percentage in a line of render output ("Capturing frames 42%"), or null. */
export function renderPercent(line: string): number | null {
  const m = line.match(/(\d{1,3}(?:\.\d+)?)\s*%/)
  if (!m) return null
  const n = Math.round(Number(m[1]))
  return n >= 0 && n <= 100 ? n : null
}
