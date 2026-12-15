import { Checkbox } from '@renderer/components/ui/checkbox'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@renderer/components/ui/field'
import { useUsageStatsSetting } from '../hooks/useUsageStatsSetting'

/** The anonymous usage stats checkbox, asked during Setup before anything is sent. */
export function UsageStatsField(): React.JSX.Element {
  const { usageStats, setUsageStats } = useUsageStatsSetting()
  return (
    <Field orientation="horizontal" className="items-start gap-2.5">
      <Checkbox
        id="usage-stats"
        checked={usageStats}
        onCheckedChange={(v) => setUsageStats(v === true)}
        className="mt-px border-line data-[state=checked]:border-paper"
      />
      <FieldContent className="gap-0">
        <FieldLabel htmlFor="usage-stats" className="text-[14px] font-medium text-paper">
          Send anonymous usage stats
        </FieldLabel>
        <FieldDescription className="text-[13px] leading-[1.5] text-text-faint">
          Once a day: a random install ID, Forge version, OS and whether an AI is set up. No names,
          projects or code. Change it any time in Settings › Forge › Privacy.
        </FieldDescription>
      </FieldContent>
    </Field>
  )
}
