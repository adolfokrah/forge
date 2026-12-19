import { ModelPicker } from '@renderer/components/ModelPicker'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea
} from '@renderer/components/ui/input-group'
import { Separator } from '@renderer/components/ui/separator'
import {
  AttachButton,
  AttachmentCount,
  AttachmentTray
} from '@renderer/features/attachments/Attachments'
import { dropHandlers } from '@renderer/features/attachments/useAttachments'
import { cn } from '@renderer/lib/cn'
import { MicButton } from '@renderer/features/voice/components/MicButton'
import { VoiceLive } from '@renderer/features/voice/components/VoiceLive'
import { useVoiceInput } from '@renderer/features/voice/hooks/useVoiceInput'
import { useSendAfterVoice } from '@renderer/features/voice/hooks/useSendAfterVoice'
import { useComposer } from '../hooks/useComposer'
import { useComposerFocus } from '../hooks/useComposerFocus'
import { useChatPrefs } from '../hooks/useChatPrefs'
import { usePermissionsMenu } from '../hooks/usePermissionsMenu'
import { PermissionsMenu } from './PermissionsMenu'
import { QueueList } from './QueueList'
import { SendButtons } from './SendButtons'
import { SkillMenu } from './SkillMenu'

/** The chat box (.composer): what to ask, attachments, model, permissions, the "/" menu and the queue. */
export function Composer({ projectId }: { projectId: string }): React.JSX.Element {
  const c = useComposer(projectId)
  const input = useComposerFocus(projectId)
  const chat = useChatPrefs(projectId)
  const permissions = usePermissionsMenu(chat)
  const voice = useVoiceInput(c.text, c.type)
  const sending = useSendAfterVoice(voice, c.submit, chat.chatId || projectId)
  return (
    <div className="flex-none px-[12px] pb-[12px] group-data-[wide]/chat:mx-auto group-data-[wide]/chat:w-full group-data-[wide]/chat:max-w-[820px]">
      {c.queued.length > 0 && (
        <QueueList
          queued={c.queued}
          working={c.working}
          sendNow={c.sendNow}
          clear={c.clearQueue}
          onEdit={c.editQueued}
          onRemove={c.removeQueued}
        />
      )}
      <InputGroup
        data-testid="composer"
        className={cn(
          'relative h-auto flex-col items-stretch gap-0 rounded-[16px] border-line-strong bg-ink-hover px-[12px] pt-[12px] pb-[8px] dark:bg-ink-hover',
          'has-[[data-slot=input-group-control]:focus-visible]:border-[color-mix(in_srgb,var(--paper)_30%,transparent)] has-[[data-slot=input-group-control]:focus-visible]:ring-0'
        )}
        // Drops are caught by the whole chat column (ChatPane); pasting stays here.
        onPaste={dropHandlers((f) => void c.att.addFiles(f)).onPaste}
      >
        {c.query !== null && (
          <SkillMenu
            items={c.skillItems}
            active={Math.min(c.skillIndex, Math.max(0, c.skillItems.length - 1))}
            onPick={(cmd) => c.pickSkill(cmd.name)}
            onManage={c.manageSkills}
          />
        )}
        {(c.att.drafts.length > 0 || c.att.error) && (
          <InputGroupAddon align="block-start" className="cursor-default p-0">
            <AttachmentTray drafts={c.att.drafts} error={c.att.error} onRemove={c.att.remove} />
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          ref={input}
          data-testid="chat-input"
          placeholder={c.placeholder}
          value={c.text}
          onFocus={c.reloadSkills}
          onChange={(e) => c.type(e.target.value)}
          onKeyDown={(e) => sending.onKeyDown(e, () => c.onKeyDown(e))}
          // Read-only while the words are being written in, so typed edits aren't replaced.
          readOnly={voice.phase !== 'idle'}
          className="min-h-[36px] px-[2px] pt-0 pb-[16px] text-[14px] leading-[1.5] text-paper placeholder:text-text-faint"
        />
        <VoiceLive voice={voice} />
        <AttachmentCount count={c.att.drafts.length} />
        <InputGroupAddon
          align="block-end"
          className="cursor-default gap-[4px] p-0 text-[13px] font-normal text-text-faint"
        >
          <AttachButton
            scope={projectId}
            onFiles={(f) => void c.att.addFiles(f)}
            onLink={c.att.addLink}
          />
          <ModelPicker chat={chat} />
          <span className="flex-1" />
          <PermissionsMenu menu={permissions} />
          <Separator
            orientation="vertical"
            className="mx-[2px] h-4 bg-line data-[orientation=vertical]:h-4"
          />
          <MicButton voice={voice} />
          <SendButtons
            working={c.working}
            text={c.text}
            model={c.model}
            blocked={c.blocked}
            submit={sending.send}
            stop={c.stop}
          />
        </InputGroupAddon>
      </InputGroup>
      {c.working && c.text.trim() && (
        <p className="mx-[4px] mt-[6px] text-center text-[12px] text-text-faint">
          ↵ adds to the queue · it sends when the AI finishes
        </p>
      )}
    </div>
  )
}
