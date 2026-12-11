import { useState } from 'react'
import type { SyncResult } from '@shared/models'
import { useChat } from '@renderer/stores/chat'
import { useCurrentModel } from '@renderer/queries/models'
import { finishMerge, keepMyVersion, startAiMerge } from '@renderer/queries/github'
import { onAgentEvent } from '@renderer/queries/agents'

/** Settles changes made on both sides: keep this version, or let the AI combine them. */
export function useConflictResolution(
  projectId: string,
  onClose: (result?: SyncResult) => void
): {
  busy: null | 'mine' | 'ai'
  error: string | null
  keepMine: () => Promise<void>
  letAi: () => Promise<void>
} {
  const send = useChat((s) => s.send)
  const model = useCurrentModel()
  const [busy, setBusy] = useState<null | 'mine' | 'ai'>(null)
  const [error, setError] = useState<string | null>(null)

  const keepMine = async (): Promise<void> => {
    setBusy('mine')
    const res = await keepMyVersion(projectId)
    setBusy(null)
    if (res.success) onClose(res.data)
    else setError(res.error.message)
  }

  // The AI edits the conflicted files in chat; when its reply ends, Forge finishes the merge.
  const letAi = async (): Promise<void> => {
    if (!model) return setError('Pick an AI model first.')
    setBusy('ai')
    const start = await startAiMerge(projectId)
    if (!start.success) {
      setBusy(null)
      return setError(start.error.message)
    }
    if (!start.data.prompt) {
      setBusy(null)
      return onClose()
    }
    const off = onAgentEvent(async (e) => {
      if (e.projectId !== projectId || e.event.type !== 'done') return
      off()
      const res = await finishMerge(projectId)
      setBusy(null)
      if (res.success && res.data.ok) onClose(res.data)
      else
        setError(
          res.success
            ? 'Some conflicts are still there. Ask the AI to finish them, then Sync again.'
            : res.error.message
        )
    })
    await send(projectId, start.data.prompt, model.id)
  }

  return { busy, error, keepMine, letAi }
}
