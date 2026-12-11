import { Icon } from '@renderer/components/ui/Icon'
import type { Draft } from '../types'
import { AttachmentChip } from './AttachmentChip'

/** Chips above the text box. */
export function AttachmentTray({
  drafts,
  error,
  onRemove
}: {
  drafts: Draft[]
  error: string | null
  onRemove?: (id: string) => void
}): React.JSX.Element | null {
  if (!drafts.length && !error) return null
  const figmaLink = drafts.some((d) => d.kind === 'link' && d.figma)
  return (
    <div className="attach-tray">
      {drafts.length > 0 && (
        <div className="ctx-chips">
          {drafts.map((d) => (
            <AttachmentChip key={d.id} draft={d} onRemove={onRemove} />
          ))}
        </div>
      )}
      {figmaLink && (
        <div className="attach-hint">
          <Icon name="info" size={12} /> Forge can&apos;t open Figma links. In Figma choose File,
          Save local copy, then drop the .fig file here.
        </div>
      )}
      {error && (
        <div className="attach-hint bad">
          <Icon name="warning" size={12} /> {error}
        </div>
      )}
    </div>
  )
}
