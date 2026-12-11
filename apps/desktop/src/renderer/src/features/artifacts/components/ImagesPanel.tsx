import type { ArtifactFrame } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { AssetGrid } from './AssetGrid'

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
    <div className="art-images" onMouseDown={(e) => e.stopPropagation()}>
      <div className="art-images-head">
        <b>Images</b>
        <button type="button" className="icon-btn" title="Close" onClick={onClose}>
          <Icon name="close" size={14} />
        </button>
      </div>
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
        <div className="muted small">
          No images yet. Add some to your site’s public folder, or ask the AI to make some.
        </div>
      )}
    </div>
  )
}
