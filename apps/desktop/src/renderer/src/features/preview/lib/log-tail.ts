/** The last few non-empty lines of the preview's output, for the failed state's box. */
export function logTail(lines: string[], count = 4): string[] {
  return lines.filter((l) => l.trim()).slice(-count)
}
