import { useState } from 'react'
import { MOCK_PERMISSIONS } from '../../content/app-mock'
import { useMenu } from '../../hooks/useMenu'
import { Chevron, ShieldCheckIcon, ShieldIcon, WarningIcon } from './mock-icons'

const ICONS = { shield: ShieldIcon, 'shield-check': ShieldCheckIcon, warning: WarningIcon }

/** The composer's permissions menu: what the AI may do without asking. */
export function PermissionMenu(): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  const [picked, setPicked] = useState('Auto')
  return (
    <span className="anchor" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        className={`sel ${menu.open ? 'open' : ''}`}
        aria-expanded={menu.open}
        onClick={menu.toggle}
      >
        <ShieldCheckIcon />
        {picked}
        <Chevron />
      </button>
      {menu.open && (
        <div className="menu up right" ref={menu.menuRef}>
          <h6>What can the AI do without asking?</h6>
          {MOCK_PERMISSIONS.map((p) => {
            const Icon = ICONS[p.icon]
            return (
              <button
                key={p.name}
                type="button"
                className={`o ${p.name === picked ? 'on' : ''}`}
                onClick={() => {
                  setPicked(p.name)
                  menu.close()
                }}
              >
                <span className="ic2"><Icon /></span>
                <div className="tx">{p.name}<small>{p.note}</small></div>
                {p.name === picked && <span className="ck">✓</span>}
              </button>
            )
          })}
        </div>
      )}
    </span>
  )
}
