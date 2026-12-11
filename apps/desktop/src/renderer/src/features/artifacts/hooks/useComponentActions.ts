import { useState } from 'react'
import type { ArtifactFrame, Artifacts } from '@shared/models'
import { addElement } from '@renderer/features/attachments/useAttachments'
import { componentChip } from '../lib/chips'
import type { Chip, DropOn, Hit, Rect } from '../types'

/** The Components panel and components dropped on frames: use one, or go to its main sheet. */
export function useComponentActions({
  projectId,
  pages,
  page,
  allFrames,
  selected,
  showPage,
  setSel,
  setDropOn,
  hitAt,
  pictureOf,
  askWith,
  setTarget,
  setHint
}: {
  projectId: string
  pages: Artifacts['pages']
  page: string
  allFrames: ArtifactFrame[]
  selected: ArtifactFrame | null
  showPage: (id: string) => void
  setSel: (id: string | null) => void
  setDropOn: (d: DropOn | null) => void
  hitAt: (f: ArtifactFrame, x: number, y: number) => Promise<Hit | null>
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  askWith: (
    list: { id: string; name: string }[],
    text: string,
    pictures?: boolean,
    extra?: Chip[]
  ) => Promise<void>
  setTarget: (projectId: string, target: 'artifacts') => void
  setHint: (hint: string | null) => void
}): {
  componentsOpen: boolean
  setComponentsOpen: React.Dispatch<React.SetStateAction<boolean>>
  goToComponent: (name: string) => void
  dropComponent: (
    c: { name: string; title: string },
    f: ArtifactFrame,
    at: [number, number]
  ) => Promise<void>
  componentInto: (c: { name: string; title: string }) => Promise<void>
  onComponentsPage: boolean
} {
  const [componentsOpen, setComponentsOpen] = useState(false)
  /** Shows a component's main sheet on the Components page. */
  const goToComponent = (name: string): void => {
    const sheet = allFrames.find((f) => f.id === `cmp-${name}`)
    if (!sheet) return
    showPage(sheet.page)
    setSel(sheet.id)
  }
  /** A component dropped on a frame: placed at the element under the pointer. */
  const dropComponent = async (
    c: { name: string; title: string },
    f: ArtifactFrame,
    [x, y]: [number, number]
  ): Promise<void> => {
    setDropOn(null)
    const hit = await hitAt(f, x, y)
    if (!hit?.selector || hit.selector === 'body')
      return void askWith(
        [f],
        `Use the ${c.title} component in this frame, where it fits best.`,
        true,
        [componentChip(c, f.id)]
      )
    const picture = hit.rect ? await pictureOf(f.id, hit.rect) : null
    void askWith(
      [],
      `Put the ${c.title} component here: replace this element with it if they're the same kind of thing, otherwise add it right after it. Fill its properties to fit.`,
      false,
      [
        {
          selector: hit.selector,
          tag: hit.tag ?? 'div',
          text: hit.text ?? '',
          html: hit.html ?? '',
          image: picture ?? new Uint8Array(),
          frame: f.id
        },
        componentChip(c, f.id)
      ]
    )
  }
  /** Clicked in the Components panel: into the selected frame, or into the chat box. */
  const componentInto = async (c: { name: string; title: string }): Promise<void> => {
    if (selected && !selected.id.startsWith('cmp-'))
      return void askWith(
        [selected],
        `Use the ${c.title} component in this frame, where it fits best.`,
        true,
        [componentChip(c, selected.id)]
      )
    await addElement(projectId, componentChip(c, `cmp-${c.name}`))
    setTarget(projectId, 'artifacts')
    setHint('Added to your message. Say where to use it.')
    setTimeout(() => setHint(null), 2500)
  }
  /** The page Forge keeps component sheets on (matched by name, like the sheets are). */
  const onComponentsPage = pages.find((p) => p.id === page)?.name.toLowerCase() === 'components'
  return {
    componentsOpen,
    setComponentsOpen,
    goToComponent,
    dropComponent,
    componentInto,
    onComponentsPage
  }
}
