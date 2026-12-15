import { Icon } from '@renderer/components/ui/Icon'
import type { Draft } from '../types'
import { draftLabel, fileIcon } from '../lib/drafts'

/** One draft above the text box: its picture or icon, its name, and a remove button. */
export function AttachmentChip({
  draft: d,
  onRemove
}: {
  draft: Draft
  onRemove?: (id: string) => void
}): React.JSX.Element {
  const label = draftLabel(d)
  return (
    <span className="ctx-chip attach-chip" title={d.kind === 'link' ? d.url : label}>
      {d.kind === 'link' ? (
        <Icon name={d.figma ? 'symbol-color' : 'globe'} size={12} />
      ) : d.preview ? (
        <img src={d.preview} alt="" />
      ) : (
        <Icon
          name={
            d.kind === 'element'
              ? 'inspect'
              : d.kind === 'figma'
                ? 'symbol-color'
                : fileIcon(d.name)
          }
          size={12}
        />
      )}
      {d.kind === 'element' && <Icon name={d.frame ? 'layout' : 'inspect'} size={12} />}
      <span className="attach-name">{label}</span>
      {onRemove && (
        <button type="button" title="Remove" onClick={() => onRemove(d.id)}>
          <Icon name="close" size={12} />
        </button>
      )}
    </span>
  )
}
