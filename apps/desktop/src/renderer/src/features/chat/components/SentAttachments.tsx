import type { SentAttachment } from '@renderer/lib/chat-messages'
import { Icon } from '@renderer/components/ui/Icon'
import { fileIcon } from '@renderer/features/attachments/lib/drafts'
import { chipLabel, splitSent } from '../lib/sent'

/** What the user sent with a message, above the bubble: pictures (+N more), then file and link chips. */
export function SentAttachments({
  attachments
}: {
  attachments: SentAttachment[]
}): React.JSX.Element {
  const { images, more, chips } = splitSent(attachments)
  return (
    <>
      {images.length > 0 && (
        <div className="flex justify-end gap-[6px]">
          {images.map((img, i) => (
            <img
              key={i}
              src={img.preview}
              alt={img.name}
              title={img.name}
              className="block size-[86px] rounded-[10px] border border-line object-cover"
            />
          ))}
          {more > 0 && (
            <span className="grid size-[86px] place-items-center rounded-[10px] border border-line bg-ink-2 text-[13px] text-text-muted">
              +{more}
            </span>
          )}
        </div>
      )}
      {chips.length > 0 && (
        <div className="flex flex-wrap justify-end gap-[6px]">
          {chips.map((a, i) => (
            <span
              key={i}
              title={a.kind === 'file' ? a.name : a.url}
              className="inline-flex h-[26px] max-w-full items-center gap-[6px] rounded-full border border-line bg-ink-2 px-[10px] text-[11.5px] text-text-muted"
            >
              <Icon name={a.kind === 'file' ? fileIcon(a.name) : 'globe'} size={12} />
              <span className="truncate">{chipLabel(a)}</span>
            </span>
          ))}
        </div>
      )}
    </>
  )
}
