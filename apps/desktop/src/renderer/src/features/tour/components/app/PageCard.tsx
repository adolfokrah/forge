import { cn } from '@renderer/lib/cn'

/** A picture of a page under a reply, with its name on a small label, like the chat's own. */
export function PageCard({
  page,
  shown,
  children
}: {
  /** The page's name, like "Home page". */
  page: string
  shown: boolean
  /** The picture of the page. */
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <span
      className={cn(
        'tour-in relative mt-2.5 block h-[120px] overflow-hidden rounded-[10px] border border-line',
        shown && 'on',
        !shown && 'tour-gone'
      )}
      data-tour="page-card"
    >
      <span className="tour-page-shot">
        <span>{children}</span>
      </span>
      <span className="absolute bottom-2 left-2 rounded-full border border-line bg-ink px-2 py-0.5 text-[12px] text-paper">
        {page}
      </span>
    </span>
  )
}
