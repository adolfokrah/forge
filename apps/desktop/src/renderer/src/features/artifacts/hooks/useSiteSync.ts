import { useEffect, useRef } from 'react'
import type { Artifacts } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi } from '@renderer/queries/artifacts'
import { useChat } from '@renderer/stores/chat'
import type { useChatLink } from './useChatLink'

/**
 * The site style and the components, synced with the site either way: from the site onto
 * the board, or from the board into the site.
 */
export function useSiteSync({
  projectId,
  data,
  chat,
  ask,
  setError
}: {
  projectId: string
  data: Artifacts | null
  chat: ReturnType<typeof useChatLink>
  ask: (text: string) => void
  setError: (error: string | null) => void
}): {
  applyStyle: () => void
  applyComponents: () => void
  matchStyle: () => void
  rebuildComponents: () => Promise<void>
  styleSyncing: () => void
} {
  const { setTarget, setDraft, model, replying, lastStatus } = chat
  // Syncing with the site, either way (from the site, or applied to it, or a build that
  // carried style changes): once the reply finishes well, the board and the site match, so
  // the board stops counting changes.
  const syncing = useRef<{ style?: boolean; components?: boolean } | null>(null)
  useEffect(() => {
    const what = syncing.current
    if (!what || lastStatus === 'working') return
    syncing.current = null
    if (lastStatus !== 'done') return
    void Promise.all([
      what.style ? artifactsApi().styleApplied(projectId) : null,
      what.components ? artifactsApi().componentsSynced(projectId) : null
    ]).then(() => queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] }))
  }, [lastStatus, projectId])
  /** A build that carries the style changes: the site matches once it's done. */
  const styleSyncing = (): void => {
    syncing.current = { ...syncing.current, style: true }
  }
  /** Board → site: the style changes go into the project's own design tokens. */
  const applyStyle = (): void => {
    syncing.current = { ...syncing.current, style: true }
    ask('Apply my Artifacts site style to the whole site.')
  }
  /** Board → site: added and changed components go into the project's real components. */
  const applyComponents = (): void => {
    const list = data?.componentChanges ?? []
    if (!list.length) return
    syncing.current = { ...syncing.current, components: true }
    const line = (c: (typeof list)[number]): string =>
      `- ${c.title} (\`.forge/artifacts/components/${c.name}.html\`${c.source ? `, the site's \`${c.source}\`` : ''}): ${c.change === 'added' ? 'new on the board' : c.change === 'changed' ? 'changed on the board' : 'removed from the board'}`
    ask(`Apply my Artifacts components to the site:\n${list.map(line).join('\n')}`)
  }
  /** The site's style for frames: created (or refreshed) from the project's real styles. */
  /** Site → board: the site's style for frames, created or refreshed from its real styles. */
  const matchStyle = (): void => {
    syncing.current = { ...syncing.current, style: true }
    ask(
      data?.style
        ? 'Update the site style in Artifacts from my site.'
        : "Match my site's style in Artifacts."
    )
  }
  /** Rebuild components from the site: its code, and how the preview draws it. */
  const rebuildComponents = async (): Promise<void> => {
    setTarget(projectId, 'artifacts')
    syncing.current = { style: syncing.current?.style || !data?.style, components: true }
    const read = await artifactsApi().readSiteComponents(projectId)
    const seen = read.success ? read.data : null
    const text =
      (data?.style
        ? ''
        : `There's no site style in Artifacts yet: match my site's style first (style.css and the Site style frame), then build the components on it. `) +
      `Make components for the board from every reusable piece you can find, however many there are: the small ones first (buttons, links, fields, badges, cards, text styles…), then the bigger ones built from them (header, nav, footer, and every block that repeats or could be reused). No fixed list: look through the site's code and the frames on my board, and when the site has little or nothing yet, take them from the frames. ` +
      `Read how the project defines its components in code (whatever the framework) for their variants and properties` +
      (seen
        ? `, and match their exact look to how the site really draws them: ${seen.file} (read from ${seen.page}; found ${seen.kinds.join(', ') || 'little'}).`
        : '. The preview isn’t running, so take the look from the code and styles.') +
      ` Keep components I already changed on the board unless they're missing variants. Tell me in one short list what you made and anything you couldn't rebuild.`
    if (!model || replying) {
      setDraft(text)
      if (replying) setError('Forge is still replying, so your request is waiting in the chat box.')
      return
    }
    void useChat.getState().send(projectId, text, model.id, undefined, { target: 'artifacts' })
  }
  return { applyStyle, applyComponents, matchStyle, rebuildComponents, styleSyncing }
}
