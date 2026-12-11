import { Icon } from '@renderer/components/ui/Icon'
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
      <div className="menu-label">Where should changes go?</div>
      <button
        type="button"
        className="menu-row"
        disabled={s.requiresReview}
        onClick={() => void choose('direct', thenUpload)}
      >
        <Icon name={s.mode === 'direct' && s.modeChosen ? 'check' : 'blank'} size={14} />
        <span className="menu-text">
          Straight to {s.branch}
          <small>
            {s.requiresReview
              ? `GitHub only accepts reviewed changes on ${s.branch}.`
              : 'Changes are on GitHub right away.'}
          </small>
        </span>
      </button>
      <button type="button" className="menu-row" onClick={() => void choose('review', thenUpload)}>
        <Icon name={s.mode === 'review' && s.modeChosen ? 'check' : 'blank'} size={14} />
        <span className="menu-text">
          Through a review
          <small>Opens a pull request. A teammate approves it before it reaches {s.branch}.</small>
        </span>
      </button>
    </>
  )
}
