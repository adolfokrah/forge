import type { Project } from '@shared/models'
import { Spinner } from '@renderer/components/ui/spinner'
import { PROJECT_SECTIONS } from '../../lib/settings-sections'
import { useProjectSettingsView } from '../../hooks/useProjectSettingsView'
import { PageHeader } from '../layout/PageHeader'
import { NotesPage } from './NotesPage'
import { PermissionsPage } from './PermissionsPage'
import { SecretsPage } from './SecretsPage'
import { SkillsPage } from './SkillsPage'

/** One of the open project's pages, once its settings are read. */
export function ProjectSection({
  project,
  id
}: {
  project: Project
  id: string
}): React.JSX.Element {
  const { settings, error } = useProjectSettingsView(project.id)
  if (!settings)
    return (
      <>
        <PageHeader title={PROJECT_SECTIONS.find((s) => s.id === id)?.title ?? ''} />
        {error ? (
          <p className="mt-2 text-[13.5px] text-destructive">{error}</p>
        ) : (
          <p className="mt-2 flex items-center gap-2 text-[13.5px] text-text-muted">
            <Spinner className="size-3.5" /> Loading…
          </p>
        )}
      </>
    )
  if (id === 'secrets') return <SecretsPage projectId={project.id} initial={settings.env} />
  if (id === 'skills') return <SkillsPage projectId={project.id} initial={settings.skills} />
  if (id === 'notes') return <NotesPage projectId={project.id} initial={settings.notes} />
  return (
    <PermissionsPage
      projectId={project.id}
      projectName={project.name}
      initial={settings.permissions}
    />
  )
}
