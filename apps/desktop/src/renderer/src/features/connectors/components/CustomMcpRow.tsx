import type { CustomMcp } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'

/** One custom MCP server in the side list: its address, tools and what it needs. */
export function CustomMcpRow({
  s,
  busy,
  onSignIn,
  onRemove
}: {
  s: CustomMcp
  busy: boolean
  onSignIn: () => void
  onRemove: () => void
}): React.JSX.Element {
  return (
    <div className="cx-row" title={s.url}>
      <span className="pmark cx-mark">
        <Icon name="plug" />
      </span>
      <div className="cx-row-text">
        <div className="cx-row-top">
          <b>{s.name}</b>
          {s.connected ? (
            <span title="Connected">
              <Icon name="pass-filled" className="ok" />
            </span>
          ) : (
            <span title="Sign in again">
              <Icon name="warning" className="warn" />
            </span>
          )}
        </div>
        <div className="cx-row-desc">{new URL(s.url).host}</div>
        <div className="cx-row-pub">
          <span>
            {s.tools.length} {s.tools.length === 1 ? 'tool' : 'tools'}
          </span>
          <span>
            {!s.connected && (
              <IconButton title="Sign in again" disabled={busy} onClick={onSignIn}>
                <Icon name="sign-in" />
              </IconButton>
            )}
            <IconButton title="Remove" disabled={busy} onClick={onRemove}>
              <Icon name="trash" />
            </IconButton>
          </span>
        </div>
      </div>
    </div>
  )
}
