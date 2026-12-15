import type { ArtifactFrame } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { FLOAT_CARD, PANEL_NOTE } from '../lib/classes'
import { AssetGrid } from './AssetGrid'
import { PanelHeader } from './PanelHeader'

/** The Images panel (from the dock): the site's images, to drag onto frames or click into the selected one. */
export function ImagesPanel({
  assets,
  base,
  selected,
  onClose,
  assetInto
}: {
  assets: { path: string; url: string; frames: boolean }[] | undefined
  base: string
  selected: ArtifactFrame | null
  onClose: () => void
  assetInto: (a: { path: string; url: string }, f: ArtifactFrame) => void
}): React.JSX.Element {
  return (
    <div
      data-board-panel
      aria-label="Images"
      className={cn(
        FLOAT_CARD,
        'absolute bottom-[66px] left-1/2 z-[32] flex max-h-[min(420px,calc(100%-140px))] w-[min(420px,calc(100%-32px))] -translate-x-1/2 flex-col gap-2 overflow-y-auto p-3'
      )}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <PanelHeader title="Images" onClose={onClose} />
      {(assets?.length ?? 0) > 0 ? (
        <AssetGrid
          assets={assets ?? []}
          base={base}
          hint={
            selected
              ? 'Click to use one in the selected frame, or drag it onto any frame.'
              : 'Drag an image onto a frame to use it there.'
          }
          onPick={selected ? (a) => assetInto(a, selected) : undefined}
        />
      ) : (
        <p className={PANEL_NOTE}>
          No images yet. Add some to your site’s public folder, or ask the AI to make some.
        </p>
      )}
    </div>
  )
}
