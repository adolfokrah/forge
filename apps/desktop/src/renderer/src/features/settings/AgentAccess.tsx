import { useState } from 'react'
import type { AgentStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/Button'
import { useSetup } from '@renderer/stores/setup'

// The ways to give Forge's Claude Code and Codex access: the person's own account,
// signed in through the program's own browser flow (Forge never sees the credentials),
// or their own API key. Usage is billed to their plan or key, never through Forge.

type Ready = Extract<AgentStatus, { installed: true }>

/** Account sign-in, or "Use an API key" with an inline key field. */
export function AccessActions({
  agent,
  disabled
}: {
  agent: Ready
  disabled?: boolean
}): React.JSX.Element {
  const { setApiKey, signIn } = useSetup()
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (open)
    return (
      <form
        className="agent-key"
        onSubmit={(e) => {
          e.preventDefault()
          setBusy(true)
          void setApiKey(agent.id, key.trim()).then((msg) => {
            setBusy(false)
            setError(msg)
            if (!msg) {
              setKey('')
              setOpen(false)
            }
          })
        }}
      >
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
    <div className="agent-actions">
      <Button variant="secondary" disabled={disabled} onClick={() => void signIn(agent.id)}>
        {agent.id === 'claude' ? 'Sign in with your Claude account' : 'Sign in with ChatGPT'}
      </Button>
      <Button variant="ghost" disabled={disabled} onClick={() => setOpen(true)}>
        Use an API key
      </Button>
    </div>
  )
}

/** "Remove key" for a key added in Forge. */
export function RemoveKey({ agent }: { agent: Ready }): React.JSX.Element | null {
  const { setApiKey } = useSetup()
  if (!agent.apiKey) return null
  return (
    <Button variant="ghost" onClick={() => void setApiKey(agent.id, null)}>
      {agent.id === 'codex' ? 'Sign out' : 'Remove key'}
    </Button>
  )
}
