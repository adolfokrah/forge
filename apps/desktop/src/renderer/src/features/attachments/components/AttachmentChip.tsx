import { X } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import type { Draft } from '../types'
import { draftLabel, draftMeta, fileIcon } from '../lib/drafts'

/**
 * One draft above the text box (.chip4, frame split-attach-ready): its picture or icon
 * (a Figma badge on a Figma screen's picture), its name and what it is, and remove.
 */
export function AttachmentChip({
  draft: d,
  onRemove
}: {
  draft: Draft
  onRemove?: (id: string) => void
}): React.JSX.Element {
  const label = draftLabel(d)
  const preview = d.kind === 'link' ? null : d.preview
  const figma = d.kind === 'figma'
  return (
    <span
      data-testid="attachment-chip"
      title={d.kind === 'link' ? d.url : label}
      className="relative flex max-w-[176px] min-w-0 items-center gap-[7px] rounded-[8px] border border-line bg-ink-2 py-[3px] pr-[8px] pl-[3px] text-[13px]"
    >
      {preview ? (
        <img src={preview} alt="" className="size-[26px] flex-none rounded-[5px] object-cover" />
      ) : (
        <span className="grid size-[26px] flex-none place-items-center rounded-[5px] bg-ink-3 text-text-muted">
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
            className="size-[14px]"
          />
        </span>
      )}
      {preview && figma && (
        <span className="absolute top-[19px] left-[19px] grid size-[13px] place-items-center rounded-[4px] bg-paper text-ink">
          <Icon name="symbol-color" className="size-[8px]" />
        </span>
      )}
      <span className="min-w-0">
        <b className="block max-w-[110px] truncate text-[12.5px] font-medium text-paper">{label}</b>
        <small className="block max-w-[110px] truncate text-[11.5px] text-text-faint">
          {draftMeta(d)}
        </small>
      </span>
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-xs"
          title="Remove"
          className="ml-[4px] size-4 flex-none text-text-faint hover:text-paper"
          onClick={() => onRemove(d.id)}
        >
          <X className="size-3" />
        </Button>
      )}
    </span>
  )
}
