import { useState } from 'react'
import type { ArtifactComponent, ArtifactFrame, BuildAs } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'
import { artifactsApi, useArtifacts } from '@renderer/queries/artifacts'
import { useCurrentModel } from '@renderer/queries/models'
import { useProject } from '@renderer/queries/projects'
import { useProjectApps } from '@renderer/queries/mobile'
import { useChat } from '@renderer/stores/chat'
import {
  thumbnail,
  toInputs,
  toSent,
  type Draft
} from '@renderer/features/attachments/useAttachments'
import { companions, componentsUsedBy } from '../lib/frames'
import { buildChoices, defaultAsk, defaultBuildAs } from '../lib/build-as'

/** The Build this dialog: what the AI is asked, the style changes it carries, and starting it. */
export function useBuildDialog({
  projectId,
  ids,
  image,
  frames,
  onStarted,
  styleChanges,
  components
}: {
  projectId: string
  ids: string[]
  image: Uint8Array | null
  frames: ArtifactFrame[]
  onStarted: (ids: string[], withStyle: boolean) => void
  styleChanges: number
  components: ArtifactComponent[]
}): {
  chosen: ArtifactFrame[]
  linked: ArtifactFrame[]
  first: ArtifactFrame | undefined
  /** The components these frames use (sent too). */
  used: ArtifactComponent[]
  /** "Hero · Current × Prompt": the page, and the frame (or how many). */
  subtitle: string
  ask: string
  setAsk: (text: string) => void
  /** What it's built as: the website, the mobile app or a video, and the choices offered. */
  as: BuildAs
  setAs: (as: BuildAs) => void
  choices: BuildAs[]
  withStyle: boolean
  setWithStyle: (on: boolean) => void
  busy: boolean
  error: string | null
  notes: (ArtifactFrame['notes'][number] & { frame: string })[]
  start: () => Promise<void>
} {
  const [withStyle, setWithStyle] = useState(styleChanges > 0)
  const chosen = frames.filter((f) => ids.includes(f.id))
  const linked = companions(chosen, frames)
  const first = chosen[0]
  const used = componentsUsedBy([...chosen, ...linked], components)
  const page = useArtifacts(projectId)?.pages.find((p) => p.id === first?.page)?.name
  const what = chosen.length === 1 ? (first?.name ?? '') : `${chosen.length} frames`
  const subtitle = page ? `${page} · ${what}` : what
  const kind = useProject(projectId)?.kind
  const choices = buildChoices(kind, useProjectApps(projectId))
  const [picked, setPicked] = useState<BuildAs | null>(null)
  const as = picked && choices.includes(picked) ? picked : defaultBuildAs(kind, choices)
  // The box follows the choice until the person writes their own words.
  const [typed, setAsk] = useState<string | null>(null)
  const ask = typed ?? defaultAsk(as, chosen)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const model = useCurrentModel()
  const chatId = useChat((s) => s.currentChat[projectId])
  const working = useChat((s) => {
    const last = chatId ? s.messages[chatId]?.at(-1) : undefined
    return last?.role === 'assistant' && last.status === 'working'
  })
  const notes = [...chosen, ...linked].flatMap((f) => f.notes.map((n) => ({ ...n, frame: f.name })))

  const start = async (): Promise<void> => {
    if (!model) return setError('Pick a model in the chat first.')
    if (working) return setError('Wait for the current reply to finish first.')
    setBusy(true)
    try {
      const brief = await unwrap(
        artifactsApi().brief(projectId, ids, ask, as !== 'video' && withStyle, as)
      )
      await Promise.all(
        ids.map((id) =>
          artifactsApi().update(projectId, id, {
            build: { state: 'building', at: new Date().toISOString() }
          })
        )
      )
      void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
      onStarted(ids, as !== 'video' && withStyle)
      // The message is the person's words with the frame as a chip; the brief rides in
      // the chip's details for the AI.
      const bytes = image ?? new Uint8Array()
      const draft: Draft = {
        id: crypto.randomUUID(),
        kind: 'element',
        preview: image
          ? await thumbnail(new Blob([bytes as BlobPart], { type: 'image/png' }))
          : null,
        selector: 'body',
        tag: 'frame',
        text: chosen.map((f) => f.name).join(', '),
        html: '',
        image: bytes,
        frame: first.id,
        brief
      }
      await useChat.getState().send(
        projectId,
        ask.trim(),
        model.id,
        { inputs: toInputs([draft]), shown: toSent([draft]) },
        // A video is a Motion message, so the AI gets Motion's own notes.
        { target: as === 'video' ? 'motion' : 'site' }
      )
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }
  return {
    chosen,
    linked,
    first,
    used,
    subtitle,
    ask,
    setAsk,
    as,
    setAs: setPicked,
    choices,
    withStyle,
    setWithStyle,
    busy,
    error,
    notes,
    start
  }
}
