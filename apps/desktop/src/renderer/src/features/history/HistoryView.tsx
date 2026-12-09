import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import { useAppSettings } from '@renderer/queries/settings'
import type { Version, VersionFile } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { timeAgo } from '@renderer/lib/format'
import { parseDiff } from './diff'
import { useVersions } from '@renderer/queries/history'

const DIFF_CAP = 300

function DiffView({ text }: { text: string }): React.JSX.Element {
  const [all, setAll] = useState(false)
  const allRows = parseDiff(text)
  // Very long changes (like the installed-packages list) show the start, with a way to see all.
  const rows = all ? allRows : allRows.slice(0, DIFF_CAP)
  if (!rows.length) return <div className="hunk">No line changes (binary or renamed file).</div>
  return (
    <div className="diff">
      {rows.map((r, i) =>
        r.kind === 'hunk' ? (
          <div key={i} className="hunk">
            {r.text}
          </div>
        ) : (
          <div key={i} className={cn('ln', r.kind === 'add' && 'a', r.kind === 'del' && 'd')}>
            <span>{r.oldLine ?? ''}</span>
            <span>{r.newLine ?? ''}</span>
            <span>{r.kind === 'add' ? '+' : r.kind === 'del' ? '−' : ''}</span>
            <span>{r.text || ' '}</span>
          </div>
        )
      )}
      {!all && allRows.length > DIFF_CAP && (
        <button type="button" className="diff-more" onClick={() => setAll(true)}>
          Show all {allRows.length} lines
        </button>
      )}
    </div>
  )
}

