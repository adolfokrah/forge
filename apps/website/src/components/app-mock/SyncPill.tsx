import { CaretDown, CheckCircle, CloudArrowDown, CloudArrowUp } from '@phosphor-icons/react'
import { useMenu } from '../../hooks/useMenu'
import { MENU, PANE_BUTTON, PANE_OUTLINE } from './classes'

const GREEN = '#3fb950'
const ROW = 'flex w-full items-start gap-2.5 rounded-[7px] px-2 py-[7px] text-left text-[14px] hover:bg-(--am-ink-3) [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-(--am-muted)'

/**
 * The site style or the components on the board, like the app's sync buttons: a green check
 * when the board and the site match, and a menu to update either way.
 */
export function SyncPill({ label }: { label: string }): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  return (
    <span className="relative inline-flex" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        aria-expanded={menu.open}
        title="In sync with the website"
        onClick={menu.toggle}
        className={`${PANE_BUTTON} ${PANE_OUTLINE} bg-(--am-ink-2) ${menu.open ? 'bg-(--am-ink-3)' : ''}`}
      >
        <CheckCircle weight="fill" style={{ color: GREEN }} />
        {label}
        <CaretDown className="size-[10px]! text-(--am-faint)" />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={`${MENU} top-[calc(100%+6px)] right-0 w-[300px]`}>
          <div className="mx-1 mb-1 flex items-center gap-2 rounded-[8px] px-2 py-1.5 text-[12.5px]" style={{ color: GREEN, background: `${GREEN}1a` }}>
            <CheckCircle weight="fill" className="size-3.5" /> In sync with the website
          </div>
          <button type="button" className={ROW} onClick={menu.close}>
            <CloudArrowDown />
            <span className="flex flex-col gap-0.5">
              Update from my site
              <small className="text-[12.5px] leading-[1.45] text-(--am-faint)">Copies the site’s latest changes onto the board.</small>
            </span>
          </button>
          <button type="button" className={`${ROW} pointer-events-none opacity-50`} aria-disabled="true">
            <CloudArrowUp />
            <span className="flex flex-col gap-0.5">
              Apply to my site
              <small className="text-[12.5px] leading-[1.45] text-(--am-faint)">The board and the site already match.</small>
            </span>
          </button>
        </div>
      )}
    </span>
  )
}
