import {
  ArrowDown,
  ArrowUp,
  DotsThree as Ellipsis,
  Link,
  PencilSimple as Pencil,
  Shapes,
  Trash as Trash2
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import { PAGE_ICONS } from '../lib/constants'
import { isForgePage } from '../lib/pages'
import type { usePagePicker } from '../hooks/usePagePicker'
import type { PageItem } from '../types'

/** A page's ⋯ in the picker (or right-click): rename, icon, site address, move up or down, delete. */
export function PageRowMenu({
  p,
  picker
}: {
  p: PageItem
  picker: ReturnType<typeof usePagePicker>
}): React.JSX.Element {
  const own = !isForgePage(p.id)
  return (
    <DropdownMenu
      open={picker.menu === p.id}
      onOpenChange={(open) => picker.setMenu(open ? p.id : null)}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          title="Page actions"
          className="absolute top-1/2 right-1 size-5 -translate-y-1/2 rounded-[5px] bg-ink-3 opacity-0 group-hover/row:opacity-100 data-[state=open]:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <Ellipsis className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="right" className="w-52">
        {own && (
          <>
            <DropdownMenuItem onSelect={() => picker.startRename(p.id)}>
              <Pencil /> Rename
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Shapes /> Icon
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="grid w-[188px] grid-cols-6 gap-0.5 p-1.5">
                {PAGE_ICONS.map((name) => (
                  <DropdownMenuItem
                    key={name}
                    title={name.replace(/-/g, ' ')}
                    className={cn(
                      'size-7 justify-center p-0',
                      (p.icon ?? 'file') === name && 'bg-ink-3 text-paper'
                    )}
                    onSelect={() => picker.setIcon(p.id, name)}
                  >
                    <Icon name={name} size={14} />
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem onSelect={() => picker.setRouting(p.id)}>
              <Link />
              <span className="flex flex-col">
                Site address
                <small className="text-[12px] text-text-faint">
                  The page on your site it stands for, like /pricing
                </small>
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={!picker.canShift(p.id, -1)}
              onSelect={() => picker.shift(p.id, -1)}
            >
              <ArrowUp /> Move up
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={!picker.canShift(p.id, 1)}
              onSelect={() => picker.shift(p.id, 1)}
            >
              <ArrowDown /> Move down
            </DropdownMenuItem>
          </>
        )}
        {picker.canDelete(p.id) && (
          <>
            {own && <DropdownMenuSeparator />}
            <DropdownMenuItem variant="destructive" onSelect={() => picker.remove(p.id)}>
              <Trash2 /> Delete page
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
