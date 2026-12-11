import type { ArtifactFrame } from '@shared/models'
import { Button } from '@renderer/components/ui/Button'
import { Icon } from '@renderer/components/ui/Icon'
import { SIZE_LABEL } from '../lib/constants'
import { AssetGrid } from './AssetGrid'
import { FrameNotes } from './FrameNotes'
import { FrameVersions } from './FrameVersions'

/** The inspector for the selected frame: what it is, its notes, Build, its versions and images. */
export function FramePanel({
  selected,
  versions,
  assets,
  base,
  removeNote,
  openBuild,
  restoreAt,
  assetInto
}: {
  selected: ArtifactFrame
  versions: { at: number }[] | undefined
  assets: { path: string; url: string; frames: boolean }[] | undefined
  base: string
  removeNote: (f: ArtifactFrame, id: string) => void
  openBuild: (ids: string[]) => Promise<void>
  restoreAt: (id: string, at: number) => Promise<void>
  assetInto: (a: { path: string; url: string }, f: ArtifactFrame) => void
}): React.JSX.Element {
  return (
    <>
      <h3>
        <Icon name={selected.size === 'phone' ? 'device-mobile' : 'browser'} />
        {selected.name}
      </h3>
      <div className="muted">
        {SIZE_LABEL[selected.size]} · {selected.group}
        <br />
        {selected.build?.state === 'built'
          ? 'Built into your site.'
          : selected.build?.state === 'building'
            ? 'Being built into your site…'
            : 'Not on your site yet.'}
      </div>
      <FrameNotes selected={selected} removeNote={removeNote} />
      {!selected.id.startsWith('cmp-') && (
        <Button onClick={() => void openBuild([selected.id])}>
          <Icon name="rocket" size={14} /> Build this into my site
        </Button>
      )}
      <div className="muted small">
        {selected.id.startsWith('cmp-')
          ? 'A component sheet. To put components on your site, or update them from it, use the Components button at the top of the board.'
          : 'Frames are quick sketches. Building turns one into real pages in your project and saves a version you can undo.'}
      </div>
      {(versions?.length ?? 0) > 1 && (
        <FrameVersions versions={versions!} onRestore={(at) => void restoreAt(selected.id, at)} />
      )}
      <AssetGrid
        assets={assets ?? []}
        base={base}
        hint="Click an image to use it in this frame, or drag it onto any frame."
        onPick={(a) => assetInto(a, selected)}
      />
    </>
  )
}
