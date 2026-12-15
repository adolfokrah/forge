import type { Dispatch, SetStateAction } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { changes, updates } from '../lib/sync-text'
import type { ConnectedSync, GitHubMenuKind } from '../types'

/** The one thing to do next with GitHub, in plain words. */
export function GitHubNextAction({
  s,
  busy,
  pending,
  getUpdates,
  upload,
  setMenu,
  openUrl
}: {
  s: ConnectedSync
  busy: boolean
  pending: number
  getUpdates: () => Promise<void>
  upload: () => Promise<void> | void
  setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>>
  openUrl: (url: string) => Promise<unknown>
}): React.JSX.Element {
  let action: React.JSX.Element
  if (busy)
    action = (
      <Button variant="secondary" style={{ height: 24 }} disabled>
        <Icon name="loading" spin size={14} /> Working…
      </Button>
    )
  else if (s.behind > 0)
    action = (
      <Button
        style={{ height: 24 }}
        onClick={() => void getUpdates()}
        title="Bring in changes made on GitHub"
      >
        <Icon name="cloud-download" size={14} /> Get {updates(s.behind)}
      </Button>
    )
  else if (pending > 0)
    action = (
      <Button
        style={{ height: 24 }}
        onClick={() => (s.modeChosen ? void upload() : setMenu('choose'))}
        title={
          s.mode === 'direct' ? `Upload to ${s.branch} on GitHub` : 'Send for review on GitHub'
        }
      >
        <Icon name={s.mode === 'review' ? 'git-pull-request' : 'cloud-upload'} size={14} />
        {s.mode === 'review'
          ? s.review
            ? `Add ${changes(pending)} to review #${s.review.number}`
            : `Send ${changes(pending)} for review`
          : `Upload ${changes(pending)}`}
      </Button>
    )
  else if (s.review)
    action = (
      <Button
        variant="secondary"
        style={{ height: 24 }}
        onClick={() => void openUrl(s.review!.url)}
        title="Waiting for a teammate to approve it on GitHub"
      >
        <Icon name="git-pull-request" size={14} /> In review #{s.review.number}
      </Button>
    )
  else
    action = (
      <span className="gh-saved" title={`Everything is on GitHub (${s.branch})`}>
        <Icon name="pass-filled" className="ok" size={14} /> Saved on GitHub
      </span>
    )
  return action
}
