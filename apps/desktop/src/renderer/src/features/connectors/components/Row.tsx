import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { Mark } from './Mark'

/** One row in the side list, like the VS Code Extensions view. */
export function Row({
  c,
  selected,
  onOpen,
  onAdd
}: {
  c: ConnectorInfo
  selected: boolean
  onOpen: () => void
  onAdd: () => void
}): React.JSX.Element {
  const needsSetup =
    c.added &&
    ((((!!c.account && !c.account.optional) || c.oauth) && !c.accountConnected) ||
      c.secretsMissing.length > 0)
  return (
    <div className={cn('cx-row', selected && 'selected')} onClick={onOpen}>
      <Mark c={c} />
      <div className="cx-row-text">
        <div className="cx-row-top">
          <b>{c.name}</b>
          {c.added &&
            (needsSetup ? (
              <span title="Needs setting up">
                <Icon name="warning" className="warn" />
              </span>
            ) : (
              <span title="In this project">
                <Icon name="pass-filled" className="ok" />
              </span>
            ))}
        </div>
        <div className="cx-row-desc">{c.tagline}</div>
        <div className="cx-row-pub">
          <span>{c.publisher}</span>
          {!c.added && (
            <button
              type="button"
              className="btn"
              style={{ height: 18, padding: '0 6px', fontSize: 11 }}
              onClick={(e) => {
                e.stopPropagation()
                onAdd()
              }}
            >
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
