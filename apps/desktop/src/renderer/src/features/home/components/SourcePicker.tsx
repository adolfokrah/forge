import { CaretDown as ChevronDown, Folder, Plus } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  Command,
  CommandGroup,
  CommandList,
  CommandSeparator
} from '@renderer/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { cn } from '@renderer/lib/cn'
import type { HomeSource } from '../hooks/useNewProject'
import { useSourcePicker } from '../hooks/useSourcePicker'
import { sourceLabel } from '../lib/home-copy'
import { MENU_HEADINGS } from '../lib/classes'
import { SourceOption } from './SourceOption'

/**
 * Where the project's files are kept: a new folder Forge makes, a folder on this computer,
 * or a GitHub repository. It only picks; nothing opens until the person sends their prompt.
 */
export function SourcePicker({
  source,
  pickFolder,
  pickGithub,
  clearSource
}: {
  source: HomeSource | null
  pickFolder: () => void
  pickGithub: () => void
  clearSource: () => void
}): React.JSX.Element {
  const { open, setOpen, choose } = useSourcePicker()
  const { label, where } = sourceLabel(source)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          title={where ?? 'Where your project files are kept'}
          className="h-7 max-w-[220px] gap-1.5 rounded-[8px] px-2 text-[13.5px] font-normal text-text-muted has-[>svg]:px-2 data-[state=open]:bg-ink-3 data-[state=open]:text-paper"
        >
          {source?.kind === 'github' ? (
            <Icon name="github" size={14} />
          ) : (
            <Folder className="size-3.5" />
          )}
          <span className="truncate">{label}</span>
          <ChevronDown className="size-2.5 text-text-faint" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={8} className="w-[320px] p-1.5">
        <Command className={cn('bg-transparent', MENU_HEADINGS)}>
          <CommandList className="max-h-none">
            <CommandGroup heading="Start fresh" className="p-0">
              <SourceOption
                icon={<Plus />}
                title="New project"
                detail="Forge makes a new folder for it on this computer"
                selected={!source}
                onSelect={choose(clearSource)}
              />
            </CommandGroup>
            <CommandSeparator className="mx-1 my-1.5" />
            <CommandGroup heading="Use what you have" className="p-0">
              <SourceOption
                icon={<Folder />}
                title="Local folder…"
                detail={source?.kind === 'folder' ? source.path : 'Pick a folder on this computer'}
                selected={source?.kind === 'folder'}
                opensMore
                onSelect={choose(pickFolder)}
              />
              <SourceOption
                icon={<Icon name="github" />}
                title="GitHub repository"
                detail={
                  source?.kind === 'github'
                    ? source.fullName
                    : 'Copy one of your repos to this computer'
                }
                selected={source?.kind === 'github'}
                opensMore
                onSelect={choose(pickGithub)}
              />
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
