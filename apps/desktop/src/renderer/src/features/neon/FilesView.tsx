import { useEffect, useRef, useState } from 'react'
import type { StorageFile, StorageStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'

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
  const [status, setStatus] = useState<StorageStatus | null>(null)
  const [bucket, setBucket] = useState<string | null>(null)
  const [files, setFiles] = useState<StorageFile[] | null>(null)
  const [cursor, setCursor] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  // Search as the person types, once they pause (Enter still searches right away).
  useEffect(() => {
    if (search === query) return
    const t = setTimeout(() => setQuery(search), 250)
    return () => clearTimeout(t)
  }, [search, query])
  const [thumbs, setThumbs] = useState<Record<string, string | null>>({})
  const [confirm, setConfirm] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const [dragging, setDragging] = useState(false)
  const picker = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let alive = true
    void window.forge.storage.status(projectId).then((r) => {
      if (!alive) return
      if (!r.success) return setError(r.error.message)
      setStatus(r.data)
      if (r.data.state === 'ready') {
        const names = r.data.buckets.map((b) => b.name)
        setBucket((b) => (b && names.includes(b) ? b : (names[0] ?? null)))
      }
    })
    return () => {
      alive = false
    }
  }, [projectId, tick])

  // The AI may have uploaded or removed files; look again after each reply.
  useEffect(
    () =>
      window.forge.agents.onEvent(({ projectId: id, event }) => {
        if (id === projectId && event.type === 'done') setTick((t) => t + 1)
      }),
    [projectId]
  )

  useEffect(() => {
    if (!bucket) return
    let alive = true
    void window.forge.storage.list(projectId, bucket, { cursor: null, search: query }).then((r) => {
      if (!alive) return
      if (!r.success) return setError(r.error.message)
      setError(null)
      setFiles(r.data.files)
      setCursor(r.data.cursor)
    })
    return () => {
      alive = false
    }
  }, [projectId, bucket, query, tick])

  // Thumbnails load one by one, for images that are on screen.
  useEffect(() => {
    if (!bucket || !files) return
    let alive = true
    void (async () => {
      for (const f of files) {
        const id = `${bucket}/${f.key}`
        if (!f.image || id in thumbs) continue
        const r = await window.forge.storage.thumbnail(projectId, bucket, f.key)
        if (!alive) return
        setThumbs((t) => ({ ...t, [id]: r.success ? r.data : null }))
      }
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- thumbs only fills in
  }, [projectId, bucket, files])

  const more = async (): Promise<void> => {
    if (!bucket || !cursor) return
    const r = await window.forge.storage.list(projectId, bucket, { cursor, search: query })
    if (!r.success) return setError(r.error.message)
    setFiles((f) => [...(f ?? []), ...r.data.files])
    setCursor(r.data.cursor)
  }

  const upload = async (list: FileList | File[]): Promise<void> => {
    if (!bucket) return
    const all = [...list]
    for (const [i, f] of all.entries()) {
      setBusy(all.length > 1 ? `Uploading ${i + 1} of ${all.length}…` : `Uploading ${f.name}…`)
      const data = new Uint8Array(await f.arrayBuffer())
      const r = await window.forge.storage.upload(projectId, bucket, {
        name: f.name,
        type: f.type,
        data
      })
      if (!r.success) {
        setError(r.error.message)
        break
      }
    }
    setBusy(null)
    setTick((t) => t + 1)
  }

  const remove = async (key: string): Promise<void> => {
    if (!bucket) return
    setConfirm(null)
    const r = await window.forge.storage.remove(projectId, bucket, key)
    if (!r.success) return setError(r.error.message)
    setFiles((f) => f?.filter((x) => x.key !== key) ?? null)
  }

  const setUp = async (): Promise<void> => {
    setBusy('Setting up file storage…')
    const r = await window.forge.storage.setUp(projectId)
    setBusy(null)
    if (!r.success) return setError(r.error.message)
    setStatus(r.data)
    setTick((t) => t + 1)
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
          {status.state === 'not-set-up' && (
            <Button onClick={() => void setUp()} disabled={!!busy}>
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
          <IconButton title="Refresh" onClick={() => setTick((t) => t + 1)}>
            <Icon name="refresh" />
          </IconButton>
        </div>
        <div className="cx-side-scroll">
          {status.buckets.map((b) => (
            <div
              key={b.name}
              className={cn('db-table', b.name === bucket && 'selected')}
              onClick={() => {
                setBucket(b.name)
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
          if (e.dataTransfer.files.length) void upload(e.dataTransfer.files)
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
                if (e.target.files?.length) void upload(e.target.files)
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
                  const thumb = thumbs[`${bucket}/${f.key}`]
                  return (
                    <tr key={f.key}>
                      <td>
                        {thumb ? (
                          <img className="files-thumb" src={thumb} alt="" />
                        ) : (
                          <Icon name={f.image ? 'file-media' : 'file'} />
                        )}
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
                              onClick={() => void remove(f.key)}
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
                                    if (!r.success) setError(r.error.message)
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
        {cursor && (
          <div className="db-pager">
            <Button variant="secondary" style={{ height: 24 }} onClick={() => void more()}>
              Show more
            </Button>
          </div>
        )}
      </div>
    </div>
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
