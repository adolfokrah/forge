import { AppShell } from '@renderer/components/layout/AppShell'
import { SetupView } from '@renderer/features/setup/SetupView'
import { HomeView } from '@renderer/features/home/HomeView'
import { ProjectPage } from '@renderer/pages/Project'
import { ProjectsView } from '@renderer/features/projects/ProjectsView'
import { SettingsView } from '@renderer/features/settings/SettingsView'
import { useAppPage } from '@renderer/pages/hooks/useAppPage'
import { useLaunchRedirect } from '@renderer/pages/hooks/useLaunchRedirect'
import { useAppEventSubscriptions } from '@renderer/pages/hooks/useAppEventSubscriptions'
import { useApplyTheme } from '@renderer/hooks/useApplyTheme'
import { ConnectDialog } from '@renderer/features/github/ConnectDialog'
import { CommandPalette } from '@renderer/features/palette/CommandPalette'
import { TourDialog } from '@renderer/features/tour/TourDialog'
import { LinkChoiceDialog } from '@renderer/features/links/components/LinkChoiceDialog'
import { Tooltips } from '@renderer/components/ui/Tooltips'

/** The Forge window: Setup on its own, then the sidebar beside Home, a project or Settings. */
export default function App(): React.JSX.Element {
  useApplyTheme()
  const { page, project } = useAppPage()
  useLaunchRedirect()
  useAppEventSubscriptions()

  const showProject = page === 'project' && project

  return (
    <div className="fixed inset-0 flex flex-col">
      <Tooltips />
      {page === 'onboarding' ? (
        <section className="flex min-h-0 flex-1">
          <div className="app-drag window-drag-strip" />
          <SetupView />
        </section>
      ) : (
        <AppShell>
          {page === 'settings' ? (
            <SettingsView />
          ) : page === 'projects' ? (
            <ProjectsView />
          ) : showProject ? (
            <ProjectPage projectId={project.id} />
          ) : (
            <HomeView />
          )}
        </AppShell>
      )}
      <ConnectDialog />
      <CommandPalette />
      <TourDialog />
      <LinkChoiceDialog />
    </div>
  )
}
