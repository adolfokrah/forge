import { ArrowDown, ArrowUp, CaretDown, CaretRight, Check, GitBranch, GitPullRequest, GithubLogo } from '@phosphor-icons/react'
import { useState } from 'react'
import { useMenu } from '../../hooks/useMenu'
import { useMockSave, type SaveMode } from '../../hooks/useMockSave'
import { PANE_BUTTON, PANE_OUTLINE } from './classes'
import { MenuHead, MenuNote, MenuTileItem, PANE_MENU, PANE_MENU_LINE } from './PaneMenuParts'

const MODES: { id: SaveMode; title: string; line: string }[] = [
  { id: 'direct', title: 'Straight to main', line: 'Changes are on GitHub right away.' },
  { id: 'review', title: 'Through a review', line: 'Opens a pull request. A teammate approves it before it reaches main.' }
]

const OPTION = 'flex w-full items-start gap-[10px] rounded-[8px] px-2 py-[7px] text-left hover:bg-(--am-ink-3)'

/** Save in the pane's tab row and its menu, like the app's: the repository, status, Save to GitHub, Get latest, review, where changes go. */
export function MockSaveMenu(): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  const s = useMockSave()
  const [where, setWhere] = useState(false)

  return (
    <span className="relative inline-flex" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        aria-expanded={menu.open}
        onClick={() => {
          menu.toggle()
          setWhere(false)
        }}
        className={`${PANE_BUTTON} ${PANE_OUTLINE} ${menu.open ? 'bg-(--am-ink-3)' : ''}`}
        title="GitHub: strada-studio/strada"
      >
        <GithubLogo /> Save
        {s.pending > 0 && (
          <span className="grid h-4 min-w-4 place-items-center rounded-full bg-(--am-paper) px-1 text-[11px] font-semibold text-(--am-ink)">
            {s.pending}
          </span>
        )}
        <CaretDown className="size-[10px]! text-(--am-faint)" />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={PANE_MENU}>
          <MenuHead icon={GithubLogo} title="strada-studio/strada" sub={`Saves to ${s.destination}`} link="Open on GitHub" />
          <MenuNote title={s.status}>{s.detail}</MenuNote>
          <MenuTileItem
            primary
            icon={ArrowUp}
            title={s.send.title}
            description={s.send.description}
            disabled={!s.pending}
            onClick={() => {
              s.upload()
              menu.close()
            }}
          />
          <MenuTileItem
            icon={ArrowDown}
            title="Get latest"
            description="Bring in changes made on GitHub."
            trailing={
              s.behind > 0 && (
                <span className="rounded-full bg-(--am-brand) px-1.5 text-[11px] leading-[1.6] font-medium text-white">
                  {s.behind} new
                </span>
              )
            }
            onClick={() => {
              s.getLatest()
              menu.close()
            }}
          />
          <MenuTileItem icon={GitPullRequest} title="Ask for a review" description="Start a new review or see earlier ones." />
          <div className={PANE_MENU_LINE} />
          <div className="relative">
            <button type="button" className={`${OPTION} items-center! ${where ? 'bg-(--am-ink-3)' : ''}`} aria-expanded={where} onClick={() => setWhere(!where)}>
              <span className="grid size-[26px] flex-none place-items-center rounded-[7px] border border-(--am-line) bg-(--am-ink-3)">
                <GitBranch className="size-[14px]" />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block truncate text-[14px] font-medium">Where changes go</b>
                <small className="block text-[12.5px] leading-[1.45] text-(--am-faint)">{s.destination}</small>
              </span>
              <CaretRight className="size-3 text-(--am-faint)" />
            </button>
            {where && (
              <div data-submenu className={`${PANE_MENU} top-[-6px]! right-[calc(100%+6px)]! w-[300px]`}>
                {MODES.map((m) => (
                  <button key={m.id} type="button" className={OPTION} onClick={() => s.setMode(m.id)}>
                    <Check className={`mt-[3px] size-[14px] flex-none ${s.mode === m.id ? '' : 'invisible'}`} />
                    <span className="min-w-0 flex-1">
                      <b className="block text-[14px] font-medium">{m.title}</b>
                      <small className="block text-[12.5px] leading-[1.45] text-(--am-faint)">{m.line}</small>
                    </span>
                  </button>
                ))}
                <div className={PANE_MENU_LINE} />
                <button type="button" className={OPTION} role="menuitemcheckbox" aria-checked={s.auto} onClick={s.toggleAuto}>
                  <Check className={`mt-[3px] size-[14px] flex-none ${s.auto ? '' : 'invisible'}`} />
                  <span className="min-w-0 flex-1">
                    <b className="block text-[14px] font-medium">Upload automatically</b>
                    <small className="block text-[12.5px] leading-[1.45] text-(--am-faint)">
                      {s.mode === 'direct' ? "Every change goes to main as soon as it's made." : 'Every change is added to the open review.'}
                    </small>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </span>
  )
}
