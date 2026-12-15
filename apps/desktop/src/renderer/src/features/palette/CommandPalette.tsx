import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList
} from '@renderer/components/ui/command'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { Kbd } from '@renderer/components/ui/kbd'
import { cn } from '@renderer/lib/cn'
import { usePalette } from './hooks/usePalette'
import { GROUP, INPUT_ROW, KEY, PANEL, SCRIM } from './lib/classes'
import { PaletteFooter } from './components/PaletteFooter'
import { PaletteRow } from './components/PaletteRow'

/** The command palette (⌘K): search every command and project, and run one. */
export function CommandPalette(): React.JSX.Element {
  const { palette, query, changeQuery, groups, setOpen, run } = usePalette()
  return (
    <Dialog open={palette} onOpenChange={setOpen}>
      <DialogContent showCloseButton={false} overlayClassName={SCRIM} className={PANEL}>
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search for a command or a project to open.
        </DialogDescription>
        <Command shouldFilter={false} loop className={cn('rounded-none bg-transparent', INPUT_ROW)}>
          <div className="relative">
            <CommandInput
              autoFocus
              aria-label="Type a command"
              placeholder="Type a command or a project"
              value={query}
              onValueChange={changeQuery}
              className="h-auto py-0 text-[15px] text-paper placeholder:text-text-faint"
            />
            <Kbd className={cn(KEY, 'absolute top-1/2 right-4 -translate-y-1/2')}>esc</Kbd>
          </div>
          <CommandList className="max-h-[min(440px,calc(100vh-240px))]">
            <CommandEmpty className="py-6 text-center text-[13px] text-text-faint">
              No matching commands
            </CommandEmpty>
            {groups.recentOnes.length > 0 && (
              <CommandGroup heading="Recently used" className={GROUP}>
                {groups.recentOnes.map((x) => (
                  <PaletteRow key={x.c.id} match={x} onRun={() => run(x.c)} />
                ))}
              </CommandGroup>
            )}
            {groups.rest.length > 0 && (
              <CommandGroup
                heading={groups.recentOnes.length > 0 ? 'Other commands' : undefined}
                className={cn(GROUP, groups.recentOnes.length === 0 && 'pt-1.5')}
              >
                {groups.rest.map((x) => (
                  <PaletteRow key={x.c.id} match={x} onRun={() => run(x.c)} />
                ))}
              </CommandGroup>
            )}
          </CommandList>
          <PaletteFooter />
        </Command>
      </DialogContent>
    </Dialog>
  )
}
