import type { BarRow } from '../lib/analytics-lists'

/** A top list (frames: .tl): label and number per row, a soft bar behind for its size. */
export function BarList({ rows, empty }: { rows: BarRow[]; empty: string }): React.JSX.Element {
  if (!rows.length) return <p className="px-2 py-[5px] text-[13px] text-text-faint">{empty}</p>
  return (
    <ol>
      {rows.map((r) => (
        <li
          key={r.key}
          title={r.title}
          className="relative z-0 flex justify-between gap-2 px-2 py-[5px] text-[13px]"
        >
          <span
            aria-hidden
            className="absolute top-[2px] bottom-[2px] left-0 -z-10 rounded-[5px] bg-ink-3"
            style={{ width: `${r.width}%` }}
          />
          <span className="min-w-0 truncate">{r.label}</span>
          <b className="font-medium tabular-nums">{r.value}</b>
        </li>
      ))}
    </ol>
  )
}
