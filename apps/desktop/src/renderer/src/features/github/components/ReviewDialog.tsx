import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { timeAgo } from '@renderer/lib/format'
import { useReviewRequest } from '../hooks/useReviewRequest'

/** Sends the newest versions to GitHub as a pull request, and lists earlier reviews. */
export function ReviewDialog({
  projectId,
  onClose
}: {
  projectId: string
  onClose: () => void
}): React.JSX.Element {
  const { title, setTitle, note, setNote, busy, error, done, list, sendIt, openUrl } =
    useReviewRequest(projectId)

  return (
    <div className="modal-overlay open">
      <div className="modal" role="dialog" aria-labelledby="gh-review-t">
        <div className="modal-head">
          <Icon name="git-pull-request" size={20} />
          <h2 className="h2" id="gh-review-t">
            Send for review
          </h2>
          <IconButton title="Close" onClick={onClose}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="modal-body">
          {done ? (
            <div className="callout" style={{ borderLeftColor: 'var(--success)' }}>
              <Icon name="pass-filled" className="ok" />
              <div>
                Sent. Your teammate can review it on GitHub.{' '}
                <a className="link" onClick={() => void openUrl(done.url)}>
                  Open review #{done.number}
                </a>
              </div>
            </div>
          ) : (
            <>
              <p className="muted" style={{ margin: 0 }}>
                Sends your newest versions to GitHub as a pull request, so a teammate can check them
                before they go live.
              </p>
              <label className="field">
                <span>What changed</span>
                <input
                  className="input"
                  value={title}
                  placeholder="New pricing section"
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Note for the reviewer (optional)</span>
                <textarea
                  className="input"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
            </>
          )}
          {error && <div className="msg-error">{error}</div>}
          {list.length > 0 && (
            <div className="field">
              <label>Earlier reviews</label>
              <div className="adds">
                {list.slice(0, 5).map((r) => (
                  <div key={r.number}>
                    <Icon
                      name={
                        r.state === 'merged'
                          ? 'git-merge'
                          : r.state === 'open'
                            ? 'git-pull-request'
                            : 'git-pull-request-closed'
                      }
                    />
                    <span>
                      <a className="link" onClick={() => void openUrl(r.url)}>
                        #{r.number} {r.title}
                      </a>{' '}
                      <span className="muted">
                        · {r.state === 'merged' ? 'accepted' : r.state} · {timeAgo(r.updatedAt)}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" onClick={onClose}>
            {done ? 'Done' : 'Cancel'}
          </Button>
          {!done && (
            <Button disabled={busy || !title.trim()} onClick={() => void sendIt()}>
              {busy ? (
                <Icon name="loading" spin size={14} />
              ) : (
                <Icon name="git-pull-request" size={14} />
              )}{' '}
              Send for review
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
