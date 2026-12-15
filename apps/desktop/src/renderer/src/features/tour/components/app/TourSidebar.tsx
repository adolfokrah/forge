import { LayoutGrid, PanelLeft, Plus, Search, Unplug } from 'lucide-react'
import claudeTile from '@renderer/assets/tiles/claude-code-tile.svg?url'
import { cn } from '@renderer/lib/cn'

/** The pretend window's sidebar: search, New chat, Artifacts and Connectors, projects, AI accounts. */
export function TourSidebar({
  project,
  view
}: {
  /** The open project's name, or null on Home. */
  project: string | null
  /** The sidebar row that's lit, if any. */
  view?: 'connectors'
}): React.JSX.Element {
  return (
    <aside className="flex w-[216px] shrink-0 flex-col gap-0.5 border-r border-line bg-ink-2 p-2 text-[14px] leading-[1.6] text-text-muted">
      <div className="flex gap-0.5 px-1 pt-0.5 pb-2.5 text-text-faint">
        <span className="grid size-[26px] place-items-center">
          <PanelLeft className="size-[15px]" strokeWidth={1.6} />
        </span>
        <span className="grid size-[26px] place-items-center">
          <Search className="size-[15px]" strokeWidth={1.6} />
        </span>
      </div>
      <div className="mb-1.5 flex items-center gap-[9px] rounded-[7px] border border-line-soft bg-ink-3 px-[9px] py-[7px] text-paper">
        <Plus className="size-[15px]" strokeWidth={1.6} /> New chat
      </div>
      {project && (
        <>
          <div className="flex items-center gap-[9px] rounded-[7px] px-[9px] py-[7px]">
            <LayoutGrid className="size-[15px]" strokeWidth={1.6} /> Artifacts
          </div>
          <div
            className={cn(
              'flex items-center gap-[9px] rounded-[7px] px-[9px] py-[7px]',
              view === 'connectors' && 'bg-ink-3 font-medium text-paper'
            )}
          >
            <Unplug className="size-[15px]" strokeWidth={1.6} /> Connectors
          </div>
        </>
      )}
      <div className="flex justify-between px-[9px] pt-4 pb-1.5 text-[12.5px] font-medium text-text-faint">
        Projects <Plus className="size-3.5" strokeWidth={1.6} />
      </div>
      {project && (
        <>
          <div className="flex items-center gap-2 rounded-[7px] py-[7px] pr-[9px] pl-1 text-paper">
            <span className="w-2.5 text-center text-[11px] text-text-faint">▾</span>
            <i className="grid size-[18px] place-items-center rounded-[5px] bg-brand text-[11px] font-semibold text-on-brand not-italic">
              C
            </i>
            {project}
          </div>
          <div className="my-0.5 mb-1.5 ml-[13px] border-l border-line-soft pl-2">
            <div className="flex items-center justify-between rounded-[7px] bg-ink-3 px-[9px] py-[7px] text-paper">
              Bakery website
              <span className="size-[7px] rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_25%,transparent)]" />
            </div>
          </div>
        </>
      )}
      <div className="flex items-center gap-2 rounded-[7px] py-[7px] pr-[9px] pl-1">
        <span className="w-2.5 text-center text-[11px] text-text-faint">▸</span>
        <i className="grid size-[18px] place-items-center rounded-[5px] bg-text-muted text-[11px] font-semibold text-ink not-italic">
          P
        </i>
        Portfolio
        <em className="ml-auto text-[13px] text-text-faint not-italic">2d</em>
      </div>
      <div className="px-[9px] py-[7px] text-[13px] text-text-faint">All projects</div>
      <div className="flex-1" />
      <div className="mt-1.5 flex items-center gap-2.5 border-t border-line px-[9px] py-2">
        <img src={claudeTile} alt="" className="size-[18px] rounded-[5px]" />
        <span className="min-w-0 flex-1">
          <b className="block text-[13.5px] font-medium text-paper">AI accounts</b>
          <small className="block text-[12px] text-text-faint">Claude 33%</small>
        </span>
        <span className="text-[11px] text-text-faint">⌃</span>
      </div>
    </aside>
  )
}
