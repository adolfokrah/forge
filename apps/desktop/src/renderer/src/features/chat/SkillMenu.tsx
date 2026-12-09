import type { SlashCommandInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

const GROUPS: Record<SlashCommandInfo['source'], { label: string; icon: string }> = {
  project: { label: 'This project', icon: 'mortar-board' },
  forge: { label: 'Built into Forge', icon: 'sparkle' },
  yours: { label: 'Yours', icon: 'account' },
  'built-in': { label: 'AI commands', icon: 'terminal' }
}

/** The pop-up list above the message box, grouped by where each command comes from. */
export function SkillMenu({
  items,
  active,
  onPick,
  onManage
}: {
  items: SlashCommandInfo[]
  active: number
  onPick: (c: SlashCommandInfo) => void
  onManage: () => void
}): React.JSX.Element {
  return (
    <div className="menu up left skill-menu" role="listbox" aria-label="Skills and commands">
      {items.map((c, i) => (
        <div key={c.name} style={{ display: 'contents' }}>
          {(i === 0 || items[i - 1].source !== c.source) && (
            <div className="menu-label">{GROUPS[c.source].label}</div>
          )}
          <button
            type="button"
            role="option"
            aria-selected={i === active}
            className="menu-row"
            ref={(el) => {
              if (i === active) el?.scrollIntoView({ block: 'nearest' })
            }}
            onMouseDown={(e) => {
              e.preventDefault()
              onPick(c)
            }}
          >
            <Icon name={GROUPS[c.source].icon} size={14} />
            <span className="menu-text">
              <span className="mono">/{c.name}</span>
              {c.description && <small>{c.description}</small>}
            </span>
          </button>
        </div>
      ))}
      {!items.length && <div className="menu-empty">No matching skills or commands.</div>}
      <button
        type="button"
        className="menu-row"
        onMouseDown={(e) => {
          e.preventDefault()
          onManage()
        }}
      >
        <Icon name="settings-gear" size={14} />
        <span className="menu-text">Add or edit this project’s skills…</span>
      </button>
    </div>
  )
}
