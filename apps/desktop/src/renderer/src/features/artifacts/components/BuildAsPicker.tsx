import type { BuildAs } from '@shared/models'
import { Label } from '@renderer/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { LABEL } from '@renderer/lib/dialog-classes'
import { BUILD_AS } from '../lib/build-as'

/** Build this: what the frames become, the website, the mobile app or a video. */
export function BuildAsPicker({
  as,
  choices,
  disabled,
  onPick
}: {
  as: BuildAs
  choices: BuildAs[]
  disabled: boolean
  onPick: (as: BuildAs) => void
}): React.JSX.Element {
  return (
    <div>
      <Label className={LABEL}>Build it as</Label>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label="Build it as"
        value={as}
        disabled={disabled}
        onValueChange={(v) => v && onPick(v as BuildAs)}
        className="w-full"
      >
        {BUILD_AS.filter((b) => choices.includes(b.id)).map((b) => (
          <ToggleGroupItem
            key={b.id}
            value={b.id}
            className="h-8 flex-1 text-[13.5px] data-[state=on]:bg-paper data-[state=on]:text-ink"
          >
            {b.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
