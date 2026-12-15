/** How long ago, as short as the sidebar's times: "now", "5m", "2h", "3d", "1w", then "Mar 4". */
export function shortAgo(iso: string, now = Date.now()): string {
  const s = (now - new Date(iso).getTime()) / 1000
  if (s < 60) return 'now'
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`
  if (s < 5 * 7 * 86400) return `${Math.floor(s / (7 * 86400))}w`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
