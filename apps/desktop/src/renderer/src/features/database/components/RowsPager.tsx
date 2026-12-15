import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { PAGER, QUIET, SQUARE_BUTTON } from '../lib/classes'

/** The line under a table's rows: which rows show ("1–13 of 48"), and ‹ › between pages. */
export function RowsPager({
  text,
  page,
  pages,
  setPage
}: {
  text: string
  page: number
  pages: number
  setPage: (page: number) => void
}): React.JSX.Element {
  return (
    <div className={PAGER}>
      <span className={QUIET}>{text}</span>
      <span className="flex-1" />
      <Button
        variant="ghost"
        size="icon"
        title="Previous page"
        className={SQUARE_BUTTON}
        disabled={page === 0}
        onClick={() => setPage(page - 1)}
      >
        <Icon name="chevron-left" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        title="Next page"
        className={SQUARE_BUTTON}
        disabled={page + 1 >= pages}
        onClick={() => setPage(page + 1)}
      >
        <Icon name="chevron-right" />
      </Button>
    </div>
  )
}
