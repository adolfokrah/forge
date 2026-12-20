import { FolderOpen } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'
import { ProjectCard } from './components/ProjectCard'
import { ProjectsHeader } from './components/ProjectsHeader'
import { RecentRow } from '@renderer/features/home/components/RecentRow'
import { projectStatus } from '@renderer/features/home/lib/project-status'
import { useHostingStatuses } from '@renderer/queries/hosting'
import { useProjectsView } from './hooks/useProjectsView'

/** The Projects page (from the sidebar): every project as a card, searchable, two to a row. */
export function ProjectsView(): React.JSX.Element {
  const v = useProjectsView()
  const hosting = useHostingStatuses(v.layout === 'list' ? v.projects.map((p) => p.id) : [])
  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-y-auto text-[14px]">
      <div className="app-drag absolute inset-x-0 top-0 h-[42px]" />
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-10 pt-[calc(56px+var(--shell-top))] pb-10">
        <ProjectsHeader
          query={v.query}
          setQuery={v.setQuery}
          sort={v.sort}
          setSort={v.setSort}
          layout={v.layout}
          setLayout={v.setLayout}
          onNew={v.newProject}
        />
        {v.loaded && v.total === 0 ? (
          <Empty className="rounded-[14px] border border-dashed border-line py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderOpen />
              </EmptyMedia>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>
                Describe what you want to make and Forge starts one.
              </EmptyDescription>
            </EmptyHeader>
            <Button size="sm" onClick={v.newProject}>
              New project
            </Button>
          </Empty>
        ) : v.projects.length === 0 ? (
          <p className="text-text-muted">No projects match “{v.query}”.</p>
        ) : v.layout === 'list' ? (
          <div className="overflow-hidden rounded-[12px] border border-line">
            {v.projects.map((p, i) => (
              <RecentRow
                key={p.id}
                project={p}
                status={projectStatus(p.kind, hosting[i]?.site ?? null)}
                renaming={v.renamingId === p.id}
                onOpen={() => v.openProject(p.id)}
                onRename={() => v.startRename(p.id)}
                onRenamed={v.doneRenaming}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-3">
            {v.projects.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                renaming={v.renamingId === p.id}
                onOpen={() => v.openProject(p.id)}
                onRename={() => v.startRename(p.id)}
                onRenamed={v.doneRenaming}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
