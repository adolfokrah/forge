import { ArrowsClockwise, CaretUp, GearSix, GithubLogo } from '@phosphor-icons/react'
import { MOCK_ACCOUNTS, type MockAccount, type MockUsageCell } from '../../content/app-mock'
import { useMenu } from '../../hooks/useMenu'

/** Like the app, the row shows three tiles (OpenCode first); the menu lists them all. */
const SHOWN = MOCK_ACCOUNTS.slice(0, 3)

const LABEL = 'px-2 pt-2 pb-1.5 text-[12px] font-medium text-(--am-faint)'
const ROW =
  'flex w-full items-center gap-2.5 rounded-[7px] px-2 py-[7px] text-left text-[13.5px] leading-[1.6] hover:bg-(--am-ink-3) [&>svg]:size-[15px] [&>svg]:text-(--am-muted)'
const LINK = 'text-[12.5px] text-(--am-faint) hover:text-(--am-paper)'

/** The sidebar's AI accounts row and its menu, like the app's: each AI's plan and usage, GitHub, Settings. */
export function AiAccounts(): React.JSX.Element {
  const menu = useMenu<HTMLDivElement>()
  const summary = MOCK_ACCOUNTS.filter((a) => a.summary !== undefined)
    .map((a) => `${a.short} ${a.summary}%`)
    .join(' · ')
  return (
    <div className="relative p-2 pt-0" ref={menu.ref}>
      {menu.open && (
        <div
          ref={menu.menuRef}
          className="no-scrollbar absolute bottom-full left-2 z-20 mb-1 max-h-[720px] w-[400px] overflow-y-auto rounded-[14px] border border-(--am-line) bg-(--am-card) p-1.5 text-[13.5px] shadow-[0_30px_80px_-20px_#000]"
        >
          <div className={LABEL}>AI accounts on this Mac</div>
          <div className="divide-y divide-(--am-line)">
            {MOCK_ACCOUNTS.map((a) => (
              <AccountGroup key={a.name} account={a} />
            ))}
          </div>
          <div className={LABEL}>GitHub</div>
          <div className="flex items-center gap-2.5 px-2 py-[7px] leading-[1.6]">
            <GithubLogo className="size-4 text-(--am-muted)" weight="fill" />
            <span className="min-w-0 flex-1 truncate">strada-studio</span>
            <button type="button" className={LINK}>Choose repositories</button>
            <button type="button" className={LINK}>Sign out</button>
          </div>
          <button type="button" className={ROW}>
            <ArrowsClockwise /> Check again
          </button>
          <div className="mx-1 my-1 h-px bg-(--am-line)" />
          <button type="button" className={ROW}>
            <GearSix />
            <span className="flex-1">Settings</span>
            <span className="text-[12px] text-(--am-faint)">⌘,</span>
          </button>
        </div>
      )}
      <button
        ref={menu.buttonRef}
        type="button"
        aria-expanded={menu.open}
        onClick={menu.toggle}
        className={`mt-1.5 flex w-full items-center gap-2.5 rounded-b-[9px] border-t border-(--am-line) py-2 pr-1 pl-[9px] text-left hover:rounded-[9px] hover:bg-(--am-ink-3) ${menu.open ? 'rounded-[9px] bg-(--am-ink-3)' : ''}`}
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
          <small className="block truncate text-[11.5px] tracking-[-0.02em] text-(--am-faint)">{summary}</small>
        </span>
        <CaretUp className="size-3 text-(--am-faint)" />
      </button>
    </div>
  )
}

/** One AI in the menu: its tile, name (Default badge), sign-in line, and its usage cells in two columns. */
function AccountGroup({ account: a }: { account: MockAccount }): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-x-4 p-2">
      <div className="col-span-2 mb-1.5 flex items-center gap-2.5">
        <img src={a.tile} alt="" className="size-6 shrink-0 rounded-[6px]" />
        <div className="min-w-0 flex-1">
          <b className="flex items-center gap-1.5 text-[14px] leading-[1.6] font-medium">
            {a.name}
            {a.isDefault && (
              <span className="rounded-full bg-(--am-paper) px-1.5 text-[11px] leading-[1.6] font-medium text-(--am-ink)">
                Default
              </span>
            )}
          </b>
          <small className="block text-[12px] leading-[1.6] text-(--am-faint)">{a.detail}</small>
        </div>
      </div>
      {a.usage.map((c) => (
        <UsageCell key={c.label} cell={c} wide={a.usage.length === 1} />
      ))}
      {!a.usage.length && (
        <small className="col-span-2 pl-[34px] text-[12px] leading-[1.6] text-(--am-faint)">
          Usage shows after your next message with this AI.
        </small>
      )}
    </div>
  )
}

/** A usage figure: label and amount, a thin bar for plan windows, and when it resets. */
function UsageCell({ cell, wide }: { cell: MockUsageCell; wide: boolean }): React.JSX.Element {
  return (
    <div className={`py-[3px] pl-[34px] ${wide ? 'col-span-2' : ''}`}>
      <div className="flex justify-between gap-2 text-[12.5px] leading-[1.6] text-(--am-muted)">
        <span className="truncate">{cell.label}</span>
        <span className={`shrink-0 ${cell.percent === null ? 'text-(--am-paper)' : ''}`}>{cell.value}</span>
      </div>
      {cell.percent !== null && (
        <div className="mt-[5px] mb-[3px] h-1 overflow-hidden rounded-[2px] bg-(--am-ink-3)" role="progressbar" aria-label={cell.label} aria-valuenow={cell.percent}>
          <div className="h-full rounded-[2px] bg-(--am-muted)" style={{ width: `${cell.percent}%` }} />
        </div>
      )}
      {cell.resets && <small className="block text-[11.5px] leading-[1.6] text-(--am-faint)">Resets {cell.resets}</small>}
    </div>
  )
}
