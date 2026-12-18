import { useChat } from '@renderer/stores/chat'
import { useCurrentModel } from '@renderer/queries/models'
import { aiMergeRequest, finishMerge } from '@renderer/queries/github'
import { onAgentEvent } from '@renderer/queries/agents'

/**
 * A clash with GitHub, handed to the AI: it merges with git in the chat (the person
 * approves each command there), and when its reply ends Forge uploads the result.
 */
export function useAiMerge(
  projectId: string,
  flash: (note: string) => void,
  refresh: () => Promise<void>
): { mergeWithAi: (files: string[]) => Promise<void> } {
  const send = useChat((s) => s.send)
  const model = useCurrentModel()

  const mergeWithAi = async (files: string[]): Promise<void> => {
    if (!model)
      return flash('Changes on GitHub clash with yours. Pick an AI model to combine them.')
    const req = await aiMergeRequest(projectId, files)
    if (!req.success) return flash(req.error.message)
    flash('Changes on GitHub clash with yours: the AI is combining them in the chat')
    const off = onAgentEvent(async (e) => {
      if (e.projectId !== projectId || e.event.type !== 'done') return
      off()
      const res = await finishMerge(projectId)
      flash(
        !res.success
          ? res.error.message
          : res.data.ok
            ? 'Combined and synced'
            : 'The merge isn’t finished yet. Ask the AI to finish it, then sync again.'
      )
      await refresh()
    })
    await send(projectId, req.data.prompt, model.id)
  }

  return { mergeWithAi }
}
