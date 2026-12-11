import { useEffect, useRef } from 'react'
import { setupComplete, wasOnboarded } from '@renderer/stores/setup'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'
import { useSetupTools } from '@renderer/queries/setup'
import { useGitHubAccount } from '@renderer/queries/github'
import { useUi } from '@renderer/stores/ui'

/** At launch, skips Setup and opens Home when this Mac was set up before and still is. */
export function useLaunchRedirect(): void {
  const { page, go } = useUi()
  // On launch: check the Mac (these queries load once and refresh on events). If it was
  // set up before and still is, go straight to Home.
  const { agents } = useAgentList()
  const { tools } = useSetupTools()
  useGitHubAccount()
  // Only at launch: opening Setup again later (from the palette) stays on Setup.
  const atLaunch = useRef(true)
  useEffect(() => {
    if (!atLaunch.current || !tools || !agents) return
    atLaunch.current = false
    if (page === 'onboarding' && wasOnboarded() && setupComplete(tools, !!defaultAgent(agents)))
      go('home')
  }, [page, tools, agents, go])
}
