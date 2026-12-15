import { useEffect, useState } from 'react'
import type { AgentStatus } from '@shared/models'
import { useAgentAccess, type AgentAccess } from '@renderer/features/agents/hooks/useAgentAccess'

/**
 * One AI helper on the Setup page. Its button reads "Sign in with …" even before the AI is
 * downloaded: clicking it downloads the AI, then starts its sign-in once it is there.
 */
export function useSetupAgent(agent: AgentStatus): {
  access: AgentAccess
  busy: boolean
  signInOrSetUp: () => void
} {
  const access = useAgentAccess(agent)
  const [signInWhenReady, setSignInWhenReady] = useState(false)
  const { needsSignIn, signIn } = access

  useEffect(() => {
    if (!signInWhenReady || !agent.installed) return
    const t = setTimeout(() => {
      setSignInWhenReady(false)
      if (needsSignIn) signIn()
    }, 0)
    return () => clearTimeout(t)
  }, [signInWhenReady, agent.installed, needsSignIn, signIn])

  return {
    access,
    busy: access.installing || access.waiting,
    signInOrSetUp: () => {
      if (agent.installed) return signIn()
      setSignInWhenReady(true)
      access.setUp()
    }
  }
}
