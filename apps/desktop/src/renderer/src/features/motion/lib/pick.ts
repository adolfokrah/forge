import type { PickedElement } from '@shared/models'
import type { EditorSelection } from './editor-messages'

/** A selection in the editor as a chat chip: the layer or scene, its picture, video, file and moment. */
export function pickedFromSelection(
  selection: EditorSelection,
  video: string,
  image: Uint8Array | null
): PickedElement {
  return {
    selector: selection.selector,
    tag: selection.kind,
    text: selection.text || selection.label,
    html: `${selection.kind === 'scene' ? 'Scene' : 'Layer'} "${selection.label}"`,
    image: image ?? new Uint8Array(),
    motion: { video, file: selection.file, time: Math.max(0, selection.time) }
  }
}

/** "Scene" or "Layer", for the ask bar. */
export function selectionKindLabel(selection: EditorSelection): string {
  return selection.kind === 'scene' ? 'Scene' : 'Layer'
}
