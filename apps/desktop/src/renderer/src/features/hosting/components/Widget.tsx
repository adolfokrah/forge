import { cn } from '@renderer/lib/cn'

/** A dashboard widget: title, optional subtitle and actions, content. */
export function Widget({
  title,
  sub,
  actions,
  className,
  children
}: {
  title: string
  sub?: string
  /** Controls at the right of the header (e.g. a toggle). */
  actions?: React.ReactNode
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <section className={cn('dd-widget', className)}>
      <header>
        <h3>{title}</h3>
        {sub && <span className="dd-sub">{sub}</span>}
        {actions && <div className="dd-actions">{actions}</div>}
      </header>
      <div className="dd-body">{children}</div>
    </section>
  )
}
