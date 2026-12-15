import { X } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import type { Draft } from '../types'
import { draftLabel, draftMeta, fileIcon } from '../lib/drafts'

/** One draft above the text box (.chip4): its picture or icon, its name and what it is, and remove. */
export function AttachmentChip({
  draft: d,
  onRemove
}: {
  draft: Draft
  onRemove?: (id: string) => void
}): React.JSX.Element {
  const label = draftLabel(d)
  const preview = d.kind === 'link' ? null : d.preview
  return (
    <span
      data-testid="attachment-chip"
      title={d.kind === 'link' ? d.url : label}
      className="flex max-w-[240px] min-w-0 items-center gap-[9px] rounded-[10px] border border-line bg-ink-2 py-[5px] pr-[8px] pl-[5px] text-[13px]"
    >
      {preview ? (
        <img src={preview} alt="" className="size-[34px] flex-none rounded-[7px] object-cover" />
      ) : (
        <span className="grid size-[34px] flex-none place-items-center rounded-[7px] bg-ink-3 text-text-muted">
          <Icon
            name={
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
            className="size-4"
          />
        </span>
      )}
      <span className="min-w-0">
        <b className="block truncate font-medium text-paper">{label}</b>
        <small className="block truncate text-[12px] text-text-faint">{draftMeta(d)}</small>
      </span>
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-xs"
          title="Remove"
          className="ml-[4px] size-5 text-text-faint hover:text-paper"
          onClick={() => onRemove(d.id)}
        >
          <X className="size-3" />
        </Button>
      )}
    </span>
  )
}
