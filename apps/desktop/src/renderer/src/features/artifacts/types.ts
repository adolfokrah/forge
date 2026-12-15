import type { ArtifactNote } from '@shared/models'

// Shapes shared inside the Artifacts board (frames, drawing, dragging, the inspector).

export type Tool = 'select' | 'hand' | 'note' | 'frame' | 'draw'

/** A point on the board (board pixels). */
export interface Point {
  x: number
  y: number
}

/** A point in a frame (the frame's own pixels). */
export type FramePoint = [number, number]

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Where the board is looking: pan (x, y) and zoom (z). */
export interface View {
  x: number
  y: number
  z: number
}

/** What a frame says is under a point. */
export type Hit = {
  image: boolean
  selector?: string
  tag?: string
  text?: string
  html?: string
  rect?: { x: number; y: number; w: number; h: number }
}

/** Sides and corners a frame resizes by, like a design tool's frame. */
export type Edge = 'l' | 'r' | 't' | 'b' | 'lt' | 'rt' | 'lb' | 'rb'

/** A line drawn over a frame, in the frame's own pixels. */
export type Stroke =
  | { kind?: 'line'; color: string; size: number; pts: [number, number][] }
  | { kind: 'text'; color: string; size: number; pts: [[number, number]]; text: string }

/**
 * A drawing on one frame. `sent`: the frame's version when it went to the AI; the drawing
 * clears once the redesigned frame arrives (a new version).
 */
export interface Sketch {
  frame: string
  strokes: Stroke[]
  sent?: number
}

/** The draw tool's pen, its text, or its Select (move). */
export type Pen = 'line' | 'text' | 'move'

/** A label being typed on a frame (frame pixels). */
export interface Typing {
  frame: string
  x: number
  y: number
  value: string
}

/** An element the person clicked inside a frame (from the frame helper, frame-helper.ts). */
export interface Picked {
  frame: string
  selector: string
  tag: string
  text: string
  html: string
  rect: Rect
  /** A picture of it, taken when it was clicked (while it's outlined). */
  image: Uint8Array | null
}

export interface TextEdit {
  frame: string
  selector: string
  before: string
  after: string
  /** A picture of the text where it sits, taken when it was retyped (for the chip). */
  image: Uint8Array | null
}

/** An element in a frame (what the chat box gets as a chip). */
export type Chip = {
  selector: string
  tag: string
  text: string
  html: string
  image: Uint8Array
  frame: string
}

/** An element selected in a frame, with where it is. */
export type Spot = Omit<Chip, 'image'> & { rect: Rect }

/** A component instance selected in a frame. */
export type Instance = {
  frame: string
  name: string
  index: number
  attrs: Record<string, string>
  /** What it draws (for Detach). */
  html: string
  rect: Rect
}

/** A component, as dragged or clicked (name and title are all that's needed). */
export type ComponentRef = { name: string; title: string }

/** An image or video frames can use. */
export type Asset = { path: string; url: string }

export type PageItem = { id: string; name: string; route?: string; icon?: string; count: number }

export type StyleVar = {
  name: string
  value: string
  note: string
  kind: 'colour' | 'font' | 'size'
}

export interface SyncAction {
  label: string
  detail: string
  run: () => void
  disabled?: boolean
}

/** Where a note is being pinned: the spot on its frame and where its popover shows. */
export interface NoteSpot {
  frame: string
  x: number
  y: number
  left: number
  top: number
  /** A note already pinned there, opened to read, change or delete it. */
  note?: ArtifactNote
}

/** A note being dragged to a new spot on its frame (frame pixels). */
export interface NoteAt {
  id: string
  x: number
  y: number
}

/** A frame being resized by its handles (board pixels). */
export interface Sizing {
  id: string
  x: number
  y: number
  w: number
  h: number
}

/** A resize drag: where it started and the frame as it was then. */
export interface SizeDrag {
  kind: 'size'
  id: string
  /** Which sides move: l(eft), r(ight), t(op), b(ottom), or a corner. */
  edge: Edge
  x: number
  y: number
  /** The frame as it was when the drag started (board pixels). */
  fx: number
  fy: number
  w: number
  h: number
}

/** What's being dragged: the board, a frame, several frames, or a selection box. */
export type Drag =
  | { kind: 'pan'; x: number; y: number; vx: number; vy: number }
  | { kind: 'box'; x: number; y: number; base: string[] }
  | { kind: 'note'; frame: string; id: string; x: number; y: number; nx: number; ny: number }
  | SizeDrag
  | {
      kind: 'move'
      ids: string[]
      x: number
      y: number
      from: Record<string, Point>
      moved: boolean
    }

/** An image or component being dragged over a frame, and what's under the pointer. */
export interface DropOn {
  frame: string
  x: number
  y: number
  hit: Hit | null
  component?: boolean
}

/** What Undo puts back. */
export interface Undo {
  ids: string[]
  label: string
  /** A tidy: where the frames were, to put them back. */
  places?: Record<string, Point>
}

/** Frames in the Build this dialog, with a picture of the first for the chip. */
export interface Building {
  ids: string[]
  image: Uint8Array | null
}
