/** A plain list of log lines, oldest first, or a note when there are none yet. */
export function PlainLog({
  lines,
  empty
}: {
  lines: string[]
  empty: string
}): React.JSX.Element | React.JSX.Element[] {
  if (!lines.length) return <div className="text-text-faint">{empty}</div>
  return lines.map((l, i) => (
    <div key={i} className="break-words whitespace-pre-wrap">
      {l || ' '}
    </div>
  ))
}
