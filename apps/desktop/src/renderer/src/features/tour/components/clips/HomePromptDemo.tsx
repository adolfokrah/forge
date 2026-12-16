import { CaretDown as ChevronDown, Folder, Plus } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { InputGroup, InputGroupAddon } from '@renderer/components/ui/input-group'
import { Separator } from '@renderer/components/ui/separator'
import { SELECT_ICON } from '@renderer/features/chat/lib/classes'
import { DemoModelButton } from '../app/DemoModelButton'
import { DemoPermissionsButton } from '../app/DemoPermissionsButton'
import { DemoSendButton } from '../app/DemoSendButton'
import { TypedText } from '../app/TypedText'

/** Home's prompt box, drawn with the app's own parts: what's typed, where it goes, the model, Send. */
export function HomePromptDemo({
  text,
  focused
}: {
  text: string
  focused: boolean
}): React.JSX.Element {
  return (
    <InputGroup
      className="h-auto w-full max-w-[640px] flex-col items-stretch rounded-[16px] border-line-strong bg-ink-2 px-[14px] pt-4 pb-[10px] dark:bg-ink-2"
      data-tour="home-prompt"
    >
      <TypedText
        className="min-h-[52px] w-full px-0.5 pt-0 pb-[28px] text-[16px] leading-[1.6] whitespace-pre-wrap text-paper"
        text={text}
        focused={focused}
        placeholder="A website for my bakery in Osu, with the menu and opening hours…"
      />
      <InputGroupAddon
        align="block-end"
        className="gap-1 p-0 text-[13px] font-normal text-text-faint"
      >
        <Button variant="ghost" size="icon" tabIndex={-1} className={SELECT_ICON}>
          <Plus className="size-[15px]" />
        </Button>
        <Button
          variant="ghost"
          tabIndex={-1}
          className="h-7 max-w-[220px] gap-1.5 rounded-[8px] px-2 text-[13.5px] font-normal text-text-muted has-[>svg]:px-2"
        >
          <Folder className="size-3.5" />
          <span className="truncate">New project</span>
          <ChevronDown className="size-2.5 text-text-faint" />
        </Button>
        <Separator orientation="vertical" className="mx-0.5 h-4! bg-line" />
        <DemoModelButton />
        <span className="flex-1" />
        <DemoPermissionsButton />
        <span data-tour="home-send">
          <DemoSendButton ready={!!text} />
        </span>
      </InputGroupAddon>
    </InputGroup>
  )
}
