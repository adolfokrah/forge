import { useAttachments } from '@renderer/features/attachments/useAttachments'
import type { Queued } from '@renderer/stores/queue'
import { useChatPrefs } from './useChatPrefs'
import { useComposerKeys } from './useComposerKeys'
import { useComposerModel } from './useComposerModel'
import { useDraftText } from './useDraftText'
import { useMessageOptions } from './useMessageOptions'
import { useMessageQueue } from './useMessageQueue'
import { useReply } from './useReply'
import { useSkillMenu } from './useSkillMenu'
import { useSubmitMessage } from './useSubmitMessage'

/** Everything the chat box shows and does, from the hooks for each concern. */
export function useComposer(projectId: string): {
  text: string
  type: (text: string) => void
  placeholder: string
  att: ReturnType<typeof useAttachments>
  model: ReturnType<typeof useComposerModel>['model']
  blocked: boolean
  working: boolean
  submit: () => void
  stop: () => void
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
  reloadSkills: () => void
  query: string | null
  skillItems: ReturnType<typeof useSkillMenu>['skillItems']
  skillIndex: number
  pickSkill: (name: string) => void
  manageSkills: () => void
  queued: Queued[]
  sendNow: (id: string) => void
  clearQueue: () => void
  editQueued: (q: Queued) => void
  removeQueued: (q: Queued) => void
} {
  const { lastStatus, working, cancel } = useReply(projectId)
  const { model, blocked } = useComposerModel(projectId)
  const { keep } = useChatPrefs(projectId)
  const { text, setText } = useDraftText()
  const att = useAttachments(projectId)
  const { reloadSkills, openSettings, query, skillItems, skillIndex, setSkillIndex, pickSkill } =
    useSkillMenu({ projectId, modelId: model?.id ?? null, text, setText })
  const { effort, planFirst, target, motionVideo } = useMessageOptions(projectId)
  const { queued, queue, sendNow } = useMessageQueue({ projectId, lastStatus, blocked })
  const { submit: sendOrQueue } = useSubmitMessage({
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
    target,
    motionVideo
  })
  // An older chat keeps the choices it's used with, so picks in other chats don't move it.
  const submit = (): void => {
    keep()
    sendOrQueue()
  }
  const { onKeyDown } = useComposerKeys({
    query,
    skillItems,
    skillIndex,
    setSkillIndex,
    pickSkill,
    setText,
    submit
  })
  return {
    text,
    type: (t) => {
      setText(t)
      setSkillIndex(0)
    },
    placeholder: working
      ? 'Queue another message, it sends when the AI finishes'
      : planFirst
        ? 'Describe the change, Forge plans it first. / for actions'
        : 'Ask for a change, / for actions',
    att,
    model,
    blocked,
    working,
    submit,
    stop: () => cancel(projectId),
    onKeyDown,
    reloadSkills,
    query,
    skillItems,
    skillIndex,
    pickSkill,
    manageSkills: () => {
      setText('')
      openSettings('skills')
    },
    queued,
    sendNow,
    clearQueue: () => queue.clear(projectId),
    // The words and the attachments go back in the box, to change and send again.
    editQueued: (q) => {
      queue.remove(projectId, q.id)
      setText(q.text)
      att.restore(q.drafts)
    },
    removeQueued: (q) => queue.remove(projectId, q.id)
  }
}
