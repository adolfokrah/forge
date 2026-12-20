import type { Draft } from '../types'
import { draftLabel, draftMeta, fileIcon } from '../lib/drafts'
import { ChipCard } from './ChipCard'

/** One draft above the text box: its picture or icon, its name and what it is, and remove. */
export function AttachmentChip({
  draft: d,
  onRemove
}: {
  draft: Draft
  onRemove?: (id: string) => void
}): React.JSX.Element {
  const label = draftLabel(d)
  return (
    <ChipCard
      testId="attachment-chip"
      title={d.kind === 'link' ? d.url : label}
      label={label}
      meta={draftMeta(d)}
      preview={d.kind === 'link' ? null : d.preview}
      badge={d.kind === 'figma'}
      icon={
        d.kind === 'link'
          ? d.figma
            ? 'symbol-color'
            : 'globe'
          : d.kind === 'element'
            ? 'inspect'
            : d.kind === 'figma'
              ? 'symbol-color'
              : fileIcon(d.name)
      }
      onRemove={onRemove && (() => onRemove(d.id))}
    />
  )
}
