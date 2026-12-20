import { Button } from '@renderer/components/ui/button'
import { useHostingStatuses } from '@renderer/queries/hosting'
import { useRecentProjects } from '../hooks/useRecentProjects'
import { projectStatus } from '../lib/project-status'
import { RecentRow } from './RecentRow'

/** Under Home's prompt box: the projects worked on last, as one table, and "View all". */
export function RecentProjects(): React.JSX.Element | null {
  const r = useRecentProjects()
  const hosting = useHostingStatuses(r.projects.map((p) => p.id))
  if (!r.projects.length) return null
  return (
    <section className="mt-7 flex w-full max-w-[640px] flex-col gap-2" aria-label="Recent projects">
      <div className="flex items-center justify-between">
        <h2 className="text-[12px] font-medium tracking-[0.02em] text-text-faint uppercase">
          Recent projects
        </h2>
        {r.more && (
          <Button
            variant="ghost"
            size="xs"
            className="text-[13px] text-text-muted"
            onClick={r.viewAll}
          >
            View all
          </Button>
        )}
      </div>
      <div className="overflow-hidden rounded-[12px] border border-line">
        {r.projects.map((p, i) => (
          <RecentRow
            key={p.id}
            project={p}
            status={projectStatus(p.kind, hosting[i]?.site ?? null)}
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
