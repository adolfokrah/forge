import { useState } from 'react'
import type { AgentId, AgentStatus } from '@shared/models'
import { useSetup } from '@renderer/stores/setup'

/** Giving an AI access: account sign-in, a terminal sign-in, or an API key typed inline. */
export function useAccessActions(agent: Extract<AgentStatus, { installed: true }>): {
  signIn: (agent: AgentId) => Promise<void>
  signInInTerminal: (agent: 'claude' | 'codex') => Promise<string | null>
  command: string | null
  setCommand: (command: string | null) => void
  open: boolean
  setOpen: (open: boolean) => void
  key: string
  setKey: (key: string) => void
  error: string | null
  busy: boolean
  submitKey: (e: React.FormEvent) => void
  copyCommand: (command: string) => void
} {
  const { setApiKey, signIn, signInInTerminal } = useSetup()
  // Shown when Forge couldn't open a terminal: the program's own login, to run by hand.
  const [command, setCommand] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submitKey = (e: React.FormEvent): void => {
    e.preventDefault()
    if (agent.id === 'deepseek' || agent.id === 'antigravity') return
    setBusy(true)
    void setApiKey(agent.id, key.trim()).then((msg) => {
      setBusy(false)
      setError(msg)
      if (!msg) {
        setKey('')
        setOpen(false)
      }
    })
  }

  const copyCommand = (command: string): void =>
    void navigator.clipboard.writeText(command).catch(() => {})

  return {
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
  }
}
