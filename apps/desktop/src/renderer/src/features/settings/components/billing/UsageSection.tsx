/** A titled part of the Usage page (`section` + `.uh`). */
export function UsageSection({
  title,
  children
}: {
  title: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <section className="mt-[22px]">
      <h3 className="mb-2 text-[13.5px] leading-normal font-medium text-paper">{title}</h3>
      {children}
    </section>
  )
}
