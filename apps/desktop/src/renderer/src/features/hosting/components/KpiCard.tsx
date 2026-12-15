import { Card } from '@renderer/components/ui/card'
import { cn } from '@renderer/lib/cn'
import { PANEL } from '../lib/analytics-classes'

/** One headline number on the Analytics tab (frames: .kp3 > div): label, number, a line under. */
export function KpiCard({
  label,
  value,
  note,
  live = false,
  bad = false,
  title
}: {
  label: string
  value: string
  note: string
  /** The "Right now" card: a live dot before the number. */
  live?: boolean
  /** Something's wrong (errors): the number turns red. */
  bad?: boolean
  title?: string
}): React.JSX.Element {
  return (
    <Card className={PANEL} title={title ?? note}>
      <small className="block text-[12px] text-text-faint">{label}</small>
      <b
        className={cn(
          'my-[2px] flex items-center gap-[6px] text-[22px] font-normal tabular-nums',
          bad && 'text-destructive'
        )}
      >
        {live && (
          <i
            className={cn(
              'size-2 rounded-full bg-text-faint',
              value !== '0' &&
                'bg-brand shadow-[0_0_0_4px_color-mix(in_srgb,var(--brand)_25%,transparent)]'
            )}
          />
        )}
        {value}
      </b>
      <em className="block truncate text-[12px] text-text-muted not-italic">{note}</em>
    </Card>
  )
}
