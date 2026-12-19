import { CaretDown, Check, CircleHalf, FileText, GridFour, Plus } from '@phosphor-icons/react'
import { BOARD_PAGES, type BoardPageId } from '../../content/app-mock'
import { useMenu } from '../../hooks/useMenu'
import { MENU, MENU_LABEL, MENU_OPTION, PANE_BUTTON } from './classes'

const ICONS = { home: FileText, 'site-style': CircleHalf, components: GridFour }

/** The board's page picker at its top-left, like the app's: your pages, then Forge's. */
export function PagePicker({ page, onPick }: { page: BoardPageId; onPick: (page: BoardPageId) => void }): React.JSX.Element {
  const menu = useMenu<HTMLDivElement>()
  const current = BOARD_PAGES.find((p) => p.id === page)!
  const Icon = ICONS[page]
  const row = (p: (typeof BOARD_PAGES)[number]): React.JSX.Element => {
    const RowIcon = ICONS[p.id]
    return (
      <button
        key={p.id}
        type="button"
        className={`${MENU_OPTION} items-center ${p.id === page ? 'bg-(--am-ink-3)' : ''}`}
        onClick={() => {
          onPick(p.id)
          menu.close()
        }}
      >
        <RowIcon className={`size-3.5 shrink-0 ${p.forge ? 'text-[#b58cff]' : ''}`} />
        <span className="flex-1">{p.name}</span>
        <em className="text-[12.5px] text-(--am-faint) not-italic">{p.frames.length}</em>
        {p.id === page && <Check className="size-3.5" />}
      </button>
    )
  }
  return (
    <div className="absolute top-3 left-3 z-10" ref={menu.ref} onPointerDown={(e) => e.stopPropagation()}>
      <button
        ref={menu.buttonRef}
        type="button"
        aria-expanded={menu.open}
        onClick={menu.toggle}
        className={`${PANE_BUTTON} border border-(--am-line-strong) bg-(--am-ink-2) hover:bg-(--am-ink-3) ${menu.open ? 'bg-(--am-ink-3)' : ''}`}
      >
        <Icon className={current.forge ? 'text-[#b58cff]' : ''} />
        {current.name}
        <em className="text-[12.5px] text-(--am-faint) not-italic">{current.frames.length}</em>
        <CaretDown className="size-[10px]! text-(--am-faint)" />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={`${MENU} top-9 left-0 w-60`}>
          <div className={MENU_LABEL}>Your pages</div>
          {BOARD_PAGES.filter((p) => !p.forge).map(row)}
          <div className="my-1 h-px bg-(--am-line)" />
          <div className={MENU_LABEL}>Forge’s pages</div>
          {BOARD_PAGES.filter((p) => p.forge).map(row)}
          <div className="my-1 h-px bg-(--am-line)" />
          <span className={`${MENU_OPTION} items-center text-(--am-muted)`}>
            <Plus className="size-3.5" /> New page
          </span>
        </div>
      )}
    </div>
  )
}
