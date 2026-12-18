import { useEffect, useState } from 'react'
import type { TerminalSession } from '@shared/models'
import { closeTerminal, onSignInTerminal } from '@renderer/queries/terminal'

/** An AI's sign-in running in Forge's own terminal: the one showing, and closing it. */
export function useSignInTerminal(): {
  session: TerminalSession | null
  close: () => void
} {
  const [session, setSession] = useState<TerminalSession | null>(null)
  useEffect(
    () =>
      onSignInTerminal((next) =>
        setSession((prev) => {
          // A new sign-in replaces one still showing: the old one stops.
          if (prev && prev.id !== next.id) void closeTerminal(prev.id)
          return next
        })
      ),
    []
  )
  return {
    session,
    close: () => {
      if (session) void closeTerminal(session.id)
      setSession(null)
    }
  }
}
