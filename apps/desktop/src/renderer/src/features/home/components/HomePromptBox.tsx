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
import { MicButton } from '@renderer/features/voice/components/MicButton'
import { VoiceLive } from '@renderer/features/voice/components/VoiceLive'
import { useVoiceInput } from '@renderer/features/voice/hooks/useVoiceInput'
import { useSendAfterVoice } from '@renderer/features/voice/hooks/useSendAfterVoice'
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
  const voice = useVoiceInput(prompt, setPrompt)
  const sending = useSendAfterVoice(voice, () => void start(), 'home')
  return (
    <InputGroup
      className="h-auto w-full max-w-[640px] flex-col items-stretch rounded-[16px] border-line-strong bg-ink-hover px-[14px] pt-4 pb-[10px] has-[[data-slot=input-group-control]:focus-visible]:border-line-strong has-[[data-slot=input-group-control]:focus-visible]:ring-0 dark:bg-ink-hover"
      {...dropHandlers((f) => void att.addFiles(f))}
    >
      <AttachmentTray drafts={att.drafts} error={att.error} onRemove={att.remove} />
      <InputGroupTextarea
        rows={2}
        autoFocus
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        // Read-only while the words are being written in, so typed edits aren't replaced.
        readOnly={voice.phase !== 'idle'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) sending.send()
        }}
        placeholder={box.placeholder}
        className="min-h-[52px] px-0.5 pt-0 pb-[28px] text-[16px] leading-[1.6] text-paper placeholder:text-text-faint"
      />
      <VoiceLive voice={voice} />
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
        <MicButton voice={voice} />
        <Button
          size="icon"
          title={box.kind === 'motion' ? 'Make the video (⌘↵)' : 'Start building (⌘↵)'}
          aria-label={box.kind === 'motion' ? 'Make the video' : 'Start building'}
          className="size-7 rounded-full"
          disabled={!prompt.trim() || !model || busy || blocked}
          onClick={sending.send}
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
