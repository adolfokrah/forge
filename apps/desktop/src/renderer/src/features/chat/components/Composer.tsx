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
import { useComposer } from '../hooks/useComposer'
import { useComposerFocus } from '../hooks/useComposerFocus'
import { usePermissionsMenu } from '../hooks/usePermissionsMenu'
import { useBackgroundTasks } from '../hooks/useBackgroundTasks'
import { BackgroundPanel } from './BackgroundPanel'
import { PermissionsMenu } from './PermissionsMenu'
import { QueueList } from './QueueList'
import { SendButtons } from './SendButtons'
import { SkillMenu } from './SkillMenu'

/** The chat box (.composer): what to ask, attachments, model, permissions, the "/" menu, the queue and background work. */
export function Composer({ projectId }: { projectId: string }): React.JSX.Element {
  const c = useComposer(projectId)
  const input = useComposerFocus(projectId)
  const permissions = usePermissionsMenu(projectId)
  const background = useBackgroundTasks(projectId)
  return (
    <div className="flex-none px-[12px] pb-[12px] group-data-[wide]/chat:mx-auto group-data-[wide]/chat:w-full group-data-[wide]/chat:max-w-[820px]">
      {background.length > 0 && <BackgroundPanel tasks={background} stop={c.stop} />}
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
          onKeyDown={c.onKeyDown}
          className="min-h-[36px] px-[2px] pt-0 pb-[16px] text-[14px] leading-[1.5] text-paper placeholder:text-text-faint"
        />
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
          <ModelPicker />
          <span className="flex-1" />
          <PermissionsMenu menu={permissions} />
          <Separator
            orientation="vertical"
            className="mx-[2px] h-4 bg-line data-[orientation=vertical]:h-4"
          />
          <SendButtons
            working={c.working}
            text={c.text}
            model={c.model}
            blocked={c.blocked}
            submit={c.submit}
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
