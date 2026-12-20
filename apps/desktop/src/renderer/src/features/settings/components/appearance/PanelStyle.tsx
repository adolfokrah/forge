import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'

/** Rounded cards a gap apart, or flat columns split by a line (like Graphite). */
export function PanelStyle({
  panels,
  onChange
}: {
  panels: 'rounded' | 'flat'
  onChange: (panels: 'rounded' | 'flat') => void
}): React.JSX.Element {
  return (
    <ToggleGroup
      type="single"
      value={panels}
      onValueChange={(v) => v && onChange(v as 'rounded' | 'flat')}
      aria-label="Panel style"
      className="gap-0.5 rounded-[9px] border border-line bg-strip p-[2px]"
    >
      {(['rounded', 'flat'] as const).map((id) => (
        <ToggleGroupItem
          key={id}
          value={id}
          className="h-7 rounded-[7px]! px-3 text-[13px] font-normal text-text-faint capitalize data-[state=on]:bg-strip-on data-[state=on]:text-paper"
        >
          {id}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
