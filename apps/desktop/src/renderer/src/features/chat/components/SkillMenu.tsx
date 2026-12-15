import type { SlashCommandInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { GROUPS } from '../lib/constants'
import { MENU_LABEL, MENU_TILE } from '../lib/classes'

const ROW =
  'flex w-full items-start gap-[10px] rounded-[7px] px-[8px] py-[7px] text-left text-[13px] text-paper hover:bg-ink-3'

// A list over the box, not a menu: typing stays in the chat box while it is open.
/** The "/" list above the message box, grouped by where each command comes from. */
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
    <div
      role="listbox"
      aria-label="Skills and commands"
      className="absolute right-0 bottom-[calc(100%+8px)] left-0 z-20 max-h-[280px] overflow-auto rounded-[12px] border border-line bg-ink-2 p-[6px] shadow-[0_24px_60px_-16px_#000]"
    >
      {items.map((c, i) => (
        <div key={c.name} className="contents">
          {(i === 0 || items[i - 1].source !== c.source) && (
            <div className={MENU_LABEL}>{GROUPS[c.source].label}</div>
          )}
          <button
            type="button"
            role="option"
            aria-selected={i === active}
            className={cn(ROW, i === active && 'bg-ink-3')}
            ref={(el) => {
              if (i === active) el?.scrollIntoView({ block: 'nearest' })
            }}
            onMouseDown={(e) => {
              e.preventDefault()
              onPick(c)
            }}
          >
            <span className={MENU_TILE}>
              <Icon name={GROUPS[c.source].icon} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-mono text-[12.5px]">/{c.name}</span>
              {c.description && (
                <small className="block truncate text-[11.5px] text-text-faint">
                  {c.description}
                </small>
              )}
            </span>
          </button>
        </div>
      ))}
      {!items.length && (
        <div className="px-[8px] py-[7px] text-[12.5px] text-text-faint">
          No matching skills or commands.
        </div>
      )}
      <button
        type="button"
        className={cn(ROW, 'items-center text-text-muted')}
        onMouseDown={(e) => {
          e.preventDefault()
          onManage()
        }}
      >
        <span className={MENU_TILE}>
          <Icon name="settings-gear" />
        </span>
        Add or edit this project’s skills…
      </button>
    </div>
  )
}
