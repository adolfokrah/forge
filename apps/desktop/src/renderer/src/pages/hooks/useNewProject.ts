import { useState } from 'react'
import type { GitHubRepo, ModelOption, Project } from '@shared/models'
import {
  rememberProject,
  useAddFolderProject,
  useCreateProject,
  usePickFolder
} from '@renderer/queries/projects'
import { cloneRepo } from '@renderer/queries/github'
import { useCurrentModel } from '@renderer/queries/models'
import { useBlocked } from '@renderer/queries/usage'
import { useChat } from '@renderer/stores/chat'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { toSent, useAttachments } from '@renderer/features/attachments/useAttachments'

/** A folder or repository the first prompt should start from. */
export type HomeSource =
  { kind: 'folder'; path: string; name: string } | { kind: 'github'; fullName: string }

/**
 * Home's prompt. The person can attach a folder or a GitHub repository first; it is
 * only added as a project when they send their prompt, so an empty folder or an empty
 * repository is fine and nothing opens before they've said what to do with it.
 */
export function useNewProject(): {
  prompt: string
  setPrompt: (text: string) => void
  att: ReturnType<typeof useAttachments>
  model: ModelOption | null
  busy: boolean
  blocked: boolean
  error: string | null
  source: HomeSource | null
  pickFolder: () => Promise<void>
  pickGithub: (repo: GitHubRepo) => void
  clearSource: () => void
  start: () => Promise<void>
} {
  const [prompt, setPrompt] = useState('')
  const [source, setSource] = useState<HomeSource | null>(null)
  const [sourceError, setSourceError] = useState<string | null>(null)
  const [cloning, setCloning] = useState(false)
  const att = useAttachments('home')
  const create = useCreateProject()
  const addFolder = useAddFolderProject()
  const pick = usePickFolder()
  const busy = create.isPending || addFolder.isPending || cloning
  const error = sourceError ?? (create.error ?? addFolder.error)?.message ?? null
  const model = useCurrentModel()
  const blocked = useBlocked(model)
  const send = useChat((s) => s.send)
  const go = useUi((s) => s.go)

  const pickFolder = async (): Promise<void> => {
    setSourceError(null)
    const picked = await pick.mutateAsync().catch(() => null)
    if (picked) setSource({ kind: 'folder', path: picked.path, name: picked.name })
  }

  const pickGithub = (repo: GitHubRepo): void => {
    setSourceError(null)
    setSource({ kind: 'github', fullName: repo.fullName })
  }

  const clearSource = (): void => setSource(null)

  /** The project this prompt starts from: a folder, a cloned repository, or a new one. */
  const startProject = async (text: string): Promise<Project | null> => {
    if (source?.kind === 'folder') return addFolder.mutateAsync(source.path).catch(() => null)
    if (source?.kind === 'github') {
      setCloning(true)
      const res = await cloneRepo(source.fullName)
      setCloning(false)
      if (!res.success) {
        setSourceError(res.error.message)
        return null
      }
      rememberProject(res.data)
      useProjects.setState({ currentId: res.data.id })
      return res.data
    }
    return create.mutateAsync(text).catch(() => null)
  }

  const start = async (): Promise<void> => {
    const text = prompt.trim()
    if (!text || !model || busy || blocked) return
    setSourceError(null)
    const project = await startProject(text)
    if (!project) return
    setSource(null)
    const inputs = att.toInputs()
    const shown = toSent(att.drafts)
    att.clear()
    setPrompt('')
    go('project')
    void send(project.id, text, model.id, { inputs, shown })
  }

  return {
    prompt,
    setPrompt,
    att,
    model,
    busy,
    blocked,
    error,
    source,
    pickFolder,
    pickGithub,
    clearSource,
    start
  }
}
