/** When a version was saved, the way the Versions list says it: "Today 12:58", "Yesterday 09:10", "12 Dec 12:58". */
export function versionTime(at: number, now: number = Date.now()): string {
  const d = new Date(at)
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const day = (t: number): number => {
    const x = new Date(t)
    return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  }
  const days = Math.round((day(now) - day(at)) / 86_400_000)
  if (days === 0) return `Today ${time}`
  if (days === 1) return `Yesterday ${time}`
  const date = d.toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    ...(d.getFullYear() !== new Date(now).getFullYear() ? { year: 'numeric' } : {})
  })
  return `${date} ${time}`
}
