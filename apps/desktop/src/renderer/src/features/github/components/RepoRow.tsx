import type { GitHubRepo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { timeAgo } from '@renderer/lib/format'

/** One repository in the "Open from GitHub" list; click picks it, double-click opens it. */
export function RepoRow({
  repo: r,
  isPicked,
  onPick,
  onOpen
}: {
  repo: GitHubRepo
  isPicked: boolean
  onPick: () => void
  onOpen: () => void
}): React.JSX.Element {
  return (
    <div
      className={cn('repo', isPicked && 'selected')}
      onClick={onPick}
      onDoubleClick={() => {
        onPick()
        onOpen()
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
  )
}
