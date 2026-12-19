import { ArrowsDownUp, Check, DotsThree, Folder, MagnifyingGlass } from '@phosphor-icons/react'
import type { MockProject } from '../../content/app-mock-pages'
import { useMenu } from '../../hooks/useMenu'
import { useMockProjects, type ProjectSort } from '../../hooks/useMockProjects'
import { ICON_BUTTON, MENU, MENU_LABEL, MENU_OPTION, PANE_BUTTON, PANE_SOLID } from './classes'

const SORTS: { id: ProjectSort; name: string }[] = [
  { id: 'recent', name: 'Last active' },
  { id: 'name', name: 'Name' }
]

/** The app's Projects page: title, search, order, New project, and a card per project. */
export function MockProjects({ onOpen }: { onOpen: () => void }): React.JSX.Element {
  const p = useMockProjects()
  return (
    <div className="no-scrollbar h-full overflow-y-auto">
      <div className="mx-auto flex max-w-[960px] flex-col gap-6 px-10 pt-14 pb-10">
        <header className="flex items-center gap-3">
          <h1 className="flex-1 text-[28px] leading-[1.2] font-normal tracking-[-0.02em]">Projects</h1>
          <label className="flex h-9 w-[240px] items-center gap-2 rounded-[8px] border border-(--am-line-strong) px-[10px] focus-within:border-(--am-faint)">
            <MagnifyingGlass className="size-[15px] text-(--am-faint)" />
            <input
              aria-label="Search projects"
              placeholder="Search projects"
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-(--am-faint)"
              value={p.query}
              onChange={(e) => p.setQuery(e.target.value)}
            />
          </label>
          <SortMenu sort={p.sort} setSort={p.setSort} />
          <button type="button" className={`${PANE_BUTTON} ${PANE_SOLID} h-8`}>
            New project
          </button>
        </header>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-3">
          {p.list.map((project) => (
            <ProjectCard key={project.name} project={project} onOpen={onOpen} />
          ))}
        </div>
        {!p.list.length && <p className="text-[14px] text-(--am-muted)">No projects match “{p.query}”.</p>}
      </div>
    </div>
  )
}

function SortMenu({ sort, setSort }: { sort: ProjectSort; setSort: (s: ProjectSort) => void }): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  return (
    <span className="relative inline-flex" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        className={`${ICON_BUTTON} size-9! text-(--am-muted) [&_svg]:size-4!`}
        aria-label="Order"
        aria-expanded={menu.open}
        onClick={menu.toggle}
      >
        <ArrowsDownUp />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={`${MENU} top-10 right-0 w-44`}>
          <div className={MENU_LABEL}>Order by</div>
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`${MENU_OPTION} items-center`}
              onClick={() => {
                setSort(s.id)
                menu.close()
              }}
            >
              <span className="flex-1">{s.name}</span>
              {s.id === sort && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
      )}
    </span>
  )
}

/** One project, like the app's card: its icon, name, when it was last active and its folder. */
function ProjectCard({ project, onOpen }: { project: MockProject; onOpen: () => void }): React.JSX.Element {
  const body = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-(--am-line) bg-(--am-ink-2)">
        {project.mark ? (
          <span
            className="grid size-[18px] place-items-center rounded-[4px] text-[11px] font-semibold"
            style={{ background: project.mark.bg, color: project.mark.fg }}
          >
            {project.mark.letter}
          </span>
        ) : (
          <Folder className="size-[18px] text-(--am-faint)" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[15px] font-medium">{project.name}</b>
        <span className="block truncate text-[13px] text-(--am-faint)">
          {project.when} · <span className="font-mono text-[12px]">{project.path}</span>
        </span>
      </span>
      <span className={ICON_BUTTON} aria-hidden>
        <DotsThree weight="bold" />
      </span>
    </>
  )
  const look =
    'flex items-center gap-3 rounded-[12px] border border-(--am-line) bg-(--am-card) px-4 py-3 text-left'
  return project.open ? (
    <button
      type="button"
      className={`${look} hover:border-(--am-line-strong) hover:bg-(--am-ink-3)/40`}
      title="Open Strada"
      onClick={onOpen}
    >
      {body}
    </button>
  ) : (
    <div className={look}>{body}</div>
  )
}
