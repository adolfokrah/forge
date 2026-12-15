/** A small heading over a list on a Settings page ("Sites", "Preview"), with an optional count. */
export function SubHeading({
  children,
  count
}: {
  children: React.ReactNode
  count?: string
}): React.JSX.Element {
  return (
    <h2 className="mt-[22px] mb-2 text-[12px] leading-normal font-medium text-text-muted">
      {children}
      {count && <em className="ml-[6px] font-normal text-text-faint not-italic">{count}</em>}
    </h2>
  )
}
