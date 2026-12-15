// Messages from the Motion editor's frame (motion-editor/bridge.ts): what's selected (one
// layer or several), then a picture of each. Anything else, or anything malformed, is ignored.

/** A layer or scene selected in the editor, as Forge uses it. */
export interface EditorSelection {
  /** What the editor calls it ("Title", "Intro"). */
  label: string
  /** "scene" for a whole scene, else the element's tag. */
  kind: string
  /** The composition file, inside the video's folder. */
  file: string
  /** How to find it in that file: its stable data-hf-id when it has one, else #id or a selector. */
  selector: string
  /** The playhead, in seconds. */
  time: number
  /** Its text, if it has any. */
  text: string
  /** The editor's address for a picture of it (relative to the editor). */
  thumbnailPath: string | null
}

export type EditorMessage =
  | { type: 'selection'; key: number; selections: EditorSelection[] }
  | { type: 'selection-images'; key: number; images: (ArrayBuffer | null)[] }

const str = (v: unknown): string => (typeof v === 'string' ? v : '')

/** The selection in Forge's shape, from the editor's own snapshot. */
export function toSelection(raw: unknown): EditorSelection | null {
  if (!raw || typeof raw !== 'object') return null
  const s = raw as Record<string, unknown>
  const target = (s.target ?? {}) as Record<string, unknown>
  const data = (s.dataAttributes ?? {}) as Record<string, unknown>
  const id = str(target.id)
  const file = str(s.sourceFile) || str(s.compositionPath) || 'index.html'
  const isScene = 'data-composition-src' in data || 'data-composition-id' in data
  return {
    label: str(s.label) || id || str(s.tagName) || 'Selection',
    kind: isScene ? 'scene' : str(s.tagName).toLowerCase() || 'element',
    file,
    selector: str(target.hfId)
      ? `[data-hf-id="${str(target.hfId)}"]`
      : id
        ? `#${id}`
        : str(target.selector),
    time: typeof s.currentTime === 'number' ? s.currentTime : 0,
    text: str(s.textContent).slice(0, 2000),
    thumbnailPath: str(s.thumbnailUrl).startsWith('/') ? str(s.thumbnailUrl) : null
  }
}

/** The editor's message, or null when it isn't one of Forge Motion's. */
export function readEditorMessage(data: unknown): EditorMessage | null {
  if (!data || typeof data !== 'object') return null
  const m = data as Record<string, unknown>
  if (m.forge !== 'motion' || typeof m.key !== 'number') return null
  if (m.type === 'selection' && Array.isArray(m.selections))
    return {
      type: 'selection',
      key: m.key,
      selections: m.selections.map(toSelection).filter((s): s is EditorSelection => !!s)
    }
  if (m.type === 'selection-images' && Array.isArray(m.images))
    return {
      type: 'selection-images',
      key: m.key,
      images: m.images.map((i) => (i instanceof ArrayBuffer ? i : null))
    }
  return null
}
