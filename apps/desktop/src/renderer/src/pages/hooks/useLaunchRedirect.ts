import { useEffect, useRef } from 'react'
import { setupComplete, wasOnboarded, wasToured } from '@renderer/stores/setup'
import { defaultAgent, useAgentList } from '@renderer/queries/agents'
import { useSetupTools } from '@renderer/queries/setup'
import { useGitHubAccount } from '@renderer/queries/github'
import { useProjectList } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

/**
 * At launch, skips Setup when this Mac was set up before and still is: the project open last
 * time opens again (Home when there was none, or it's gone), with the welcome tour on top for
 * anyone who hasn't finished it yet (e.g. set up before it existed).
 */
export function useLaunchRedirect(): void {
  const { page, go, setTourOpen } = useUi()
  // On launch: check the Mac (these queries load once and refresh on events). If it was
  // set up before and still is, go straight to Home.
  const { agents } = useAgentList()
  const { tools } = useSetupTools()
  useGitHubAccount()
  const { projects, loaded } = useProjectList()
  const lastId = useProjects((s) => s.currentId)
  const open = useProjects((s) => s.open)
  // Only at launch: opening Setup again later (from the palette) stays on Setup.
  const atLaunch = useRef(true)
  useEffect(() => {
    if (!atLaunch.current || !tools || !agents || !loaded) return
    atLaunch.current = false
    if (page === 'onboarding' && wasOnboarded() && setupComplete(tools, !!defaultAgent(agents))) {
      const last = lastId ? projects.find((p) => p.id === lastId) : undefined
      if (last) {
        open(last.id)
        go('project')
      } else {
        useProjects.setState({ currentId: null })
        go('home')
      }
      if (!wasToured()) setTourOpen(true)
    }
  }, [page, tools, agents, loaded, projects, lastId, open, go, setTourOpen])
}
