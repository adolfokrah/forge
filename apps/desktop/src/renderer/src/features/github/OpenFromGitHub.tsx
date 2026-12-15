import type { GitHubRepo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useOpenFromGitHub } from './hooks/useOpenFromGitHub'
import { RepoRow } from './components/RepoRow'

/** Choose one of the repositories Forge Desktop may use; it's added when you send a prompt. */
export function OpenFromGitHub({
  onClose,
  onPick
}: {
  onClose: () => void
  onPick: (repo: GitHubRepo) => void
}): React.JSX.Element {
  const { repos, shown, query, picked, error, ...actions } = useOpenFromGitHub()
  const chosen = repos?.find((r) => r.fullName === picked) ?? null

  return (
    <div className="modal-overlay open">
      <div className="modal" role="dialog" aria-labelledby="gh-open-t">
        <div className="modal-head">
          <Icon name="github" size={20} />
          <h2 className="h2" id="gh-open-t">
            Choose a repository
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
                onOpen={() => onPick(r)}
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
            Forge copies it when you send your first prompt.
          </span>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!chosen} onClick={() => chosen && onPick(chosen)}>
            Use this repository
          </Button>
        </div>
      </div>
    </div>
  )
}
