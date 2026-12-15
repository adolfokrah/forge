import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useAddMcpForm, type AuthChoice } from '../hooks/useAddMcpForm'

const AUTH: { value: AuthChoice; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'bearer', label: 'Bearer token' },
  { value: 'api_key', label: 'API key' },
  { value: 'none', label: 'None' }
]

/** "Add MCP server": a name, the server's address and, under Advanced, how to sign in. */
export function AddMcpDialog({
  projectId,
  onClose
}: {
  projectId: string
  onClose: () => void
}): React.JSX.Element {
  const f = useAddMcpForm(projectId, onClose)
  const [advanced, setAdvanced] = useState(false)
  return createPortal(
    <div className="modal-overlay open" onClick={(e) => e.stopPropagation()}>
      <form
        className="modal"
        role="dialog"
        aria-labelledby="mcp-t"
        style={{ width: 460 }}
        onSubmit={(e) => {
          e.preventDefault()
          f.connect()
        }}
      >
        <div className="modal-head">
          <Icon name="plug" size={20} />
          <h2 className="h2" id="mcp-t">
            Add MCP server
          </h2>
          <IconButton title="Close" onClick={onClose}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="modal-body">
          <p className="muted" style={{ margin: 0 }}>
            Connect a remote MCP server. The AI can use its tools in this project.
          </p>
          <label className="field">
            <span>Name</span>
            <input
              className="input"
              autoFocus
              placeholder="My MCP"
              value={f.name}
              onChange={(e) => f.setName(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Server URL</span>
            <input
              className="input"
              placeholder="https://example.com/mcp"
              value={f.url}
              onChange={(e) => f.setUrl(e.target.value)}
            />
          </label>
          <details className="cx-group" open={advanced}>
            <summary
              onClick={(e) => {
                e.preventDefault()
                setAdvanced(!advanced)
              }}
            >
              <Icon name="chevron-right" />
              Advanced
            </summary>
            <div className="modal-body" style={{ padding: '10px 0 0' }}>
              <label className="field">
                <span>Authentication</span>
                <select value={f.auth} onChange={(e) => f.setAuth(e.target.value as AuthChoice)}>
                  {AUTH.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
                {f.auth === 'auto' && (
                  <small className="muted">
                    Forge signs in through the service in your browser if it asks.
                  </small>
                )}
              </label>
              {f.auth === 'api_key' && (
                <label className="field">
                  <span>API-key header name</span>
                  <input
                    className="input"
                    value={f.header}
                    onChange={(e) => f.setHeader(e.target.value)}
                  />
                </label>
              )}
              {(f.auth === 'bearer' || f.auth === 'api_key') && (
                <label className="field">
                  <span>{f.auth === 'bearer' ? 'Bearer token' : 'API key'}</span>
                  <input
                    className="input"
                    type="password"
                    value={f.secret}
                    onChange={(e) => f.setSecret(e.target.value)}
                  />
                  <small className="muted">Kept in your Keychain. The AI never sees it.</small>
                </label>
              )}
            </div>
          </details>
          {f.error && <div className="msg-error">{f.error}</div>}
        </div>
        <div className="modal-foot">
          {f.busy && (
            <span className="left">
              <Icon name="loading" spin /> Checking the server…
            </span>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!f.ready}>
            Connect
          </Button>
        </div>
      </form>
    </div>,
    document.body
  )
}
