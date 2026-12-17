import { useState } from 'react'
import type { AgentId, AgentStatus, ApiKeyInfo } from '@shared/models'
import { useHarnessInfo } from '@renderer/hooks/useHarnessInfo'
import { useSetup } from '@renderer/stores/setup'

/** The alternative ways to give an AI access: a terminal login, or an API key. */
export function useAccessActions(agent: Extract<AgentStatus, { installed: true }>): {
  /** The API key it can bill instead of a plan, if any. */
  apiKey: ApiKeyInfo | null
  /** Its own login in a terminal is offered. */
  terminalSignIn: boolean
  signInInTerminal: (agent: AgentId) => Promise<string | null>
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
  const { setApiKey, signInInTerminal } = useSetup()
  const info = useHarnessInfo(agent.id)
  // Shown when Forge couldn't open a terminal: the program's own login, to run by hand.
  const [command, setCommand] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submitKey = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!info?.apiKey) return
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
    apiKey: info?.apiKey ?? null,
    terminalSignIn: !!info?.terminalSignIn,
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
