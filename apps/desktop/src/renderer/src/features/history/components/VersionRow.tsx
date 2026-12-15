import type { Version } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { timeAgo } from '@renderer/lib/format'
import { Item } from '@renderer/components/ui/item'

/**
 * A version in the timeline (frames split-history: .vr): a dot on a line joining it to
 * the next, its title and when. The current version's dot is brand; the picked one paper.
 */
export function VersionRow({
  version,
  picked,
  last,
  onSelect
}: {
  version: Version
  picked: boolean
  last: boolean
  onSelect: () => void
}): React.JSX.Element {
  return (
    <Item
      asChild
      aria-current={picked}
      data-pick={picked}
      className={cn(
        'relative mb-[2px] w-full flex-nowrap items-start gap-[10px] rounded-[8px] border-0 px-2 py-[9px] text-left hover:bg-ink-3/60 data-[pick=true]:bg-ink-3',
        !last &&
          "before:absolute before:top-6 before:-bottom-[11px] before:left-3 before:w-px before:bg-line before:content-['']"
      )}
      onClick={onSelect}
    >
      <button type="button">
        <span
          className={cn(
            'relative z-[1] mt-1 size-[9px] flex-none rounded-full border-[1.5px] border-text-faint bg-ink-2',
            version.current && 'border-brand bg-brand',
            picked && 'border-paper bg-paper'
          )}
        />
        <span className="min-w-0 flex-1">
          <b className="block text-[13.5px] leading-[1.35] font-medium [overflow-wrap:anywhere] text-paper">
            {version.title}
          </b>
          <small className="mt-[2px] block text-[12px] leading-[1.4] text-text-faint">
            {version.current ? `Now · ${timeAgo(version.date)}` : timeAgo(version.date)}
          </small>
        </span>
      </button>
    </Item>
  )
}
