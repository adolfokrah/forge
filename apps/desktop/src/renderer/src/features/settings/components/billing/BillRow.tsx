import { cn } from '@renderer/lib/cn'

/** A line on a bill: what it's for, a note under it, and its amount (underlined when extra). */
export function BillRow({
  label,
  note,
  amount,
  over
}: {
  label: string
  note?: string
  amount: string
  over?: boolean
}): React.JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3 px-[14px] py-[10px] text-[12.5px] leading-[1.6] text-paper [&+&]:border-t [&+&]:border-line">
      <span>
        {label}
        {note && <small className="mt-[2px] block text-[11.5px] text-text-faint">{note}</small>}
      </span>
      <b
        className={cn(
          'font-medium whitespace-nowrap',
          over && 'underline decoration-text-faint underline-offset-[3px]'
        )}
      >
        {amount}
      </b>
    </div>
  )
}
