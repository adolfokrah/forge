import type { ReactNode } from 'react'

/** The scaled-down browser frame every example site sits in. */
export function Frame({
  children,
  className = '',
  label
}: {
  children: ReactNode
  className?: string
  label: string
}): React.JSX.Element {
  return (
    <div role="img" aria-label={`Example site: ${label}`} className="ms-card">
      <div className={`ms-frame ${className}`}>{children}</div>
    </div>
  )
}
