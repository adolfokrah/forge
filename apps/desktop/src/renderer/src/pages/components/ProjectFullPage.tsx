import { ConnectorsView } from '@renderer/features/connectors/ConnectorsView'
import { NeonView } from '@renderer/features/neon/NeonView'
import type { ProjectPage } from '../lib/project-tabs'

/** A project page opened from the sidebar (Connectors, Neon): the whole width, no chat. */
export function ProjectFullPage({
  projectId,
  page,
  connectorFocus
}: {
  projectId: string
  page: ProjectPage
  connectorFocus: string | null
}): React.JSX.Element {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-ink">
      {page === 'connectors' ? (
        <ConnectorsView
          key={connectorFocus ?? 'all'}
          projectId={projectId}
          focus={connectorFocus}
        />
      ) : (
        <NeonView projectId={projectId} />
      )}
    </div>
  )
}
