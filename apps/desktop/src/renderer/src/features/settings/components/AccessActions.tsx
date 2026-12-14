import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/Button'
import { useAccessActions } from '../hooks/useAccessActions'

// The ways to give Forge's Claude Code and Codex access: the person's own account,
// signed in through the program's own browser flow (Forge never sees the credentials),
// or their own API key. Usage is billed to their plan or key, never through Forge.

type Ready = Extract<AgentStatus, { installed: true }>

/** Account sign-in, or "Use an API key" with an inline key field. */
export function AccessActions({
  agent,
  disabled,
  waiting
}: {
  agent: Ready
  disabled?: boolean
  /** A sign-in is under way: the terminal option stays available to finish it another way. */
  waiting?: boolean
}): React.JSX.Element {
  const {
    signIn,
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
  // Antigravity signs in through Google in its own CLI; no API key.
  if (id === 'antigravity')
    return (
      <div className="agent-actions access-actions">
        <Button
          variant="secondary"
          disabled={disabled || waiting}
          onClick={() => void signIn('antigravity')}
        >
          Sign in with Google
        </Button>
      </div>
    )
  // DeepSeek signs in through its own Web UI in the browser; no key, no terminal login.
  if (id === 'deepseek')
    return (
      <div className="agent-actions access-actions">
        <Button
          variant="secondary"
          disabled={disabled || waiting}
          onClick={() => void signIn('deepseek')}
        >
          Sign in with DeepSeek
        </Button>
      </div>
    )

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
      <Button variant="secondary" disabled={disabled || waiting} onClick={() => void signIn(id)}>
        {agent.id === 'claude' ? 'Sign in with your Claude account' : 'Sign in with ChatGPT'}
      </Button>
      <Button variant="ghost" disabled={disabled || waiting} onClick={() => setOpen(true)}>
        Use an API key
      </Button>
      {/* When the browser can't hand the sign-in back: the program's own login in a
          terminal, typed straight into Claude Code or Codex, never through Forge. */}
      <Button
        variant="ghost"
        disabled={disabled}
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
