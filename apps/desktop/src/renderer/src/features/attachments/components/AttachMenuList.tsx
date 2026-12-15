import { File, Globe } from '@phosphor-icons/react'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut
} from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import { MENU_LABEL, MENU_OPTION, MENU_TILE } from '@renderer/features/chat/lib/classes'
import { FigmaSteps } from './FigmaSteps'
import { LinkForm } from './LinkForm'

/** The "+" menu (.attm): Files (⌘U), Website link with its field in place, and Figma design. */
export function AttachMenuList({
  onFiles,
  linkOpen,
  onLink,
  link,
  setLink,
  submitLink,
  onChooseFigma
}: {
  onFiles: () => void
  linkOpen: boolean
  onLink: () => void
  link: string
  setLink: (text: string) => void
  submitLink: (e: React.FormEvent) => void
  onChooseFigma: () => void
}): React.JSX.Element {
  return (
    <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-[330px] p-[6px]">
      <DropdownMenuLabel className={cn(MENU_LABEL, 'mx-0 mt-[4px] mb-[6px] p-0 px-[8px]')}>
        Add to your message
      </DropdownMenuLabel>
      <DropdownMenuItem className={cn(MENU_OPTION, 'p-[8px]')} onSelect={onFiles}>
        <span className={MENU_TILE}>
          <File className="size-[15px]" />
        </span>
        <span className="min-w-0 flex-1">
          Files
          <small className="mt-[2px] block text-[12.5px] leading-[1.4] text-text-faint">
            Images, PDFs, documents, data or code. You can also paste or drop them.
          </small>
        </span>
        <DropdownMenuShortcut className="font-mono text-[12px] tracking-normal text-text-faint">
          ⌘U
        </DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem
        className={cn(MENU_OPTION, 'p-[8px]', linkOpen && 'bg-ink-3')}
        onSelect={(e) => {
          e.preventDefault()
          onLink()
        }}
      >
        <span className={MENU_TILE}>
          <Globe className="size-[15px]" />
        </span>
        <span className="min-w-0 flex-1">
          Website link
          <small className="mt-[2px] block text-[12.5px] leading-[1.4] text-text-faint">
            Forge takes a screenshot to use as a reference.
          </small>
        </span>
      </DropdownMenuItem>
      {linkOpen && <LinkForm link={link} setLink={setLink} onSubmit={submitLink} />}
      <FigmaSteps onChoose={onChooseFigma} onPickFiles={onFiles} />
    </DropdownMenuContent>
  )
}
