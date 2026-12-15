import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import type { AgentAccess } from '../hooks/useAgentAccess'
import { useAccessActions } from '../hooks/useAccessActions'
import { AgentSignInButton } from './AgentSignInButton'

// The ways to give an AI access: the person's own account, signed in through the
// program's own browser flow (Forge never sees the credentials), or their own API key.
// Usage is billed to their plan or key, never through Forge.

type Ready = Extract<AgentStatus, { installed: true }>

/** Account sign-in, or "Use an API key" with an inline key field. */
export function AccessActions({
  agent,
  access
}: {
  agent: Ready
  access: AgentAccess
}): React.JSX.Element {
  const {
    signInInTerminal,
    command,
    setCommand,
    open,
    setOpen,
    key,
    setKey,
    error,
    busy,
    submitKey,
    copyCommand
  } = useAccessActions(agent)

  const id = agent.id
  const signIn = (
    <AgentSignInButton
      agent={id}
      waiting={access.waiting}
      onSignIn={access.signIn}
      disabled={access.installing}
    />
  )
  // Antigravity signs in through Google in its own CLI; no API key.
  if (id === 'antigravity') return <div className="agent-actions access-actions">{signIn}</div>
  // DeepSeek signs in through its own Web UI in the browser; no key, no terminal login.
  if (id === 'deepseek') return <div className="agent-actions access-actions">{signIn}</div>

  if (open)
    return (
      <form className="agent-key" onSubmit={submitKey}>
        <input
          className="input"
          type="password"
          autoComplete="off"
          autoFocus
          aria-label={agent.id === 'claude' ? 'Anthropic API key' : 'OpenAI API key'}
          placeholder={agent.id === 'claude' ? 'sk-ant-…' : 'sk-…'}
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
        <Button type="submit" disabled={busy || key.trim().length < 20}>
          Save
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        {error && <small className="error-text">{error}</small>}
      </form>
    )

  return (
    <div className="agent-actions access-actions">
      {signIn}
      <Button
        variant="ghost"
        disabled={access.installing || access.waiting}
        onClick={() => setOpen(true)}
      >
        Use an API key
      </Button>
      {/* When the browser can't hand the sign-in back: the program's own login in a
          terminal, typed straight into Claude Code or Codex, never through Forge. */}
      <Button
        variant="ghost"
        disabled={access.installing}
        title="For when the browser sign-in doesn’t come back to Forge"
        onClick={() => void signInInTerminal(id).then(setCommand)}
      >
        Sign in in a terminal
      </Button>
      {command && (
        <div className="agent-command">
          <small className="muted">Forge couldn’t open a terminal. Run this in one:</small>
          <code>{command}</code>
          <Button variant="ghost" onClick={() => copyCommand(command)}>
            Copy
          </Button>
        </div>
      )}
    </div>
  )
}
