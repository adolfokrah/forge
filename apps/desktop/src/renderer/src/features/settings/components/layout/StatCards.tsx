import type { LucideIcon } from 'lucide-react'

/** A row of numbers at the top of a page: an icon, a label, the number and a short note. */
export function StatCards({
  stats
}: {
  stats: { icon: LucideIcon; label: string; value: React.ReactNode; note?: string }[]
}): React.JSX.Element {
  return (
    <ul className="mb-[18px] grid grid-cols-4 gap-2">
      {stats.map(({ icon: StatIcon, label, value, note }) => (
        <li
          key={label}
          className="rounded-[12px] border border-line bg-linear-to-b from-ink-2 to-ink p-[14px]"
        >
          <span className="flex items-center gap-[6px] text-[12.5px] text-text-faint">
            <StatIcon className="size-[13px]" strokeWidth={1.8} />
            {label}
          </span>
          <b className="mt-1 block text-[24px] leading-[1.3] font-normal tracking-[-0.02em] text-paper tabular-nums">
            {value}
          </b>
          {note && <span className="block truncate text-[12px] text-text-faint">{note}</span>}
        </li>
      ))}
    </ul>
  )
}