function FileChange({
  projectId,
  hash,
  file
}: {
  projectId: string
  hash: string
  file: VersionFile
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  // Loaded the first time it's opened; a version's diff never changes.
  const diff =
    useQuery({
      queryKey: ['history', projectId, 'diff', hash, file.path],
      queryFn: async (): Promise<string> => {
        const res = await window.forge.history.diff(projectId, hash, file.path)
        return res.success ? res.data : res.error.message
      },
      enabled: open,
      staleTime: Infinity
    }).data ?? null

  const toggle = (): void => setOpen((o) => !o)

  return (
    <div className="ver-file">
      <button
        type="button"
        className="diff-head"
        onClick={() => void toggle()}
        aria-expanded={open}
      >
        <Icon name={open ? 'chevron-down' : 'chevron-right'} size={14} />
        <span className="ver-file-label">
          {file.status === 'added' ? 'Added' : file.status === 'removed' ? 'Removed' : 'Changed'}{' '}
          {file.label}
        </span>
        <span className="muted mono" style={{ fontSize: 11 }}>
          {file.path}
        </span>
        <span className="spacer" />
        {file.added > 0 && <span className="add mono">+{file.added}</span>}
        {file.removed > 0 && <span className="del mono">−{file.removed}</span>}
      </button>
      {open && diff !== null && <DiffView text={diff} />}
    </div>
  )
}

/** An old version running on its own preview server, shown over the History tab. */
function VersionPreview({
  projectId,
  version,
  onClose,
  onRestore
}: {
  projectId: string
  version: Version
  onClose: () => void
  onRestore: () => void
}): React.JSX.Element {
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    void window.forge.history.previewStart(projectId, version.hash).then((res) => {
      if (!alive) return
      if (!res.success) setError(res.error.message)
      else if (res.data.status.state === 'running') setUrl(res.data.status.url)
      else
        setError(
          res.data.status.state === 'failed'
            ? res.data.status.message
            : 'The preview did not start.'
        )
    })
    // Closing the preview (or leaving the tab) stops its server and removes the copy.
    return () => {
      alive = false
      void window.forge.history.previewStop(projectId, version.hash)
    }
  }, [projectId, version.hash])

  return (
    <div className="version-preview">
      <div className="version-preview-bar">
        <Icon name="eye" />
        <span>
          Previewing <b>version {version.number}</b> · {version.title}
        </span>
        <span className="spacer" />
        <span className="muted" style={{ fontSize: 12 }}>
          Your project is not changed
        </span>
        {!version.current && (
          <Button variant="secondary" onClick={onRestore}>
            <Icon name="discard" size={14} /> Restore this version
          </Button>
        )}
        <Button onClick={onClose}>
          <Icon name="close" size={14} /> Close preview
        </Button>
      </div>
      {url ? (
        <iframe className="site-frame" src={url} title={`Version ${version.number}`} />
      ) : (
        <div className="preview-empty">
          <div>
            {error ? (
              <>
                <Icon name="warning" className="warn" size={24} />
                {error}
              </>
            ) : (
              <>
                <Icon name="loading" spin size={24} />
                Starting version {version.number}…
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function HistoryView({ projectId }: { projectId: string }): React.JSX.Element {
  // Refreshed whenever a version is saved or restored (lib/query-events.ts).
  const versions = useVersions(projectId)
  // With "Save versions automatically" off (Settings), the person saves here.
  const { saveVersions } = useAppSettings()
  const client = useQueryClient()
  const saveNow = useMutation({
    mutationFn: () => unwrap(window.forge.history.save(projectId, 'Saved changes')),
    onSuccess: () => client.invalidateQueries({ queryKey: ['history', projectId] })
  })
  const [picked, setPicked] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewing, setPreviewing] = useState<Version | null>(null)
  // The picked version while it still exists, else the newest.
  const selected =
    picked && versions?.some((v) => v.hash === picked) ? picked : (versions?.[0]?.hash ?? null)
  const setSelected = (hash: string | null): void => {
    setPicked(hash)
    setConfirming(false)
    setError(null)
  }
  const files =
    useQuery({
      queryKey: ['history', projectId, 'files', selected],
      queryFn: async (): Promise<VersionFile[]> => {
        const res = await window.forge.history.files(projectId, selected!)
        return res.success ? res.data : []
      },
      enabled: !!selected,
      staleTime: Infinity
    }).data ?? null

  const version = versions?.find((v) => v.hash === selected) ?? null

  const restore = async (): Promise<void> => {
    if (!version) return
    setBusy(true)
    const res = await window.forge.history.restore(projectId, version.hash)
    setBusy(false)
    setConfirming(false)
    if (res.success) setSelected(res.data.hash)
    else setError(res.error.message)
  }

  if (versions && !versions.length) {
    return (
      <div className="preview-empty">
        <div>
          <Icon name="history" size={24} />
          No versions yet. Each change Forge makes is saved here.
        </div>
      </div>
    )
  }

  if (previewing) {
    return (
      <VersionPreview
        projectId={projectId}
        version={previewing}
        onClose={() => setPreviewing(null)}
        onRestore={() => {
          setSelected(previewing.hash)
          setPreviewing(null)
          setConfirming(true)
        }}
      />
    )
  }

  return (
    <div className="changes-split">
      <div className="cp-list">
        <div className="pane-head" style={{ height: 30 }}>
          <span className="section-label title">Versions</span>
          {saveVersions ? (
            <span className="muted" style={{ fontSize: 11 }}>
              Saved after every change
            </span>
          ) : (
            <Button
              variant="secondary"
              style={{ height: 22, marginLeft: 'auto' }}
              disabled={saveNow.isPending}
              title="Save what's changed as a new version"
              onClick={() => saveNow.mutate()}
            >
              {saveNow.isPending ? (
                <Icon name="loading" spin size={14} />
              ) : (
                <Icon name="save" size={14} />
              )}
              Save a version
            </Button>
          )}
        </div>
        {saveNow.data === false && (
          <p className="muted" style={{ padding: '4px 12px', fontSize: 12 }}>
            Nothing has changed since the last version.
          </p>
        )}
        {saveNow.error && <div className="msg-error">{saveNow.error.message}</div>}
        {(versions ?? []).map((v) => (
          <div
            key={v.hash}
            className={cn('cp', v.hash === selected && 'selected')}
            onClick={() => setSelected(v.hash)}
          >
            <div className="cp-top">
              <Icon
                name={v.current ? 'circle-filled' : 'circle-large-outline'}
                size={10}
                className={v.current ? 'text-accent' : ''}
              />
              <span className="cp-title">{v.title}</span>
              {v.current && <span className="current-tag">Current</span>}
            </div>
            <div className="cp-meta">
              <span>Version {v.number}</span>
              <span>{timeAgo(v.date)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="diff-wrap">
        {version && (
          <div className="ver">
            <div className="ver-head">
              <div style={{ minWidth: 0 }}>
                <div className="ver-title">
                  Version {version.number} · {version.title}
                </div>
                <div className="muted" style={{ fontSize: 12 }}>
                  {new Date(version.date).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                  })}
                </div>
              </div>
              <span className="spacer" />
              {!version.current && !confirming && (
                <Button variant="secondary" onClick={() => setPreviewing(version)}>
                  <Icon name="eye" size={14} /> Preview this version
                </Button>
              )}
              {!version.current &&
                (confirming ? (
                  <div className="restore-confirm">
                    <span>Go back to this version? Your current version stays in History.</span>
                    <Button variant="secondary" onClick={() => setConfirming(false)}>
                      Cancel
                    </Button>
                    <Button disabled={busy} onClick={() => void restore()}>
                      {busy ? (
                        <Icon name="loading" spin size={14} />
                      ) : (
                        <Icon name="discard" size={14} />
                      )}{' '}
                      Restore
                    </Button>
                  </div>
                ) : (
                  <Button variant="secondary" onClick={() => setConfirming(true)}>
                    <Icon name="discard" size={14} /> Restore
                  </Button>
                ))}
            </div>
            {error && (
              <div className="msg-error">
                <Icon name="error" size={14} />
                {error}
              </div>
            )}

            {version.summary && (
              <>
                <h4 className="ver-h">What changed</h4>
                <p className="ver-summary">{version.summary}</p>
              </>
            )}

            <h4 className="ver-h">Files</h4>
            {files === null ? (
              <div className="thinking">
                <Icon name="loading" spin /> Loading…
              </div>
            ) : files.length ? (
              <div className="ver-files">
                {files.map((f) => (
                  <FileChange key={f.path} projectId={projectId} hash={version.hash} file={f} />
                ))}
              </div>
            ) : (
              <p className="muted">No files changed in this version.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
