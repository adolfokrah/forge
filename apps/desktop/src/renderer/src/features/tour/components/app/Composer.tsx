import { Plus } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { InputGroup, InputGroupAddon } from '@renderer/components/ui/input-group'
import { Separator } from '@renderer/components/ui/separator'
import { AttachmentTray } from '@renderer/features/attachments/Attachments'
import type { Draft } from '@renderer/features/attachments/types'
import { SELECT_ICON } from '@renderer/features/chat/lib/classes'
import { cn } from '@renderer/lib/cn'
import { DemoModelButton } from './DemoModelButton'
import { DemoPermissionsButton } from './DemoPermissionsButton'
import { DemoSendButton } from './DemoSendButton'
import { TypedText } from './TypedText'

/** The project's chat box, drawn with the app's own parts: attach, model, permissions and send. */
export function Composer({
  text,
  focused,
  attachment,
  wide
}: {
  text: string
  focused: boolean
  /** A picked part of the page or player, as the app's attachment chip. */
  attachment: Draft | null
  /** The chat has the whole width: the box is centred like the app's. */
  wide: boolean
}): React.JSX.Element {
  return (
    <div className={cn('flex-none px-[12px] pb-[12px]', wide && 'mx-auto w-full max-w-[820px]')}>
      <InputGroup
        className={cn(
          'relative h-auto flex-col items-stretch gap-0 rounded-[16px] border-line-strong bg-ink-2 px-[12px] pt-[12px] pb-[8px] shadow-[0_-20px_40px_-20px_var(--shade)] dark:bg-ink-2',
          focused && 'border-[color-mix(in_srgb,var(--paper)_30%,transparent)]'
        )}
        data-tour="composer"
      >
        {attachment && (
          <InputGroupAddon align="block-start" className="cursor-default p-0">
            <AttachmentTray drafts={[attachment]} error={null} />
          </InputGroupAddon>
        )}
        <TypedText
          className="min-h-[36px] w-full px-[2px] pt-0 pb-[16px] text-[14px] leading-[1.5] whitespace-pre-wrap text-paper"
          text={text}
          focused={focused}
          placeholder="Ask for a change, / for actions"
        />
        <InputGroupAddon
          align="block-end"
          className="cursor-default gap-[4px] p-0 text-[13px] font-normal text-text-faint"
        >
          <Button variant="ghost" size="icon" tabIndex={-1} className={SELECT_ICON}>
            <Plus className="size-[15px]" />
          </Button>
          <DemoModelButton />
          <span className="flex-1" />
          <DemoPermissionsButton />
          <Separator
            orientation="vertical"
            className="mx-[2px] h-4 bg-line data-[orientation=vertical]:h-4"
          />
          <DemoSendButton ready={!!text} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
