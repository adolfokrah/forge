/** A small heading over a list ("Added to Forge website 3"; frames: .list h6). */
export function SectionLabel({
  title,
  count
}: {
  title: string
  count?: number
}): React.JSX.Element {
  return (
    <h6 className="mt-[6px] mb-2 flex gap-[6px] text-[12.5px] font-medium text-text-faint">
      {title}
      {count !== undefined && <span>{count}</span>}
    </h6>
  )
}
