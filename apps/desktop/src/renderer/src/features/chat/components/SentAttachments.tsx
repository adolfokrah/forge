import type { SentAttachment } from '@renderer/lib/chat-messages'
import { Icon } from '@renderer/components/ui/Icon'

/** What the user sent with a message: image thumbnails, file and link chips. */
export function SentAttachments({
  attachments
}: {
  attachments: SentAttachment[]
}): React.JSX.Element {
  return (
    <div className="sent-attachments">
      {attachments.map((a, i) =>
        a.kind === 'file' && a.preview ? (
          <img key={i} src={a.preview} alt={a.name} title={a.name} />
        ) : (
          <span key={i} className="ctx-chip" title={a.kind === 'file' ? a.name : a.url}>
            <Icon name={a.kind === 'file' ? 'file-pdf' : 'globe'} size={12} />
            {a.kind === 'file' ? a.name : a.url.replace(/^https?:\/\/(www\.)?/, '')}
          </span>
        )
      )}
    </div>
  )
}
