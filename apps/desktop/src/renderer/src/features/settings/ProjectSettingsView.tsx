import { Icon } from '@renderer/components/ui/Icon'
import { Notes } from './components/Notes'
import { Permissions } from './components/Permissions'
import { Secrets } from './components/Secrets'
import { Skills } from './components/Skills'
import { useProjectSettingsView } from './hooks/useProjectSettingsView'

/** This project's settings, shown in the Settings screen's "this project" tab. */
export function ProjectSettingsView({
  projectId,
  shown
}: {
  projectId: string
  /** Section ids to show (the search box's matches). */
  shown: string[]
}): React.JSX.Element {
  const { settings, error, on } = useProjectSettingsView(projectId, shown)

  return (
    <div className="project-settings">
      {error && <div className="msg-error">{error}</div>}
      {!settings && !error && (
        <div className="thinking">
          <Icon name="loading" spin /> Loading…
        </div>
      )}
      {settings && (
        <>
          {on('secrets') && (
            <div data-section="secrets">
              <Secrets projectId={projectId} initial={settings.env} />
            </div>
          )}
          {on('skills') && (
            <div data-section="skills">
              <Skills projectId={projectId} initial={settings.skills} />
            </div>
          )}
          {on('notes') && (
            <div data-section="notes">
              <Notes projectId={projectId} initial={settings.notes} />
            </div>
          )}
          {on('permissions') && (
            <div data-section="permissions">
              <Permissions projectId={projectId} initial={settings.permissions} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
