import { ModelPicker } from '@renderer/components/ModelPicker'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea
} from '@renderer/components/ui/input-group'
import { AttachButton, AttachmentTray } from '@renderer/features/attachments/Attachments'
import { dropHandlers, useAttachments } from '@renderer/features/attachments/useAttachments'
import { useComposerKeys } from '../hooks/useComposerKeys'
import { useComposerModel } from '../hooks/useComposerModel'
import { useDraftText } from '../hooks/useDraftText'
import { useMessageOptions } from '../hooks/useMessageOptions'
import { useMessageQueue } from '../hooks/useMessageQueue'
import { useReply } from '../hooks/useReply'
import { useSkillMenu } from '../hooks/useSkillMenu'
import { useSubmitMessage } from '../hooks/useSubmitMessage'
import { LimitNotice } from '../LimitNotice'
import { EffortPicker } from './EffortPicker'
import { PlanFirstToggle } from './PlanFirstToggle'
import { QueueList } from './QueueList'
import { SendButtons } from './SendButtons'
import { SkillMenu } from './SkillMenu'

/** The chat box: what to ask, attachments, options, the "/" menu and the queue. */
export function Composer({ projectId }: { projectId: string }): React.JSX.Element {
  const { lastStatus, working, cancel } = useReply(projectId)
  const { model, blocked } = useComposerModel()
  const { text, setText } = useDraftText()
  const att = useAttachments(projectId)
  const { reloadSkills, openSettings, query, skillItems, skillIndex, setSkillIndex, pickSkill } =
    useSkillMenu({ projectId, modelId: model?.id ?? null, text, setText })
  const { effort, planFirst, setEffort, setPlanFirst, target } = useMessageOptions(projectId)
  const { queued, queue, sendQueued } = useMessageQueue({ projectId, lastStatus, blocked })
  const { submit } = useSubmitMessage({
    projectId,
    text,
    setText,
    att,
    model,
    blocked,
    working,
    queued,
    queue,
    effort,
    planFirst,
    target
  })
  const { onKeyDown } = useComposerKeys({
    query,
    skillItems,
    skillIndex,
    setSkillIndex,
    pickSkill,
    setText,
    submit
  })

  return (
    <div className="composer">
      <LimitNotice model={model} />
      {queued.length > 0 && (
        <QueueList
          queued={queued}
          working={working}
          sendQueued={sendQueued}
          onEdit={(q) => {
            queue.remove(projectId, q.id)
            setText(q.text)
          }}
          onRemove={(q) => queue.remove(projectId, q.id)}
        />
      )}
      <InputGroup className="prompt-box" {...dropHandlers((f) => void att.addFiles(f))}>
        {query !== null && (
          <SkillMenu
            items={skillItems}
            active={Math.min(skillIndex, Math.max(0, skillItems.length - 1))}
            onPick={(c) => pickSkill(c.name)}
            onManage={() => {
              setText('')
              openSettings('skills')
            }}
          />
        )}
        {(att.drafts.length > 0 || att.error) && (
          <InputGroupAddon align="block-start" className="p-0">
            <AttachmentTray drafts={att.drafts} error={att.error} onRemove={att.remove} />
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          placeholder={
            working
              ? 'Queue another message… (sends when Forge finishes)'
              : planFirst
                ? 'Describe the change. Forge plans it first… (/ for skills)'
                : 'Ask for a change… (/ for skills and commands)'
          }
          value={text}
          onFocus={reloadSkills}
          onChange={(e) => {
            setText(e.target.value)
            setSkillIndex(0)
          }}
          onKeyDown={onKeyDown}
        />
        <InputGroupAddon align="block-end" className="prompt-toolbar cursor-default">
          <AttachButton
            scope={projectId}
            onFiles={(f) => void att.addFiles(f)}
            onLink={att.addLink}
          />
          <EffortPicker value={effort} onChange={setEffort} />
          <PlanFirstToggle planFirst={planFirst} setPlanFirst={setPlanFirst} />

          <span className="spacer" />
          <ModelPicker up />
          <SendButtons
            working={working}
            text={text}
            model={model}
            blocked={blocked}
            submit={submit}
            stop={() => cancel(projectId)}
          />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
