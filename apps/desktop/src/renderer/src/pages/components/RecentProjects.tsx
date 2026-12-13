import { useRecentProjects } from '../hooks/useRecentProjects'
import { RecentProjectRow } from './RecentProjectRow'

/** Home's Recent list. */
export function RecentProjects({
  openProject
}: {
  openProject: (id: string) => void
}): React.JSX.Element {
  const { projects, renaming, setRenaming } = useRecentProjects()
  return (
    <div>
      <div className="list-head">
        <span className="section-label">Recent</span>
      </div>
      {projects.length ? (
        projects
          .slice(0, 8)
          .map((p) => (
            <RecentProjectRow
              key={p.id}
              project={p}
              renaming={renaming === p.id}
              onOpen={() => openProject(p.id)}
              onRename={() => setRenaming(p.id)}
              onRenamed={() => setRenaming(null)}
            />
          ))
      ) : (
        <p className="muted" style={{ fontSize: 12, margin: '8px 0 0' }}>
          No projects yet. Describe what you want above to start your first one.
        </p>
      )}
    </div>
  )
}
