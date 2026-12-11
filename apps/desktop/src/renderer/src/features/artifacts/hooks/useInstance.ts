import { useEffect, useState } from 'react'
import type { ArtifactComponent } from '@shared/models'
import { artifactsApi } from '@renderer/queries/artifacts'
import { addElement } from '@renderer/features/attachments/useAttachments'
import { componentChip } from '../lib/chips'
import type { Chip, Instance, Rect, Spot } from '../types'

/**
 * Components in the selected frame: the instance clicked (its variant and properties), or a
 * plain element clicked (to make into a component).
 */
export function useInstance({
  projectId,
  sel,
  components,
  frameEls,
  setTarget,
  setError,
  setHint,
  pictureOf,
  askWith
}: {
  projectId: string
  sel: string | null
  components: ArtifactComponent[]
  frameEls: React.RefObject<Map<string, HTMLIFrameElement>>
  setTarget: (projectId: string, target: 'artifacts') => void
  setError: (error: string | null) => void
  setHint: (hint: string | null) => void
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  askWith: (
    list: { id: string; name: string }[],
    text: string,
    pictures?: boolean,
    extra?: Chip[]
  ) => Promise<void>
}): {
  inst: Instance | null
  setInst: (inst: Instance | null) => void
  elSel: Spot | null
  setElSel: (spot: Spot | null) => void
  setInstance: (attr: string, value: string | null) => Promise<void>
  detach: () => Promise<void>
  makeComponent: () => Promise<void>
  instanceToChat: () => void
} {
  // Components: the one selected in a frame, or a plain element (to make into one).
  const [inst, setInst] = useState<Instance | null>(null)
  const [elSel, setElSel] = useState<Spot | null>(null)
  useEffect(() => {
    const t = setTimeout(() => {
      setInst(null)
      setElSel(null)
    })
    return () => clearTimeout(t)
  }, [sel])
  /** Changes a component instance's variant or property: shown at once, then saved. */
  const setInstance = async (attr: string, value: string | null): Promise<void> => {
    if (!inst) return
    frameEls.current.get(inst.frame)?.contentWindow?.postMessage(
      {
        forge: 'artifacts',
        type: 'set-instance',
        name: inst.name,
        index: inst.index,
        attr,
        value
      },
      '*'
    )
    const attrs = { ...inst.attrs }
    if (value === null) delete attrs[attr]
    else attrs[attr] = value
    setInst({ ...inst, attrs })
    const res = await artifactsApi().instance(projectId, inst.frame, inst.name, inst.index, {
      op: 'set',
      attr,
      value
    })
    if (!res.success) setError(res.error.message)
  }
  /** Detach: the instance becomes plain HTML in this frame only. */
  const detach = async (): Promise<void> => {
    if (!inst) return
    const res = await artifactsApi().instance(projectId, inst.frame, inst.name, inst.index, {
      op: 'detach',
      html: inst.html
    })
    if (!res.success) return setError(res.error.message)
    setInst(null)
    setHint('Detached. It’s plain HTML in this frame now.')
    setTimeout(() => setHint(null), 2500)
  }
  /** Make component: the selected element becomes a reusable component, used where it was. */
  const makeComponent = async (): Promise<void> => {
    if (!elSel) return
    const picture = await pictureOf(elSel.frame, elSel.rect)
    const { rect: _rect, ...spot } = elSel
    void _rect
    setElSel(null)
    void askWith(
      [],
      'Make this a reusable component: give it a fitting name, variants if it has them, and properties for its text and images. Then use it here in place of this element.',
      false,
      [{ ...spot, image: picture ?? new Uint8Array() }]
    )
  }
  /** Add to chat: the instance as a chip, with its variant and properties. */
  const instanceToChat = (): void =>
    void (async () => {
      if (!inst) return
      const c = components.find((x) => x.name === inst.name)
      await addElement(projectId, {
        ...componentChip({ name: inst.name, title: c?.title ?? inst.name }, inst.frame),
        html: `<c-${inst.name}${Object.entries(inst.attrs)
          .map(([k, v]) => ` ${k}="${v.replace(/"/g, '&quot;')}"`)
          .join('')}>`
      })
      setTarget(projectId, 'artifacts')
    })()
  return {
    inst,
    setInst,
    elSel,
    setElSel,
    setInstance,
    detach,
    makeComponent,
    instanceToChat
  }
}
