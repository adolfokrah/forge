import { Icon } from '@renderer/components/ui/Icon'
import { COMPUTER } from '@renderer/lib/osWords'
import { useRecentProjects } from '../hooks/useRecentProjects'
import { RecentProjectRow } from './RecentProjectRow'

/** Home's Recent list, with links to open a project from GitHub or this computer. */
export function RecentProjects({
  openProject,
  openFromGitHub,
  openFromComputer
}: {
  openProject: (id: string) => void
  openFromGitHub: () => void
  openFromComputer: () => Promise<void>
}): React.JSX.Element {
  const { projects, renaming, setRenaming } = useRecentProjects()
  return (
    <div>
      <div className="list-head">
        <span className="section-label">Recent</span>
        <span style={{ display: 'flex', gap: 12, fontSize: 12 }}>
          <a className="link" onClick={openFromGitHub}>
            <Icon name="github" size={12} /> Open from GitHub
          </a>
          <a className="link" onClick={openFromComputer}>
            Open from this {COMPUTER}…
          </a>
        </span>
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
