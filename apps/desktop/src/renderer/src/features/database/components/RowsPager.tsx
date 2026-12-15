import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'

/** Previous and next buttons under a table's rows, with "Page x of y". */
export function RowsPager({
  page,
  pages,
  setPage
}: {
  page: number
  pages: number
  setPage: (page: number) => void
}): React.JSX.Element {
  return (
    <div className="db-pager">
      <IconButton title="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)}>
        <Icon name="chevron-left" />
      </IconButton>
      <span>
        Page {page + 1} of {pages}
      </span>
      <IconButton title="Next page" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
        <Icon name="chevron-right" />
      </IconButton>
    </div>
  )
}
