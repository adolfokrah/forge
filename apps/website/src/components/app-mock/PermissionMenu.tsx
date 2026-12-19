import { CaretDown, Check, Shield, ShieldCheck, Warning } from '@phosphor-icons/react'
import { MOCK_PERMISSIONS } from '../../content/app-mock'
import { useMenu } from '../../hooks/useMenu'
import { MENU, MENU_LABEL, MENU_OPTION, SELECT } from './classes'

const ICONS = [Shield, ShieldCheck, Warning]

/** The chat box's permissions button and menu: what the AI may do without asking, in this chat. */
export function PermissionMenu({
  picked,
  onPick
}: {
  picked: number
  onPick: (i: number) => void
}): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  const Current = ICONS[picked]
  return (
    <span className="relative inline-flex" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        className={`${SELECT} ${menu.open ? 'bg-(--am-ink-3) text-(--am-paper)' : ''} ${picked === 2 ? 'text-(--am-warning)!' : ''}`}
        aria-expanded={menu.open}
        onClick={menu.toggle}
      >
        <Current className="size-[14px]" />
        {MOCK_PERMISSIONS[picked].name}
        <CaretDown className="size-[10px] text-(--am-faint)" />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={`${MENU} right-0 bottom-9 w-[300px]`}>
          <div className={MENU_LABEL}>What can the AI do without asking?</div>
          {MOCK_PERMISSIONS.map((p, i) => {
            const Icon = ICONS[i]
            return (
              <button
                key={p.name}
                type="button"
                className={`${MENU_OPTION} ${i === picked ? 'bg-(--am-ink-3)' : ''}`}
                onClick={() => {
                  onPick(i)
                  menu.close()
                }}
              >
                <span className="grid size-[26px] flex-none place-items-center rounded-[7px] border border-(--am-line) bg-(--am-ink-3)">
                  <Icon className="size-[14px]" />
                </span>
                <span className="min-w-0 flex-1">
                  {p.name}
                  <small className="block text-[12px] leading-[1.4] text-(--am-faint)">{p.note}</small>
                </span>
                {i === picked && <Check className="mt-0.5 size-3.5" />}
              </button>
            )
          })}
        </div>
      )}
    </span>
  )
}
