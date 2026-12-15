import type { ArtifactFrame } from '@shared/models'
import { Monitor, DeviceMobile as Smartphone } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { PANEL_NOTE } from '../lib/classes'
import { SIZE_LABEL } from '../lib/constants'
import { AssetGrid } from './AssetGrid'
import { FrameNotes } from './FrameNotes'
import { PanelHeader } from './PanelHeader'

/** The details of the selected frame: what it is, its notes, Build and images. */
export function FramePanel({
  selected,
  assets,
  base,
  removeNote,
  openBuild,
  assetInto,
  onClose
}: {
  selected: ArtifactFrame
  assets: { path: string; url: string; frames: boolean }[] | undefined
  base: string
  removeNote: (f: ArtifactFrame, id: string) => void
  openBuild: (ids: string[]) => Promise<void>
  assetInto: (a: { path: string; url: string }, f: ArtifactFrame) => void
  onClose: () => void
}): React.JSX.Element {
  const sheet = selected.id.startsWith('cmp-')
  return (
    <>
      <PanelHeader
        icon={selected.size === 'phone' ? <Smartphone /> : <Monitor />}
        title={selected.name}
        onClose={onClose}
      />
      <div className="text-[13px] leading-[1.5] text-text-muted">
        {SIZE_LABEL[selected.size]} · {selected.group}
        <br />
        {selected.build?.state === 'built'
          ? 'Built into your site.'
          : selected.build?.state === 'building'
            ? 'Being built into your site…'
            : 'Not on your site yet.'}
      </div>
      <FrameNotes selected={selected} removeNote={removeNote} />
      {!sheet && (
        <Button size="sm" onClick={() => void openBuild([selected.id])}>
          Build this into my site
        </Button>
      )}
      <p className={PANEL_NOTE}>
        {sheet
          ? 'A component sheet. To put components on your site, or update them from it, use the Components button at the top of the board.'
          : 'Frames are quick sketches. Building turns one into real pages in your project and saves a version you can undo.'}
      </p>
      <AssetGrid
        assets={assets ?? []}
        base={base}
        hint="Click an image to use it in this frame, or drag it onto any frame."
        onPick={(a) => assetInto(a, selected)}
      />
    </>
  )
}
