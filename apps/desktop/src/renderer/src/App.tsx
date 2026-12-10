import { useEffect, useRef } from 'react'
import { TitleBar } from '@renderer/components/layout/TitleBar'
import { StatusBar } from '@renderer/components/layout/StatusBar'
import { Onboarding } from '@renderer/pages/Onboarding'
import { Home } from '@renderer/pages/Home'
import { ProjectPage } from '@renderer/pages/Project'
import { SettingsPage } from '@renderer/pages/Settings'
import { subscribeProjectEvents } from '@renderer/stores/projects'
import { subscribeChatEvents } from '@renderer/stores/chat'
import { subscribeSetup, setupComplete, wasOnboarded } from '@renderer/stores/setup'
import { subscribeGitHub } from '@renderer/stores/github'
import { useAgentList, defaultAgent } from '@renderer/queries/agents'
import { useCurrentProject } from '@renderer/queries/projects'
import { useSetupTools } from '@renderer/queries/setup'
import { useGitHubAccount } from '@renderer/queries/github'
import { useQueryEvents } from '@renderer/lib/query-events'
import { useApplyTheme } from '@renderer/lib/theme'
import { ConnectDialog } from '@renderer/features/github/ConnectDialog'
import { CommandPalette } from '@renderer/features/palette/CommandPalette'
import { useUi } from '@renderer/stores/ui'
import { Tooltips } from '@renderer/components/ui/Tooltips'

export default function App(): React.JSX.Element {
  useApplyTheme()
  const { page, go, closeAppSettings } = useUi()
  const project = useCurrentProject()

  // On launch: check the Mac (these queries load once and refresh on events). If it was
  // set up before and still is, go straight to Home.
  const { agents } = useAgentList()
  const { tools } = useSetupTools()
  useGitHubAccount()
  useQueryEvents()
  // Only at launch: opening Setup again later (from the palette) stays on Setup.
  const atLaunch = useRef(true)
  useEffect(() => {
    if (!atLaunch.current || !tools || !agents) return
    atLaunch.current = false
    if (page === 'onboarding' && wasOnboarded() && setupComplete(tools, !!defaultAgent(agents)))
      go('home')
  }, [page, tools, agents, go])

  // Subscribe once; each returns its own cleanup (Strict Mode runs this twice in dev).
  useEffect(() => {
    const offs = [
      subscribeProjectEvents(),
      subscribeChatEvents(),
      subscribeSetup(),
      subscribeGitHub()
    ]
    return () => offs.forEach((off) => off())
  }, [])

  const showProject = page === 'project' && project

  return (
    <div className="window">
      <Tooltips />
      {page === 'settings' ? (
        <TitleBar crumb="Settings" title="Settings" onBack={closeAppSettings} />
      ) : showProject ? (
        <TitleBar
          crumb="Projects"
          title={project.name}
          project={project}
          onBack={() => go('home')}
          inProject
        />
      ) : (
        <TitleBar crumb={page === 'onboarding' ? 'Setup' : 'Home'} title="Forge" />
      )}
      <section className="screen active">
        {page === 'onboarding' ? (
          <Onboarding />
        ) : page === 'settings' ? (
          <SettingsPage />
        ) : showProject ? (
          <ProjectPage projectId={project.id} />
        ) : (
          <Home />
        )}
      </section>
      <StatusBar />
      <ConnectDialog />
      <CommandPalette />
    </div>
  )
}
