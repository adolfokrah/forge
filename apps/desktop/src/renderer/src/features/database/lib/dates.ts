/** Same calendar day. */
const sameDay = (a: Date, b: Date): boolean => a.toDateString() === b.toDateString()

/**
 * A date as people say it: "Today, 10:12", "Yesterday, 18:03", "14 Dec, 16:48" (in the
 * person's own format), without the time when `time` is false. Empty when it isn't a date.
 */
export function friendlyDate(iso: string, time = true, now = new Date()): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const day = sameDay(d, now)
    ? 'Today'
    : sameDay(d, yesterday)
      ? 'Yesterday'
      : d.toLocaleDateString(undefined, {
          day: 'numeric',
          month: 'short',
          ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' })
        })
  if (!time) return day
  return `${day}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`
}
