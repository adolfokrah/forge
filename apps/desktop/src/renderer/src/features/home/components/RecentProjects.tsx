import { Button } from '@renderer/components/ui/button'
import { ProjectCard } from '@renderer/features/projects/components/ProjectCard'
import { useRecentProjects } from '../hooks/useRecentProjects'

/** Under Home's prompt box: the projects worked on last, as a list, and "View all". */
export function RecentProjects(): React.JSX.Element | null {
  const r = useRecentProjects()
  if (!r.projects.length) return null
  return (
    <section className="mt-8 flex w-full max-w-[640px] flex-col gap-3" aria-label="Recent projects">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-medium text-text-muted">Recent projects</h2>
        {r.more && (
          <Button
            variant="ghost"
            size="xs"
            className="text-[13px] text-text-faint"
            onClick={r.viewAll}
          >
            View all
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {r.projects.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            renaming={r.renamingId === p.id}
            onOpen={() => r.openProject(p.id)}
            onRename={() => r.startRename(p.id)}
            onRenamed={r.doneRenaming}
          />
        ))}
      </div>
    </section>
  )
}
