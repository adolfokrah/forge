import { attachmentCount } from '../lib/drafts'

/** How many things are attached of the limit (.lim2), under the message's text. */
export function AttachmentCount({ count }: { count: number }): React.JSX.Element | null {
  if (!count) return null
  return (
    <p className="mx-[2px] mt-[2px] mb-[6px] text-[12px] text-text-faint">
      {attachmentCount(count)}
    </p>
  )
}
