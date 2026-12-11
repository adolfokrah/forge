import { useState } from 'react'
import type { ModelOption } from '@shared/models'
import { useCreateProject, useOpenFolder } from '@renderer/queries/projects'
import { useCurrentModel } from '@renderer/queries/models'
import { useBlocked } from '@renderer/queries/usage'
import { useChat } from '@renderer/stores/chat'
import { useUi } from '@renderer/stores/ui'
import { toSent, useAttachments } from '@renderer/features/attachments/useAttachments'

/** Home's prompt: start a new project from it (with attachments), or open a folder instead. */
export function useNewProject(): {
  prompt: string
  setPrompt: (text: string) => void
  att: ReturnType<typeof useAttachments>
  model: ModelOption | null
  busy: boolean
  blocked: boolean
  error: string | null
  start: () => Promise<void>
  openFromComputer: () => Promise<void>
} {
  const [prompt, setPrompt] = useState('')
  const att = useAttachments('home')
  const create = useCreateProject()
  const openFolder = useOpenFolder()
  const busy = create.isPending
  const error = (create.error ?? openFolder.error)?.message ?? null
  const model = useCurrentModel()
  const blocked = useBlocked(model)
  const send = useChat((s) => s.send)
  const go = useUi((s) => s.go)

  const start = async (): Promise<void> => {
    const text = prompt.trim()
    if (!text || !model || busy || blocked) return
    openFolder.reset()
    const project = await create.mutateAsync(text).catch(() => null)
    if (!project) return
    const inputs = att.toInputs()
    const shown = toSent(att.drafts)
    att.clear()
    setPrompt('')
    go('project')
    void send(project.id, text, model.id, { inputs, shown })
  }

  const openFromComputer = async (): Promise<void> => {
    create.reset()
    const p = await openFolder.mutateAsync().catch(() => null)
    if (p) go('project')
  }

  return { prompt, setPrompt, att, model, busy, blocked, error, start, openFromComputer }
}
