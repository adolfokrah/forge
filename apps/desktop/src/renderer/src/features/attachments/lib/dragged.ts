// What is being dragged over a message box, read before it's dropped (only types are known then).

/** A tile in the drop overlay: a picture, a Figma file or any other file. */
export type DraggedKind = 'image' | 'figma' | 'file'

/** Whether a drag carries files (not text or a link). */
export const carriesFiles = (types: readonly string[]): boolean => types.includes('Files')

/**
 * Up to three tiles for the files being dragged, by their media types. A .fig file has
 * no type, so an untyped file shows as Figma only when nothing else says otherwise.
 */
export function draggedKinds(items: { kind: string; type: string }[]): DraggedKind[] {
  return items
    .filter((i) => i.kind === 'file')
    .slice(0, 3)
    .map((i) => (i.type.startsWith('image/') ? 'image' : i.type ? 'file' : 'figma'))
}
