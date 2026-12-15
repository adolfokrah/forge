import { Icon } from '@renderer/components/ui/Icon'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import type { PreviewDevice } from '../types'
import { DEVICES } from '../lib/devices'

/** Phone or Desktop width for the preview (frames: .vtg). */
export function DeviceToggle({
  device,
  onDevice
}: {
  device: PreviewDevice
  onDevice: (device: PreviewDevice) => void
}): React.JSX.Element {
  return (
    <ToggleGroup
      type="single"
      value={device}
      onValueChange={(v) => v && onDevice(v as PreviewDevice)}
      aria-label="Preview width"
      className="gap-[2px] rounded-[7px] border border-line bg-ink p-[2px]"
    >
      {DEVICES.map(([value, icon, label]) => (
        <ToggleGroupItem
          key={value}
          value={value}
          title={label}
          aria-label={label}
          className="h-[22px] w-6 min-w-0 rounded-[5px] px-0 text-text-faint hover:bg-ink-3 hover:text-paper data-[spacing=0]:first:rounded-[5px] data-[spacing=0]:last:rounded-[5px] data-[state=on]:bg-ink-3 data-[state=on]:text-paper [&_svg:not([class*=size-])]:size-[14px]"
        >
          <Icon name={icon} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
