import { TitleBar } from '@renderer/components/layout/TitleBar'
import { StatusBar } from '@renderer/components/layout/StatusBar'
import { Onboarding } from '@renderer/pages/Onboarding'
import { Home } from '@renderer/pages/Home'
import { ProjectPage } from '@renderer/pages/Project'
import { SettingsPage } from '@renderer/pages/Settings'
import { useAppPage } from '@renderer/pages/hooks/useAppPage'
import { useLaunchRedirect } from '@renderer/pages/hooks/useLaunchRedirect'
import { useAppEventSubscriptions } from '@renderer/pages/hooks/useAppEventSubscriptions'
import { useApplyTheme } from '@renderer/hooks/useApplyTheme'
import { ConnectDialog } from '@renderer/features/github/ConnectDialog'
import { CommandPalette } from '@renderer/features/palette/CommandPalette'
import { TourDialog } from '@renderer/features/tour/TourDialog'
import { LinkChoiceDialog } from '@renderer/features/links/components/LinkChoiceDialog'
import { Tooltips } from '@renderer/components/ui/Tooltips'

/** The Forge window: title bar, the current page and the status bar. */
export default function App(): React.JSX.Element {
  useApplyTheme()
  const { page, go, closeAppSettings, project } = useAppPage()
  useLaunchRedirect()
  useAppEventSubscriptions()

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
      <TourDialog />
      <LinkChoiceDialog />
    </div>
  )
}
