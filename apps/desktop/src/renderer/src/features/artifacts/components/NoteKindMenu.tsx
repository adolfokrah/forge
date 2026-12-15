import type { ArtifactNoteKind } from '@shared/models'
import { CaretDown as ChevronDown } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { Icon } from '@renderer/components/ui/Icon'
import { KIND, MOTIONS, motionName } from '../lib/constants'

/** What kind of note it is (an animation, a rule, a comment), with ready-made animations to start from. */
export function NoteKindMenu({
  kind,
  setKind,
  setText
}: {
  kind: ArtifactNoteKind
  setKind: (kind: ArtifactNoteKind) => void
  setText: (text: string) => void
}): React.JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          title="Kind of note"
          className="ml-auto h-5 gap-1 rounded-[5px] px-1.5 text-[12px] font-normal text-text-faint"
        >
          {KIND[kind].label}
          <ChevronDown className="size-2.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuRadioGroup value={kind} onValueChange={(v) => setKind(v as ArtifactNoteKind)}>
          {(Object.keys(KIND) as ArtifactNoteKind[]).map((k) => (
            <DropdownMenuRadioItem key={k} value={k} className="text-[13.5px]">
              <Icon name={KIND[k].icon} size={13} />
              {KIND[k].label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[12px] text-text-faint">
          Animation ideas
        </DropdownMenuLabel>
        {MOTIONS.map((m) => (
          <DropdownMenuItem
            key={m}
            className="text-[13.5px]"
            onSelect={() => {
              setKind('animation')
              setText(m)
            }}
          >
            {motionName(m)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
