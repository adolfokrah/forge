import { Icon } from '@renderer/components/ui/Icon'
import { DropdownMenuItem } from '@renderer/components/ui/dropdown-menu'
import type { ConnectedSync } from '../types'

/** "Where should changes go?": straight to the branch, or through a review. */
export function UploadModeOptions({
  s,
  thenUpload,
  choose
}: {
  s: ConnectedSync
  /** The first upload asks first, then uploads. */
  thenUpload: boolean
  choose: (mode: 'direct' | 'review', thenUpload: boolean) => Promise<void>
}): React.JSX.Element {
  return (
    <>
      <DropdownMenuItem
        className="items-start gap-[10px] px-2 py-[7px]"
        disabled={s.requiresReview}
        onSelect={() => void choose('direct', thenUpload)}
      >
        <Icon
          name={s.mode === 'direct' && s.modeChosen ? 'check' : 'blank'}
          className="mt-[2px] size-[14px] text-paper"
        />
        <span className="min-w-0 flex-1">
          <b className="block text-[14px] font-medium">Straight to {s.branch}</b>
          <small className="block text-[12.5px] leading-[1.45] text-text-faint">
            {s.requiresReview
              ? `GitHub only accepts reviewed changes on ${s.branch}.`
              : 'Changes are on GitHub right away.'}
          </small>
        </span>
      </DropdownMenuItem>
      <DropdownMenuItem
        className="items-start gap-[10px] px-2 py-[7px]"
        onSelect={() => void choose('review', thenUpload)}
      >
        <Icon
          name={s.mode === 'review' && s.modeChosen ? 'check' : 'blank'}
          className="mt-[2px] size-[14px] text-paper"
        />
        <span className="min-w-0 flex-1">
          <b className="block text-[14px] font-medium">Through a review</b>
          <small className="block text-[12.5px] leading-[1.45] text-text-faint">
            Opens a pull request. A teammate approves it before it reaches {s.branch}.
          </small>
        </span>
      </DropdownMenuItem>
    </>
  )
}
