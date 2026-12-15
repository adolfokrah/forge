import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { useSearch } from './hooks/useSearch'
import { useStorageListing } from './hooks/useStorageListing'
import { useStorageActions } from './hooks/useStorageActions'
import { useDragging } from './hooks/useDragging'
import { StorageEmpty } from './components/StorageEmpty'
import { BucketList } from './components/BucketList'
import { StorageBar } from './components/StorageBar'
import { FilesTable } from './components/FilesTable'

/** The site's Neon storage: browse, search, upload, download and delete files. */
export function FilesView({ projectId }: { projectId: string }): React.JSX.Element {
  const { search, setSearch, query, setQuery } = useSearch()
  const { statusQ, status, bucket, setChosen, filesQ, files } = useStorageListing(projectId, query)
  const actions = useStorageActions(projectId, bucket)
  const { failed, busy, upload } = actions
  const { dragging, setDragging } = useDragging()
  const error = failed ?? (statusQ.error ?? filesQ.error)?.message ?? null

  if (!status)
    return (
      <div className="preview-empty">
        {error ? (
          <div className="msg-error">{error}</div>
        ) : (
          <div className="thinking">
            <Icon name="loading" spin /> Loading…
          </div>
        )}
      </div>
    )

  if (status.state !== 'ready')
    return (
      <StorageEmpty
        status={status}
        error={error}
        busy={busy}
        setUp={actions.setUp}
        rebind={actions.rebind}
        rebinding={actions.rebinding}
      />
    )

  const current = status.buckets.find((b) => b.name === bucket)

  return (
    <div className="code-split db-view">
      <BucketList
        buckets={status.buckets}
        bucket={bucket}
        refresh={actions.refresh}
        onPick={(name) => {
          setChosen(name)
          setSearch('')
          setQuery('')
        }}
      />
      <div
        className={cn('db-main', 'files-main', dragging && 'dragging')}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes('Files')) return
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (e.dataTransfer.files.length) upload(e.dataTransfer.files)
        }}
      >
        {error && <div className="msg-error">{error}</div>}
        {current && (
          <StorageBar
            current={current}
            search={search}
            setSearch={setSearch}
            setQuery={setQuery}
            busy={busy}
            upload={upload}
          />
        )}
        <div className="db-grid-wrap">
          {!files && !error && (
            <div className="thinking" style={{ padding: 12 }}>
              <Icon name="loading" spin /> Loading…
            </div>
          )}
          {files && !files.length && (
            <p className="muted" style={{ padding: 16 }}>
              {query ? 'No files match.' : 'No files yet. Drop files here or press Upload.'}
            </p>
          )}
          {!!files?.length && (
            <FilesTable
              projectId={projectId}
              bucket={bucket!}
              files={files}
              confirm={actions.confirm}
              setConfirm={actions.setConfirm}
              remove={actions.remove}
              download={actions.download}
            />
          )}
        </div>
        {filesQ.hasNextPage && (
          <div className="db-pager">
            <Button
              variant="secondary"
              style={{ height: 24 }}
              disabled={filesQ.isFetchingNextPage}
              onClick={() => void filesQ.fetchNextPage()}
            >
              Show more
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
