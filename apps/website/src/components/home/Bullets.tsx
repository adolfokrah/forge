/** A plain list with a small brand-coloured check before each line. */
export function Bullets({ items }: { items: string[] }): React.JSX.Element {
  return (
    <ul className="space-y-3 text-[15px] text-muted">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="mt-[5px] size-3.5 shrink-0 text-brand"
          >
            <path
              d="M3.5 8.5l3 3 6-7"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {it}
        </li>
      ))}
    </ul>
  )
}
