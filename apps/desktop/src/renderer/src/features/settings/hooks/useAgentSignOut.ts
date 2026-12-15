import { useState } from 'react'
import type { AgentStatus } from '@shared/models'
import { useSetup } from '@renderer/stores/setup'

/** Signing an AI out, with why it failed; Forge looks for the AIs again after. */
export function useAgentSignOut(
  agent: AgentStatus,
  onDone: () => void
): { signingOut: boolean; signOutError: string | null; signOutNow: () => Promise<void> } {
  const signOut = useSetup((s) => s.signOut)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const signOutNow = async (): Promise<void> => {
    setSigningOut(true)
    setSignOutError(null)
    try {
      // Never leave the button spinning if the main process can't answer.
      const timeout = new Promise<string>((resolve) =>
        setTimeout(() => resolve('Sign-out timed out. Restart Forge and try again.'), 12_000)
      )
      setSignOutError(await Promise.race([signOut(agent.id), timeout]))
    } catch (e) {
      setSignOutError((e as Error).message)
    } finally {
      setSigningOut(false)
      onDone()
    }
  }
  return { signingOut, signOutError, signOutNow }
}
