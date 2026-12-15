import { Button } from '@renderer/components/ui/button'
import { ItemGroup } from '@renderer/components/ui/item'
import { useRecentProjects } from '../hooks/useRecentProjects'
import { RecentProjectRow } from './RecentProjectRow'

/** Home's Recent list, newest first, with "All projects" to list every one. */
export function RecentProjects({
  openProject
}: {
  openProject: (id: string) => void
}): React.JSX.Element {
  const { projects, hasMore, showingAll, toggleAll, renaming, setRenaming } = useRecentProjects()
  return (
    <section className="mt-[34px] w-full max-w-[640px]">
      <div className="flex items-center justify-between px-1 pb-2 text-[11.5px] font-medium text-text-faint">
        <span>Recent</span>
        {(hasMore || showingAll) && (
          <Button
            variant="ghost"
            className="h-auto p-0 text-[12px] font-normal text-text-faint hover:bg-transparent"
            onClick={toggleAll}
          >
            {showingAll ? 'Fewer projects' : 'All projects'}
          </Button>
        )}
      </div>
      <ItemGroup className="gap-0">
        {projects.map((p) => (
          <RecentProjectRow
            key={p.id}
            project={p}
            renaming={renaming === p.id}
            onOpen={() => openProject(p.id)}
            onRename={() => setRenaming(p.id)}
            onRenamed={() => setRenaming(null)}
          />
        ))}
      </ItemGroup>
    </section>
  )
}
