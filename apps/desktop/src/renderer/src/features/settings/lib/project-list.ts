/** A path with the home folder written as "~" (macOS, Linux and Windows). */
export function tildePath(path: string): string {
  return path.replace(/^(\/Users\/[^/]+|\/home\/[^/]+|[A-Za-z]:\\Users\\[^\\]+)(?=[/\\]|$)/, '~')
}

/** When a project was last worked on: "Today", "Yesterday", "3d ago", "2w ago", then the date. */
export function lastOpened(iso: string, now = new Date()): string {
  const then = new Date(iso)
  const day = (d: Date): number => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((day(now) - day(then)) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  if (days < 35) return `${Math.floor(days / 7)}w ago`
  return then.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** "1 project", "4 projects". */
export const projectCount = (n: number): string => `${n} project${n === 1 ? '' : 's'}`
