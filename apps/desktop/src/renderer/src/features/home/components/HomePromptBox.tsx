import { ArrowUp, CircleNotch as LoaderCircle } from '@phosphor-icons/react'
import { ModelPicker } from '@renderer/components/ModelPicker'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea
} from '@renderer/components/ui/input-group'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { AttachButton, AttachmentTray } from '@renderer/features/attachments/Attachments'
import { dropHandlers } from '@renderer/features/attachments/useAttachments'
import type { useNewProject } from '../hooks/useNewProject'
import { PermissionsMenu } from '@renderer/features/chat/components/PermissionsMenu'
import { useNewProjectPermissionsMenu } from '@renderer/features/chat/hooks/usePermissionsMenu'
import { SourcePicker } from './SourcePicker'

/** Home's prompt box: attachments, where the files go, the model, the prompt and Send. */
export function HomePromptBox({
  box,
  pickGithub
}: {
  box: ReturnType<typeof useNewProject>
  pickGithub: () => void
}): React.JSX.Element {
  const { prompt, setPrompt, att, model, busy, blocked, source, start } = box
  const permissions = useNewProjectPermissionsMenu()
  return (
    <InputGroup
      className="h-auto w-full max-w-[640px] flex-col items-stretch rounded-[16px] border-line-strong bg-ink-2 px-[14px] pt-4 pb-[10px] shadow-[0_-20px_40px_-20px_var(--shade)] has-[[data-slot=input-group-control]:focus-visible]:border-line-strong has-[[data-slot=input-group-control]:focus-visible]:ring-0 dark:bg-ink-2"
      {...dropHandlers((f) => void att.addFiles(f))}
    >
      <AttachmentTray drafts={att.drafts} error={att.error} onRemove={att.remove} />
      <InputGroupTextarea
        rows={2}
        autoFocus
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void start()
        }}
        placeholder={
          source
            ? 'What should the AI do with it? Describe it in your own words…'
            : 'A website for my bakery in Osu, with the menu and opening hours…'
        }
        className="min-h-[52px] px-0.5 pt-0 pb-[28px] text-[16px] leading-[1.6] text-paper placeholder:text-text-faint"
      />
      <InputGroupAddon
        align="block-end"
        className="gap-1 p-0 text-[13px] font-normal text-text-faint"
      >
        <AttachButton scope="home" onFiles={(f) => void att.addFiles(f)} onLink={att.addLink} />
        <SourcePicker
          source={source}
          pickFolder={() => void box.pickFolder()}
          pickGithub={pickGithub}
          clearSource={box.clearSource}
        />
        <Separator orientation="vertical" className="mx-0.5 h-4! bg-line" />
        <ModelPicker />
        <span className="flex-1" />
        <PermissionsMenu menu={permissions} />
        <Button
          size="icon"
          title="Start building (⌘↵)"
          aria-label="Start building"
          className="size-7 rounded-full"
          disabled={!prompt.trim() || !model || busy || blocked}
          onClick={() => void start()}
        >
          {busy ? (
            <LoaderCircle className="size-[15px] animate-spin" />
          ) : (
            <ArrowUp className="size-[15px]" />
          )}
        </Button>
      </InputGroupAddon>
    </InputGroup>
  )
}
