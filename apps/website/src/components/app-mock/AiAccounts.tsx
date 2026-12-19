import { CaretUp, Plus } from '@phosphor-icons/react'
import { MOCK_ACCOUNTS } from '../../content/app-mock'
import { useMenu } from '../../hooks/useMenu'
import { MENU, MENU_LABEL, MENU_OPTION } from './classes'

/** Like the app, the row shows three tiles (OpenCode first); the menu lists them all. */
const SHOWN = [MOCK_ACCOUNTS[4], MOCK_ACCOUNTS[0], MOCK_ACCOUNTS[1]]

/** The sidebar's AI accounts row, like the app's: every AI's tile and usage, opening the list. */
export function AiAccounts(): React.JSX.Element {
  const menu = useMenu<HTMLDivElement>()
  const usage = MOCK_ACCOUNTS.filter((a) => a.used !== null)
    .slice(0, 2)
    .map((a) => `${a.name.replace('ChatGPT', 'GPT')} ${a.used}%`)
    .join(' · ')
  return (
    <div className="relative p-2 pt-0" ref={menu.ref}>
      {menu.open && (
        <div ref={menu.menuRef} className={`${MENU} bottom-full left-2 mb-1 w-[260px]`}>
          <div className={MENU_LABEL}>Your AI accounts</div>
          {MOCK_ACCOUNTS.map((a) => (
            <div key={a.name} className={`${MENU_OPTION} items-center`}>
              <img src={a.tile} alt="" className="size-[22px] shrink-0 rounded-[6px]" />
              <span className="min-w-0 flex-1">
                <span className="block">{a.name}</span>
                <small className="block text-[12px] text-(--am-faint)">{a.plan}</small>
              </span>
              {a.used !== null && (
                <span className="flex items-center gap-2 text-[12px] text-(--am-faint)">
                  <span className="h-1 w-10 overflow-hidden rounded-full bg-(--am-ink-3)">
                    <span className="block h-full rounded-full bg-(--am-paper)" style={{ width: `${a.used}%` }} />
                  </span>
                  {a.used}%
                </span>
              )}
            </div>
          ))}
          <div className="mt-1 border-t border-(--am-line) pt-1">
            <span className={`${MENU_OPTION} items-center text-(--am-muted)`}>
              <Plus className="size-[14px]" /> Add an AI
            </span>
          </div>
        </div>
      )}
      <button
        ref={menu.buttonRef}
        type="button"
        aria-expanded={menu.open}
        onClick={menu.toggle}
        className={`mt-1.5 flex w-full items-center gap-2.5 rounded-b-[9px] border-t border-(--am-line) pr-1 pl-[9px] py-2 text-left hover:bg-(--am-hover) ${menu.open ? 'bg-(--am-hover)' : ''}`}
      >
        <span className="flex shrink-0">
          {SHOWN.map((a, i) => (
            <img
              key={a.name}
              src={a.tile}
              alt=""
              className="size-[18px] rounded-[5px] border-2 border-(--am-ink)"
              style={{ marginLeft: i ? -6 : 0 }}
            />
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block text-[13.5px] font-medium">AI accounts</b>
          <small className="block truncate text-[11.5px] tracking-[-0.01em] text-(--am-faint)">{usage}</small>
        </span>
        <CaretUp className={`size-3 text-(--am-faint) ${menu.open ? '' : 'rotate-180'}`} />
      </button>
    </div>
  )
}
