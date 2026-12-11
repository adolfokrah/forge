import type { CSSProperties, ReactNode } from 'react'

/** Text that changes in step with the slides above. */
export function Swap({
  items,
  n,
  className = ''
}: {
  items: ReactNode[]
  n: number
  className?: string
}): React.JSX.Element {
  return (
    <div className={`ms-swap ms-n${n} ${className}`}>
      {items.map((t, i) => (
        <div key={i} className="ms-swap__item" style={{ '--i': i } as CSSProperties}>
          {t}
        </div>
      ))}
    </div>
  )
}
