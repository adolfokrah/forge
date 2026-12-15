import type { GitHubRepo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Badge } from '@renderer/components/ui/badge'
import { Item } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import { LIST_ROW, ROW_NOTE } from '@renderer/lib/dialog-classes'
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
    <Item
      asChild
      className={cn(LIST_ROW, 'w-full text-left hover:bg-ink-3', isPicked && 'bg-ink-3')}
    >
      <button
        type="button"
        aria-pressed={isPicked}
        onClick={onPick}
        onDoubleClick={() => {
          onPick()
          onOpen()
        }}
      >
        <Icon name="repo" className="size-3.5 flex-none text-text-faint" />
        <span className="min-w-0 flex-1">
          <span className="block truncate">{r.fullName}</span>
          {r.description && <small className={cn(ROW_NOTE, 'truncate')}>{r.description}</small>}
        </span>
        <span className="flex flex-none items-center gap-2 text-[11.5px] text-text-faint">
          <Badge variant="outline" className="bg-ink">
            {r.private ? 'Private' : 'Public'}
          </Badge>
          {timeAgo(r.updatedAt)}
        </span>
      </button>
    </Item>
  )
}
