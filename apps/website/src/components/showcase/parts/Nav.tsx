import type { ReactNode } from 'react'

/** An example site's top bar: brand, links and an optional button. */
export function Nav({
  brand,
  links,
  right,
  className = ''
}: {
  brand: ReactNode
  links: string[]
  right?: ReactNode
  className?: string
}): React.JSX.Element {
  return (
    <div className={`ms-nav ${className}`}>
      <span className="ms-brand">{brand}</span>
      <span className="ms-links">
        {links.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </span>
      {right}
    </div>
  )
}
