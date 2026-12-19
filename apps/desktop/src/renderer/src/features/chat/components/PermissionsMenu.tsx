import { Check, CaretDown as ChevronDown, ListChecks } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import type { PermissionsMenuState } from '../hooks/usePermissionsMenu'
import { MENU_LABEL, MENU_OPTION, MENU_TILE, SELECT } from '../lib/classes'
import { PERMISSION_OPTIONS } from '../lib/constants'
import { SkipPermissionsDialog } from './SkipPermissionsDialog'

/** "Auto ▾": what the AI can do without asking (in a project, or for new ones on Home), and "Plan first". */
export function PermissionsMenu({ menu: m }: { menu: PermissionsMenuState }): React.JSX.Element {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              SELECT,
              'min-w-0 shrink',
              m.level === 'skip' && 'text-warning hover:text-warning'
            )}
            title="Permissions"
          >
            <Icon name={m.icon} size={14} />
            <span className="truncate">
              {m.label}
              {m.planFirst && <span className="text-text-faint"> · Plan first</span>}
            </span>
            <ChevronDown className="size-[10px] text-text-faint" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-[290px] p-[6px]">
          <DropdownMenuLabel className={MENU_LABEL}>
            What can the AI do without asking?
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={m.level ?? ''} onValueChange={m.choose}>
            {PERMISSION_OPTIONS.map((o) => (
              <DropdownMenuRadioItem
                key={o.id}
                value={o.id}
                className={cn(MENU_OPTION, 'pl-[8px] [&>span:first-child]:hidden')}
              >
                <span
                  className={cn(
                    MENU_TILE,
                    m.level === o.id && 'border-transparent bg-paper text-ink'
                  )}
                >
                  <Icon name={o.icon} className="size-[15px]" />
                </span>
                <span className="min-w-0 flex-1">
                  {o.label}
                  <small className="block text-[12.5px] leading-[1.4] whitespace-normal text-text-faint">
                    {o.hint}
                  </small>
                </span>
                {m.level === o.id && <Check className="size-3 self-center text-paper" />}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator className="mx-[4px] my-[6px] bg-line" />
          <DropdownMenuCheckboxItem
            checked={m.planFirst}
            onCheckedChange={m.setPlanFirst}
            title="Plan first: Forge shows you a plan to approve before changing anything"
            className={cn(MENU_OPTION, 'pl-[8px] [&>span:first-child]:hidden')}
          >
            <span className={cn(MENU_TILE, m.planFirst && 'border-transparent bg-paper text-ink')}>
              <ListChecks className="size-[15px]" />
            </span>
            <span className="min-w-0 flex-1">
              Plan first
              <small className="block text-[12.5px] leading-[1.4] whitespace-normal text-text-faint">
                Shows you a plan to approve before changing anything.
              </small>
            </span>
            {m.planFirst && <Check className="size-3 self-center text-paper" />}
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <SkipPermissionsDialog
        open={m.confirming}
        onOpenChange={m.setConfirming}
        onSkip={m.skipAll}
      />
    </>
  )
}
