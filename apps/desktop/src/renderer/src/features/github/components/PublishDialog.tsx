import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { Popover } from '@renderer/components/ui/WorkbenchPopover'
import { cn } from '@renderer/lib/cn'
import { repoName } from '../lib/repo-name'
import { useGitHubPublish } from '../hooks/useGitHubPublish'
import { SECRET_UPLOAD_BLOCKED } from '@shared/constants'
import { FixWithForgeButton } from '@renderer/components/FixWithForgeButton'

/** Save to GitHub: a copy of the project in a new repository, with all its versions. */
export function PublishDialog({
  projectId,
  anchor,
  onClose
}: {
  projectId: string
  anchor: HTMLElement | null
  onClose: () => void
}): React.JSX.Element {
  const { owners, owner, setOwner, name, setName, isPrivate, setPrivate, busy, error, save } =
    useGitHubPublish(projectId, onClose)

  return (
    <Popover anchor={anchor} onClose={onClose} busy={busy} label="Save to GitHub" width={400}>
      <div className="modal-head">
        <Icon name="github" size={20} />
        <h2 className="h2" id="gh-publish-t">
          Save to GitHub
        </h2>
        <IconButton title="Close" onClick={onClose}>
          <Icon name="close" />
        </IconButton>
      </div>
      <div className="modal-body">
        <p className="muted" style={{ margin: 0 }}>
          Saves a copy of this project to GitHub with all its versions. Handy as a backup or to
          share with a developer.
        </p>
        <div className="field">
          <label htmlFor="gh-name">Name on GitHub</label>
          <div className="field-row">
            <select
              className="input"
              aria-label="Owner"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
            >
              {owners.map((o) => (
                <option key={o.login} value={o.login}>
                  {o.login}
                  {o.kind === 'org' ? ' (organization)' : ''}
                </option>
              ))}
            </select>
            <input
              id="gh-name"
              className="input"
              value={name}
              onChange={(e) => setName(repoName(e.target.value))}
            />
          </div>
        </div>
        <div className="field">
          <label>Who can see it</label>
          <label className={cn('radio-card', isPrivate && 'on')}>
            <input
              type="radio"
              name="gh-vis"
              checked={isPrivate}
              onChange={() => setPrivate(true)}
            />
            <Icon name="lock" />
            <span>
              Private<small>Only you and people you invite.</small>
            </span>
          </label>
          <label className={cn('radio-card', !isPrivate && 'on')}>
            <input
              type="radio"
              name="gh-vis"
              checked={!isPrivate}
              onChange={() => setPrivate(false)}
            />
            <Icon name="globe" />
            <span>
              Public<small>Anyone on the internet can see the code.</small>
            </span>
          </label>
        </div>
        <div className="callout" style={{ borderLeftColor: 'var(--success)' }}>
          <Icon name="shield" className="ok" />
          <div>
            Secrets &amp; keys and attachments are never uploaded. Forge checks before every upload.
          </div>
        </div>
        {error && <div className="msg-error">{error}</div>}
        {error?.startsWith(SECRET_UPLOAD_BLOCKED) && (
          <FixWithForgeButton
            projectId={projectId}
            problem={`${error} Move it into Secrets & keys (.env.local) and use it from there.`}
            onAsked={onClose}
          />
        )}
      </div>
      <div className="modal-foot">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy || !owner || !name} onClick={() => void save()}>
          {busy ? <Icon name="loading" spin size={14} /> : <Icon name="cloud-upload" size={14} />}{' '}
          Save to GitHub
        </Button>
      </div>
    </Popover>
  )
}
