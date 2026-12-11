/** A drawing tool on the mark-up overlay. */
export type Tool = 'pen' | 'arrow' | 'box' | 'text'

/** A point on the overlay, in CSS pixels from its top left. */
export type Point = { x: number; y: number }

/** One mark drawn on the preview. */
export type Shape =
  | { tool: 'pen'; color: string; points: Point[] }
  | { tool: 'arrow' | 'box'; color: string; from: Point; to: Point }
  | { tool: 'text'; color: string; at: Point; text: string }

/** A note being typed on the overlay before it becomes a text shape. */
export type TypingNote = { at: Point; text: string }

/** Desktop or phone width for the preview. */
export type PreviewDevice = 'desktop' | 'mobile'
