import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import type { GitHubRepo, Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { timeAgo } from '@renderer/lib/format'
import { COMPUTER } from '../../lib/osWords'

/** Pick one of the repositories Forge Desktop may use, copy it here and open it. */
export function OpenFromGitHub({
  onClose,
  onOpened
}: {
  onClose: () => void
  onOpened: (p: Project) => void
}): React.JSX.Element {
  const reposQ = useQuery({
    queryKey: ['github', 'repos'],
    queryFn: () => unwrap(window.forge.github.repos())
  })
  const repos: GitHubRepo[] | null = reposQ.data ?? null
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setError] = useState<string | null>(null)
  const error = actionError ?? reposQ.error?.message ?? null
  const load = (): void => void reposQ.refetch()

  const shown = (repos ?? []).filter((r) => r.fullName.toLowerCase().includes(query.toLowerCase()))

  const open = async (): Promise<void> => {
    if (!picked) return
    setBusy(true)
    setError(null)
    const res = await window.forge.github.clone(picked)
    setBusy(false)
    if (res.success) onOpened(res.data)
    else setError(res.error.message)
  }

  return (
    <div className="modal-overlay open">
      <div className="modal" role="dialog" aria-labelledby="gh-open-t">
        <div className="modal-head">
          <Icon name="github" size={20} />
          <h2 className="h2" id="gh-open-t">
            Open from GitHub
          </h2>
          <IconButton title="Close" onClick={onClose}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="modal-body">
          <input
            className="input"
            style={{ height: 28 }}
            autoFocus
            placeholder="Search your projects on GitHub"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="repo-list">
            {!repos && !error && (
              <div className="repo">
                <Icon name="loading" spin />
                <div>Loading…</div>
                <span />
              </div>
            )}
            {shown.map((r) => (
              <div
                key={r.fullName}
                className={cn('repo', picked === r.fullName && 'selected')}
                onClick={() => setPicked(r.fullName)}
                onDoubleClick={() => {
                  setPicked(r.fullName)
                  void open()
                }}
              >
                <Icon name="repo" />
                <div style={{ minWidth: 0 }}>
                  <div className="rn">{r.fullName}</div>
                  {r.description && <div className="rd">{r.description}</div>}
                </div>
                <div className="rm">
                  <span className="vis">{r.private ? 'Private' : 'Public'}</span>
                  {timeAgo(r.updatedAt)}
                </div>
              </div>
            ))}
            {repos && !shown.length && (
              <div className="repo">
                <Icon name="info" />
                <div>
                  {repos.length
                    ? 'No match.'
                    : 'Forge Desktop can’t see any of your repositories yet.'}
                </div>
                <span />
              </div>
            )}
          </div>
          <a
            className="link"
            style={{ fontSize: 12 }}
            onClick={() =>
              void window.forge.github.openInstall().then(() => setTimeout(load, 4000))
            }
          >
            <Icon name="settings-gear" size={12} /> Choose which repositories Forge can use
          </a>
          {error && <div className="msg-error">{error}</div>}
        </div>
        <div className="modal-foot">
          <span className="left">
            <Icon name="info" size={14} />
            Forge copies it to this {COMPUTER}, then the AI gets it running.
          </span>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!picked || busy} onClick={() => void open()}>
            {busy && <Icon name="loading" spin size={14} />} Open project
          </Button>
        </div>
      </div>
    </div>
  )
}
