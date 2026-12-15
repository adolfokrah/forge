import { useState } from 'react'
import type { ArtifactComponent, ArtifactFrame } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'
import { artifactsApi, useArtifacts } from '@renderer/queries/artifacts'
import { useCurrentModel } from '@renderer/queries/models'
import { useChat } from '@renderer/stores/chat'
import {
  thumbnail,
  toInputs,
  toSent,
  type Draft
} from '@renderer/features/attachments/useAttachments'
import { companions, componentsUsedBy } from '../lib/frames'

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
  // Several frames (not just one with its phone version): one page, top to bottom.
  const inOrder = [...chosen].sort((a, b) => a.y - b.y || a.x - b.x)
  const [ask, setAsk] = useState(
    chosen.length > 1
      ? `Build these as one page, top to bottom in this order: ${inOrder.map((f) => f.name).join(', ')}.`
      : first?.size === 'section'
        ? 'Add this section to the Home page, with our real content.'
        : 'Build this into the site, replacing what it replaces, and use its colors and fonts across the site.'
  )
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
      const brief = await unwrap(artifactsApi().brief(projectId, ids, ask, withStyle))
      await Promise.all(
        ids.map((id) =>
          artifactsApi().update(projectId, id, {
            build: { state: 'building', at: new Date().toISOString() }
          })
        )
      )
      void queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
      onStarted(ids, withStyle)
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
      await useChat
        .getState()
        .send(
          projectId,
          ask.trim(),
          model.id,
          { inputs: toInputs([draft]), shown: toSent([draft]) },
          { target: 'site' }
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
    withStyle,
    setWithStyle,
    busy,
    error,
    notes,
    start
  }
}
