import type { SlashCommandInfo } from '@shared/models'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator
} from '@renderer/components/ui/command'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import { GROUPS } from '../lib/constants'
import { MENU_TILE } from '../lib/classes'
import { groupBySource } from '../lib/slash-commands'

const ITEM = 'items-start gap-[10px] rounded-[7px] px-[8px] py-[7px] text-[13px] text-paper'

// shadcn's Command without its own search box: typing stays in the chat box, whose keys
// (useComposerKeys) move the highlighted row; `value` follows them here.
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
    <Command
      shouldFilter={false}
      value={items[active]?.name ?? ''}
      label="Skills and commands"
      className="absolute right-0 bottom-[calc(100%+8px)] left-0 z-20 h-auto rounded-[12px] border border-line bg-ink-2 p-[6px] shadow-[0_24px_60px_-16px_var(--shade)]"
    >
      <CommandList className="max-h-[280px]">
        <CommandEmpty className="px-[8px] py-[7px] text-[12.5px] text-text-faint">
          No matching skills or commands.
        </CommandEmpty>
        {groupBySource(items).map((g) => (
          <CommandGroup
            key={g.source}
            heading={GROUPS[g.source].label}
            className="p-0 [&_[cmdk-group-heading]]:px-[8px] [&_[cmdk-group-heading]]:pt-[8px] [&_[cmdk-group-heading]]:pb-[4px] [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-faint"
          >
            {g.items.map((c) => (
              <CommandItem
                key={c.name}
                value={c.name}
                className={ITEM}
                onMouseDown={(e) => e.preventDefault()}
                onSelect={() => onPick(c)}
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
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      <CommandSeparator className="mx-[4px] my-[6px] bg-line" />
      {/* Not a command: it leaves the box for Settings, so it isn't one of the rows the arrows move through. */}
      <Button
        variant="ghost"
        className="h-auto w-full justify-start gap-[10px] rounded-[7px] px-[8px] py-[7px] text-[13px] font-normal text-text-muted"
        onMouseDown={(e) => {
          e.preventDefault()
          onManage()
        }}
      >
        <span className={MENU_TILE}>
          <Icon name="settings-gear" />
        </span>
        Add or edit this project’s skills…
      </Button>
    </Command>
  )
}
