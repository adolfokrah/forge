import { CaretDown as ChevronDown, Plus } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator
} from '@renderer/components/ui/command'
import { Input } from '@renderer/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { cn } from '@renderer/lib/cn'
import { FIELD, TOP_BUTTON } from '../lib/classes'
import { usePagePicker } from '../hooks/usePagePicker'
import type { usePageActions } from '../hooks/usePageActions'
import type { PageItem } from '../types'
import { DeletePageDialog } from './DeletePageDialog'
import { PageIcon } from './PageIcon'
import { PagePickerRow } from './PagePickerRow'

/** Headings in the picker (frames: .bpm h6). */
const GROUP =
  'p-0 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[12px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-text-faint'

/** The board's pages, picked from a menu at its top-left: the person's own, and Forge's. */
export function PagePicker({
  pages,
  page,
  showPage,
  pageActions,
  movingFrames
}: {
  pages: PageItem[]
  page: string
  showPage: (id: string) => void
  pageActions: ReturnType<typeof usePageActions>
  movingFrames: boolean
}): React.JSX.Element {
  const picker = usePagePicker({ pages, page, showPage, pageActions, movingFrames })
  const { confirmPage, setConfirmPage } = pageActions
  const current = pages.find((p) => p.id === page)
  const { yours, forge } = picker.groups
  return (
    <div className="absolute top-3 left-3 z-[36]" onMouseDown={(e) => e.stopPropagation()}>
      <Popover open={picker.open} onOpenChange={picker.setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className={TOP_BUTTON}
            title="Pages"
            data-testid="page-picker"
            onMouseEnter={picker.openWhileDragging}
          >
            <PageIcon page={current} />
            {current?.name}
            <em className="text-[12.5px] not-italic text-text-faint">{current?.count}</em>
            <ChevronDown className="size-2.5! text-text-faint!" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" sideOffset={6} className="w-60 p-1.5">
          <Command
            shouldFilter={false}
            value={picker.active}
            onValueChange={picker.setActive}
            className="bg-transparent"
          >
            <Input
              autoFocus
              aria-label="Find a page"
              placeholder="Find a page"
              value={picker.query}
              onChange={(e) => picker.setQuery(e.target.value)}
              className={cn(FIELD, 'mb-1 px-2.5')}
            />
            <CommandList className="max-h-[360px]">
              {yours.length > 0 && (
                <CommandGroup heading="Your pages" className={GROUP}>
                  {yours.map((p) => (
                    <PagePickerRow key={p.id} p={p} current={page} picker={picker} />
                  ))}
                </CommandGroup>
              )}
              {yours.length > 0 && forge.length > 0 && (
                <CommandSeparator className="mx-1 my-[5px] bg-line" />
              )}
              {forge.length > 0 && (
                <CommandGroup heading="Forge’s pages" className={GROUP}>
                  {forge.map((p) => (
                    <PagePickerRow key={p.id} p={p} current={page} picker={picker} />
                  ))}
                </CommandGroup>
              )}
              <CommandSeparator alwaysRender className="mx-1 my-[5px] bg-line" />
              <CommandItem
                value="__new"
                className="gap-[9px] px-2 py-1.5 text-[13.5px] leading-5 text-paper data-[selected=true]:bg-ink-3 [&_svg]:size-3.5 [&_svg]:text-paper!"
                onSelect={picker.addPage}
              >
                <Plus /> New page
              </CommandItem>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {confirmPage && (
        <DeletePageDialog
          page={pages.find((x) => x.id === confirmPage) ?? null}
          onCancel={() => setConfirmPage(null)}
          onDelete={(id) => {
            setConfirmPage(null)
            void pageActions.removePage(id)
          }}
        />
      )}
    </div>
  )
}
