import type { ArtifactFrame } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { VersionThumb } from './VersionThumb'

/** "Versions": every saved version of the selected frame, newest first; click one to show it. */
export function VersionsSheet({
  frame,
  base,
  versions,
  current,
  width,
  onShow,
  onClose
}: {
  frame: ArtifactFrame
  base: string
  /** Newest first. */
  versions: { at: number }[]
  /** The version the frame shows (null: the newest). */
  current: number | null
  /** The sheet's width (the inspector's). */
  width: number
  onShow: (at: number) => void
  onClose: () => void
}): React.JSX.Element {
  const shown = current ?? versions[0]?.at
  return (
    <aside className="art-inspector art-vsheet" aria-label="Versions">
      <h3>
        <Icon name="history" /> Versions
        <IconButton title="Close" onClick={onClose} style={{ marginLeft: 'auto' }}>
          <Icon name="close" />
        </IconButton>
      </h3>
      {versions.map((v, i) => {
        const n = versions.length - i
        const on = v.at === shown
        return (
          <button
            key={v.at}
            type="button"
            className={cn('art-vcard', on && 'on')}
            title={on ? 'What the frame shows now' : 'Show this version'}
            onClick={() => !on && onShow(v.at)}
          >
            <div className="art-vcard-head">
              <span className="art-versions-label">V{n}</span>
              <span className="name">{frame.name}</span>
              <small className="muted">
                {new Date(v.at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
              </small>
            </div>
            <VersionThumb frame={frame} base={base} at={v.at} width={width - 32} />
          </button>
        )
      })}
    </aside>
  )
}
