/** A plain list with a short dash before each line. */
export function Bullets({ items }: { items: string[] }): React.JSX.Element {
  return (
    <ul className="space-y-3 text-[15px] text-muted">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-faint" />
          {it}
        </li>
      ))}
    </ul>
  )
}
