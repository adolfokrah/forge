import { useEffect, useRef, useState } from 'react'
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query'
import type { StorageFile, StorageStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { unwrap } from '@renderer/lib/query'

const size = (n: number): string =>
  n < 1024
    ? `${n} B`
    : n < 1024 ** 2
      ? `${(n / 1024).toFixed(1)} KB`
      : `${(n / 1024 ** 2).toFixed(1)} MB`

const when = (iso: string): string => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

/** The site's Neon storage: browse, search, upload, download and delete files. */
export function FilesView({ projectId }: { projectId: string }): React.JSX.Element {
  const client = useQueryClient()
  const [chosen, setChosen] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  // Search as the person types, once they pause (Enter still searches right away).
  useEffect(() => {
    if (search === query) return
    const t = setTimeout(() => setQuery(search), 250)
    return () => clearTimeout(t)
  }, [search, query])
  const [confirm, setConfirm] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const picker = useRef<HTMLInputElement>(null)

  // Cached per project and bucket, so coming back shows the last listing at once while it
  // refreshes. The AI may add or remove files: it refreshes after each reply (useNeonRefresh).
  const statusKey = ['neon', 'storage', projectId, 'status']
  const statusQ = useQuery({
    queryKey: statusKey,
    queryFn: () => unwrap(window.forge.storage.status(projectId))
  })
  const status: StorageStatus | undefined = statusQ.data
  const buckets = status?.state === 'ready' ? status.buckets : []
  const bucket = (buckets.find((b) => b.name === chosen) ?? buckets[0])?.name ?? null
  const filesKey = ['neon', 'storage', projectId, 'files', bucket]
  const filesQ = useInfiniteQuery({
    queryKey: [...filesKey, query],
    queryFn: ({ pageParam }) =>
      unwrap(window.forge.storage.list(projectId, bucket!, { cursor: pageParam, search: query })),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.cursor ?? undefined,
    enabled: !!bucket,
    placeholderData: keepPreviousData
  })
  const files: StorageFile[] | null = filesQ.data?.pages.flatMap((p) => p.files) ?? null
  const error = failed ?? (statusQ.error ?? filesQ.error)?.message ?? null

  const setUpM = useMutation({
    mutationFn: () => unwrap(window.forge.storage.setUp(projectId)),
    onMutate: () => setBusy('Setting up file storage…'),
    onSettled: () => setBusy(null),
    onError: (e) => setFailed(e.message),
    onSuccess: (next) => {
      setFailed(null)
      client.setQueryData(statusKey, next)
      void client.invalidateQueries({ queryKey: ['neon', 'storage', projectId] })
    }
  })

  const uploadM = useMutation({
    mutationFn: async (all: File[]) => {
      for (const [i, f] of all.entries()) {
        setBusy(all.length > 1 ? `Uploading ${i + 1} of ${all.length}…` : `Uploading ${f.name}…`)
        const data = new Uint8Array(await f.arrayBuffer())
        await unwrap(
          window.forge.storage.upload(projectId, bucket!, { name: f.name, type: f.type, data })
        )
      }
    },
    onSettled: () => {
      setBusy(null)
      void client.invalidateQueries({ queryKey: filesKey })
    },
    onError: (e) => setFailed(e.message),
    onSuccess: () => setFailed(null)
  })

  // The person agrees to use the Neon project the site's database now points at.
  const rebindM = useMutation({
    mutationFn: () => unwrap(window.forge.storage.useCurrentProject(projectId)),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: ['neon'] })
    }
  })

  const removeM = useMutation({
    mutationFn: (key: string) => unwrap(window.forge.storage.remove(projectId, bucket!, key)),
    onMutate: () => setConfirm(null),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: filesKey })
    }
  })

  const upload = (list: FileList | File[]): void => {
    if (bucket) uploadM.mutate([...list])
  }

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

  if (status.state !== 'ready') {
    const say: Record<Exclude<StorageStatus['state'], 'ready'>, [string, string]> = {
      off: ['No file storage', 'Add Neon in Connectors to keep photos and files.'],
      'no-account': [
        'Connect Neon first',
        'Add your Neon API key in Connectors, then come back here.'
      ],
      'no-database': [
        'No database yet',
        'File storage lives next to the site’s database. Ask Forge for something that saves data first, or ask it to add photo uploads.'
      ],
      unavailable: [
        'File storage isn’t available here yet',
        'Neon offers file storage in US East, Frankfurt and Singapore. This site’s Neon project is in another region, so it can’t keep files in Neon yet.'
      ],
      moved: [
        'Your database moved to another Neon project',
        'This site’s DATABASE_URL now points at a different Neon project or branch than the one Forge set up. Forge won’t touch that project until you say so.'
      ],
      'not-set-up': [
        'Keep photos and files in Neon',
        'Forge creates two places for files in your Neon project: one only your site can read, and one for files everyone can see, like product photos.'
      ]
    }
    const [title, text] = say[status.state]
    return (
      <div className="preview-empty">
        <div className="db-empty">
          <FolderArt />
          <h3>{title}</h3>
          <p className="muted">{text}</p>
          {error && <div className="msg-error">{error}</div>}
          {status.state === 'moved' && (
            <Button onClick={() => rebindM.mutate()} disabled={rebindM.isPending}>
              {rebindM.isPending ? <Icon name="loading" spin size={14} /> : null}
              Use the new Neon project
            </Button>
          )}
          {status.state === 'not-set-up' && (
            <Button onClick={() => setUpM.mutate()} disabled={!!busy}>
              {busy ? <Icon name="loading" spin size={14} /> : <Icon name="add" size={14} />}
              {busy ?? 'Set up file storage'}
            </Button>
          )}
        </div>
      </div>
    )
  }

  const current = status.buckets.find((b) => b.name === bucket)

  return (
    <div className="code-split db-view">
      <div className="cx-side db-side">
        <div className="pane-head">
          <span className="section-label title">Buckets</span>
          <IconButton
            title="Refresh"
            onClick={() =>
              void client.invalidateQueries({ queryKey: ['neon', 'storage', projectId] })
            }
          >
            <Icon name="refresh" />
          </IconButton>
        </div>
        <div className="cx-side-scroll">
          {status.buckets.map((b) => (
            <div
              key={b.name}
              className={cn('db-table', b.name === bucket && 'selected')}
              onClick={() => {
                setChosen(b.name)
                setSearch('')
                setQuery('')
              }}
            >
              <Icon name={b.public ? 'globe' : 'lock'} />
              <span className="db-name">{b.name}</span>
              {b.public && <span className="badge">Public</span>}
            </div>
          ))}
        </div>
      </div>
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
          <div className="db-bar">
            <b>{current.name}</b>
            <span className="muted">
              {current.public
                ? 'Anyone with a link can see these files'
                : 'Only your site can read these'}
            </span>
            <form
              className="cx-search db-search"
              onSubmit={(e) => {
                e.preventDefault()
                setQuery(search)
              }}
            >
              <Icon name="search" />
              <input
                placeholder="Search by name"
                aria-label="Search storage"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
            <Button
              style={{ height: 24 }}
              disabled={!!busy}
              onClick={() => picker.current?.click()}
            >
              {busy ? (
                <Icon name="loading" spin size={14} />
              ) : (
                <Icon name="cloud-upload" size={14} />
              )}
              {busy ?? 'Upload'}
            </Button>
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) upload(e.target.files)
                e.target.value = ''
              }}
            />
          </div>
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
            <table className="db-grid files-grid">
              <thead>
                <tr>
                  <th style={{ width: 44 }} />
                  <th>Name</th>
                  <th style={{ width: 90 }}>Size</th>
                  <th style={{ width: 170 }}>Changed</th>
                  <th style={{ width: 120 }} />
                </tr>
              </thead>
              <tbody>
                {files.map((f) => {
                  return (
                    <tr key={f.key}>
                      <td>
                        <Thumb projectId={projectId} bucket={bucket!} file={f} />
                      </td>
                      <td title={f.key}>{f.key}</td>
                      <td>{size(f.size)}</td>
                      <td>{when(f.modified)}</td>
                      <td className="files-actions">
                        {confirm === f.key ? (
                          <>
                            <Button
                              variant="secondary"
                              style={{ height: 22 }}
                              onClick={() => removeM.mutate(f.key)}
                            >
                              Delete
                            </Button>
                            <IconButton title="Keep it" onClick={() => setConfirm(null)}>
                              <Icon name="close" />
                            </IconButton>
                          </>
                        ) : (
                          <>
                            <IconButton
                              title="Download"
                              onClick={() =>
                                bucket &&
                                void window.forge.storage
                                  .download(projectId, bucket, f.key)
                                  .then((r) => {
                                    if (!r.success) setFailed(r.error.message)
                                  })
                              }
                            >
                              <Icon name="cloud-download" />
                            </IconButton>
                            <IconButton title="Delete" onClick={() => setConfirm(f.key)}>
                              <Icon name="trash" />
                            </IconButton>
                          </>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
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

/** An image's thumbnail, cached per file version; other files show an icon. */
function Thumb({
  projectId,
  bucket,
  file
}: {
  projectId: string
  bucket: string
  file: StorageFile
}): React.JSX.Element {
  const { data } = useQuery({
    queryKey: ['neon', 'storage', projectId, 'thumb', bucket, file.key, file.modified],
    queryFn: () => unwrap(window.forge.storage.thumbnail(projectId, bucket, file.key)),
    enabled: file.image,
    staleTime: Infinity,
    retry: false
  })
  return data ? (
    <img className="files-thumb" src={data} alt="" />
  ) : (
    <Icon name={file.image ? 'file-media' : 'file'} />
  )
}

/** A folder for the Storage empty states, a shade lighter than the background. */
function FolderArt(): React.JSX.Element {
  return (
    <svg className="files-art" viewBox="0 0 64 52" width="64" height="52" aria-hidden="true">
      <path
        className="back"
        d="M4 8a5 5 0 015-5h14.2a5 5 0 013.6 1.5L31 9h24a5 5 0 015 5v29a5 5 0 01-5 5H9a5 5 0 01-5-5z"
      />
      <path
        className="front"
        d="M4 18a5 5 0 015-5h46a5 5 0 015 5v25a5 5 0 01-5 5H9a5 5 0 01-5-5z"
      />
    </svg>
  )
}
