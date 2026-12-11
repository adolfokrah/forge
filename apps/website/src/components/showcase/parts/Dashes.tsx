import type { CSSProperties } from 'react'

/** Slide progress dashes, in step with the slides. */
export function Dashes({
  n,
  className = ''
}: {
  n: number
  className?: string
}): React.JSX.Element {
  return (
    <div className={`ms-dashes ms-n${n} ${className}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  )
}
