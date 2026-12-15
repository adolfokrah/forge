/** A Settings page's title and the line under it (`.sh`). */
export function PageHeader({
  title,
  children
}: {
  title: string
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <header>
      <h1 className="text-[28px] leading-[1.6] font-normal tracking-[-0.03em] text-paper">
        {title}
      </h1>
      {children && (
        <p className="mt-[6px] mb-[18px] max-w-[62ch] text-[14.5px] leading-[1.6] text-text-muted">
          {children}
        </p>
      )}
    </header>
  )
}
