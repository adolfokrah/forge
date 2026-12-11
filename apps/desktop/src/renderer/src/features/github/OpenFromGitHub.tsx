import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { COMPUTER } from '../../lib/osWords'
import { useOpenFromGitHub } from './hooks/useOpenFromGitHub'
import { RepoRow } from './components/RepoRow'

/** Pick one of the repositories Forge Desktop may use, copy it here and open it. */
export function OpenFromGitHub({
  onClose,
  onOpened
}: {
  onClose: () => void
  onOpened: (p: Project) => void
}): React.JSX.Element {
  const { repos, shown, query, picked, busy, error, ...actions } = useOpenFromGitHub(onOpened)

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
            onChange={(e) => actions.setQuery(e.target.value)}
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
              <RepoRow
                key={r.fullName}
                repo={r}
                isPicked={picked === r.fullName}
                onPick={() => actions.setPicked(r.fullName)}
                onOpen={() => void actions.open()}
              />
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
          <a className="link" style={{ fontSize: 12 }} onClick={actions.chooseRepos}>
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
          <Button disabled={!picked || busy} onClick={() => void actions.open()}>
            {busy && <Icon name="loading" spin size={14} />} Open project
          </Button>
        </div>
      </div>
    </div>
  )
}
