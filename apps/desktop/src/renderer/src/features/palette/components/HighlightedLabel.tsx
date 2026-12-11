import type { Highlight } from '../types'

/** A command's label with the letters that matched the query marked. */
export function HighlightedLabel({
  label,
  highlight: h
}: {
  label: string
  highlight: Highlight
}): React.JSX.Element {
  if (h.kind === 'plain') return <>{label}</>
  if (h.kind === 'run')
    return (
      <>
        {label.slice(0, h.at)}
        <span className="hl">{label.slice(h.at, h.at + h.length)}</span>
        {label.slice(h.at + h.length)}
      </>
    )
  const marked = new Set(h.indices)
  return (
    <>
      {label.split('').map((ch, j) =>
        marked.has(j) ? (
          <span key={j} className="hl">
            {ch}
          </span>
        ) : (
          ch
        )
      )}
    </>
  )
}
