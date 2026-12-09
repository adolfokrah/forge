import { useEffect } from 'react'
import { TitleBar } from '@renderer/components/layout/TitleBar'
import { StatusBar } from '@renderer/components/layout/StatusBar'
import { Onboarding } from '@renderer/pages/Onboarding'
import { Home } from '@renderer/pages/Home'
import { ProjectPage } from '@renderer/pages/Project'
import { useAgents } from '@renderer/stores/agents'
import { useProjects, subscribeProjectEvents } from '@renderer/stores/projects'
import { subscribeChatEvents } from '@renderer/stores/chat'
import { subscribeUsage } from '@renderer/stores/usage'
import { subscribeSetup, useSetup, setupComplete, wasOnboarded } from '@renderer/stores/setup'
import { subscribeGitHub, useGitHub } from '@renderer/stores/github'
import { useApplyTheme } from '@renderer/lib/theme'
import { ConnectDialog } from '@renderer/features/github/ConnectDialog'
import { CommandPalette } from '@renderer/features/palette/CommandPalette'
import { defaultAgent } from '@renderer/stores/agents'
import { useUi } from '@renderer/stores/ui'
import { Tooltips } from '@renderer/components/ui/Tooltips'

export default function App(): React.JSX.Element {
  useApplyTheme()
  const { page, go } = useUi()
  const detect = useAgents((s) => s.detect)
  const project = useProjects((s) => s.projects.find((p) => p.id === s.currentId))

  // On launch: check the Mac. If it was set up before and still is, go straight to Home.
  const agents = useAgents((s) => s.agents)
  const tools = useSetup((s) => s.tools)
  const checkTools = useSetup((s) => s.checkTools)
  const loadGitHub = useGitHub((s) => s.loadAccount)
  useEffect(() => {
    void detect()
    void checkTools()
    void loadGitHub()
  }, [detect, checkTools, loadGitHub])
  useEffect(() => {
    if (page === 'onboarding' && wasOnboarded() && setupComplete(tools, !!defaultAgent(agents)))
      go('home')
  }, [page, tools, agents, go])

  // Subscribe once; each returns its own cleanup (Strict Mode runs this twice in dev).
  useEffect(() => {
    const offs = [
      subscribeProjectEvents(),
      subscribeChatEvents(),
      subscribeUsage(),
      subscribeSetup(),
      subscribeGitHub()
    ]
    return () => offs.forEach((off) => off())
  }, [])

  const showProject = page === 'project' && project

  return (
    <div className="window">
      <Tooltips />
      {showProject ? (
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
