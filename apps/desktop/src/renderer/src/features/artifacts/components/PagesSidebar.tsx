import type { Artifacts } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import type { usePageActions } from '../hooks/usePageActions'
import type { usePageListLayout } from '../hooks/usePageListLayout'
import { DeletePageDialog } from './DeletePageDialog'
import { PageList } from './PageList'

/** The page list (or the button that shows it again), and the dialog before deleting a page. */
export function PagesSidebar({
  pages,
  page,
  showPage,
  pageActions,
  layout
}: {
  pages: Artifacts['pages']
  page: string
  showPage: (id: string) => void
  pageActions: ReturnType<typeof usePageActions>
  layout: ReturnType<typeof usePageListLayout>
}): React.JSX.Element {
  const { renaming, setRenaming, pageOp, confirmPage, setConfirmPage } = pageActions
  return (
    <>
      {layout.pagesOpen ? (
        <PageList
          pages={pages}
          current={page}
          renaming={renaming}
          onShow={showPage}
          onAdd={() => void pageActions.addPage()}
          onRename={(id, name) => {
            setRenaming(null)
            if (name.trim()) void pageOp({ op: 'rename', id, name })
          }}
          onStartRename={setRenaming}
          onRoute={(id, route) => void pageOp({ op: 'route', id, route })}
          onIcon={(id, icon) => void pageOp({ op: 'icon', id, icon })}
          onRemove={pageActions.askRemovePage}
          onOrder={(ids) => void pageOp({ op: 'order', ids })}
          onClose={layout.togglePages}
          onResize={layout.startPagesResize}
        />
      ) : (
        <button
          type="button"
          className="art-pages-open"
          title="Show pages"
          onClick={layout.togglePages}
        >
          <Icon name="layers" size={14} />
          {pages.find((p) => p.id === page)?.name}
        </button>
      )}
      {confirmPage && (
        <DeletePageDialog
          page={pages.find((x) => x.id === confirmPage) ?? null}
          onCancel={() => setConfirmPage(null)}
          onDelete={(id) => {
            setConfirmPage(null)
            void pageActions.removePage(id)
          }}
        />
      )}
    </>
  )
}
