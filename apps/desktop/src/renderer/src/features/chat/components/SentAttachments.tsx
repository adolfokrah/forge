import type { SentAttachment } from '@renderer/lib/chat-messages'
import { ChipCard } from '@renderer/features/attachments/components/ChipCard'
import { chipIcon, chipLabel, chipMeta, splitSent } from '../lib/sent'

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
            <span className="grid size-[86px] place-items-center rounded-[10px] border border-line bg-ink-2 text-[14px] text-text-muted">
              +{more}
            </span>
          )}
        </div>
      )}
      {chips.length > 0 && (
        <div className="flex flex-wrap justify-end gap-[6px]">
          {chips.map((a, i) => (
            <ChipCard
              key={i}
              title={a.kind === 'link' ? a.url : a.name}
              label={chipLabel(a)}
              meta={chipMeta(a)}
              icon={chipIcon(a)}
              preview={a.kind === 'pick' ? a.preview : null}
            />
          ))}
        </div>
      )}
    </>
  )
}
