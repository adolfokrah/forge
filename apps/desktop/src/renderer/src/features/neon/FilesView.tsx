import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { ErrorNote } from '@renderer/features/database/components/ErrorNote'
import { MAIN, PAGER, QUIET, ROWS, ROWS_NOTE } from '@renderer/features/database/lib/classes'
import { useSearch } from './hooks/useSearch'
import { useStorageListing } from './hooks/useStorageListing'
import { useStorageActions } from './hooks/useStorageActions'
import { useDragging } from './hooks/useDragging'
import { fileCount } from './lib/file-type'
import { StorageEmpty } from './components/StorageEmpty'
import { BucketList } from './components/BucketList'
import { StorageBar } from './components/StorageBar'
import { FilesTable } from './components/FilesTable'
import { NeonLoading } from './components/NeonLoading'

/** The site's Neon storage (frame split-neon-storage): browse, search, upload, download, delete. */
export function FilesView({ projectId }: { projectId: string }): React.JSX.Element {
  const { search, setSearch, query, setQuery } = useSearch()
  const { statusQ, status, bucket, setChosen, filesQ, files } = useStorageListing(projectId, query)
  const actions = useStorageActions(projectId, bucket)
  const { failed, busy, upload } = actions
  const { dragging, setDragging } = useDragging()
  const error = failed ?? (statusQ.error ?? filesQ.error)?.message ?? null

  if (!status) return <NeonLoading error={error} />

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
    <div className="flex min-h-0 flex-1 text-[12.5px]">
      <BucketList
        buckets={status.buckets}
        bucket={bucket}
        onPick={(name) => {
          setChosen(name)
          setSearch('')
          setQuery('')
        }}
      />
      <div
        className={cn(MAIN, dragging && 'shadow-[inset_0_0_0_2px_var(--brand)]')}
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
        {error && <ErrorNote message={error} className="m-3" />}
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
        <div className={ROWS}>
          {!files && !error && (
            <div className={cn(ROWS_NOTE, 'flex items-center gap-2')}>
              <Spinner /> Loading…
            </div>
          )}
          {files && !files.length && (
            <p className={ROWS_NOTE}>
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
        {files && (
          <div className={PAGER}>
            <span className={QUIET}>{fileCount(files.length, !!filesQ.hasNextPage)}</span>
            <span className="flex-1" />
            {filesQ.hasNextPage && (
              <Button
                variant="outline"
                size="xs"
                className="h-[26px] rounded-[6px] px-[10px] text-[12px] font-normal text-text-muted"
                disabled={filesQ.isFetchingNextPage}
                onClick={() => void filesQ.fetchNextPage()}
              >
                Show more
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
