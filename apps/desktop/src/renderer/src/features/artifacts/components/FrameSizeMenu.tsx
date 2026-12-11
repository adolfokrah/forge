import type { ArtifactSize } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

/** The frame tool's sizes: which one a new frame is. */
export function FrameSizeMenu({
  frameSize,
  onPick
}: {
  frameSize: ArtifactSize
  onPick: (s: ArtifactSize) => void
}): React.JSX.Element {
  return (
    <div className="art-menu">
      {(
        [
          ['desktop', 'device-desktop', 'Desktop', '1280'],
          ['tablet', 'device-mobile', 'Tablet', '768'],
          ['phone', 'device-mobile', 'Phone', '390'],
          ['section', 'split-vertical', 'Section only', '1280']
        ] as const
      ).map(([s, icon, label, hint]) => (
        <button
          key={s}
          type="button"
          className={cn(s === frameSize && 'on')}
          onClick={() => onPick(s)}
        >
          <Icon name={icon} />
          {label}
          <small>{hint}</small>
        </button>
      ))}
    </div>
  )
}
