import { X } from 'lucide-react'
import type { ArtifactFrame } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { SIDE_PANEL } from '../lib/classes'
import { VersionRow } from './VersionRow'

/** "Versions" down the board's right side: every saved version of the selected frame, newest first. */
export function VersionsSheet({
  frame,
  base,
  versions,
  current,
  onShow,
  onClose
}: {
  frame: ArtifactFrame
  base: string
  /** Newest first. */
  versions: { at: number }[]
  /** The version the frame shows (null: the newest). */
  current: number | null
  onShow: (at: number) => void
  onClose: () => void
}): React.JSX.Element {
  const shown = current ?? versions[0]?.at
  return (
    <aside
      data-board-panel
      aria-label="Versions"
      className={cn(SIDE_PANEL, 'w-[230px] px-2.5 py-3')}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between text-[14px]">
        <b className="font-medium">Versions</b>
        <Button
          variant="ghost"
          size="icon-xs"
          className="-my-1 size-5 text-[14px] font-normal text-text-faint"
          title="Close"
          onClick={onClose}
        >
          <X className="size-[14px]" strokeWidth={1.8} />
        </Button>
      </div>
      <small className="mt-0.5 mb-3 block truncate text-[12px] text-text-faint">{frame.name}</small>
      {versions.map((v, i) => (
        <VersionRow
          key={v.at}
          frame={frame}
          base={base}
          at={v.at}
          n={versions.length - i}
          on={v.at === shown}
          latest={i === 0}
          onShow={() => onShow(v.at)}
        />
      ))}
    </aside>
  )
}
