import { ItemGroup } from '@renderer/components/ui/item'

/** A titled list on the Setup page ("Build tools", "AI helpers"), with an optional link at the right. */
export function SetupSection({
  title,
  action,
  children
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[12.5px] font-medium tracking-[0.08em] text-text-faint uppercase">
          {title}
        </h2>
        {action}
      </div>
      <ItemGroup className="overflow-hidden rounded-[12px] border border-line bg-ink-2 [&>[data-slot=item]+[data-slot=item]]:border-t-line">
        {children}
      </ItemGroup>
    </section>
  )
}
