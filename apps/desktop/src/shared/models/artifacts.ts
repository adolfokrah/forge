/* ---------- Artifacts: sketches on a board, before anything is built ---------- */

export type ArtifactSize = 'desktop' | 'tablet' | 'phone' | 'section'
export type ArtifactNoteKind = 'animation' | 'rule' | 'comment'

/** A note pinned to a spot on a frame (x, y in the frame's own pixels). */
export interface ArtifactNote {
  id: string
  kind: ArtifactNoteKind
  x: number
  y: number
  text: string
}

/** One frame: a standalone page the AI wrote in .forge/artifacts/frames/<id>.html. */
export interface ArtifactFrame {
  id: string
  name: string
  size: ArtifactSize
  group: string
  /** Where it sits on the board, and how big it is (board pixels). */
  x: number
  y: number
  w: number
  h: number
  notes: ArtifactNote[]
  /** Sent to the AI to build into the site, and when it finished. */
  build: { state: 'building' | 'built'; at: string } | null
  /** Changes whenever the file does, so the board reloads it. */
  version: number
  /** The AI is writing it right now (shown live as it arrives). */
  drafting?: boolean
  /** The AI is changing it right now. */
  updating?: boolean
  /** Sized by hand: keeps its height instead of fitting its page. */
  fixed?: boolean
  /** The board page it's on. */
  page: string
}

export interface Artifacts {
  /** Where the frames are served (a local address only Forge uses). */
  base: string
  frames: ArtifactFrame[]
  /** The site's style for frames (.forge/artifacts/frames/style.css) exists. */
  style: boolean
  /** Changes when style.css does, so every frame reloads with the new look. */
  styleVersion: number
  /** The board's pages, in order, with how many frames each has. */
  pages: { id: string; name: string; route?: string; icon?: string; count: number }[]
  /** Style changes made on the board that aren't on the real site yet. */
  styleChanges: { name: string; before: string; after: string }[]
  /** Components added, changed or removed on the board that aren't on the real site yet. */
  componentChanges: {
    name: string
    title: string
    change: 'added' | 'changed' | 'removed'
    source?: string
  }[]
  /** Reusable pieces (<c-name> in frames), primitives first. */
  components: ArtifactComponent[]
  /** Changes when any component does, so frames redraw their instances. */
  componentsVersion: number
}

/** A component on the board (.forge/artifacts/components/<name>.html). */
export interface ArtifactComponent {
  name: string
  title: string
  kind: 'primitive' | 'composite'
  /** The project file it mirrors, if any. */
  source?: string
  variants: string[]
  props: string[]
  defaults: Record<string, string>
  /** Frames that use it. */
  usedIn: string[]
}

/** What the board can change about a frame. */
export interface ArtifactPatch {
  x?: number
  y?: number
  /** The frame's real height, measured on the board (frames below move down to make room). */
  h?: number
  /** A width the person dragged it to. */
  w?: number
  /** Sized by hand (keeps its height) or back to fitting its page. */
  fixed?: boolean
  /** Move it to another board page. */
  page?: string
  notes?: ArtifactNote[]
  build?: ArtifactFrame['build']
}

/** What "Build this" makes from frames: the website, a Motion video, or mobile app screens. */
export type BuildAs = 'site' | 'video' | 'app'
