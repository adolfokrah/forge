import type { ArtifactFrame, ArtifactNote } from '@shared/models'

// Shapes shared by the Artifacts board's modules.

export interface BoardEntry {
  x: number
  y: number
  /** Real height as measured on the board, once known. */
  h?: number
  /** Width the person dragged it to (otherwise its size's width). */
  w?: number
  /** Sized by hand: keeps its height instead of fitting its page. */
  fixed?: boolean
  /** The board page it's on (pages.json); the first page when missing. */
  page?: string
  notes: ArtifactNote[]
  build: ArtifactFrame['build']
}
export type Board = Record<string, BoardEntry>

export type Box = Pick<ArtifactFrame, 'x' | 'y' | 'w' | 'h'>

export type Positions = Record<string, { x: number; y: number }>

export interface BoardPage {
  id: string
  name: string
  /** The site address this page stands for (/, /pricing), if set. */
  route?: string
  /** An icon name from the page icon set (shown in the page list). */
  icon?: string
  /** Forge's synthetic default page, not one the person made. It goes when empty. */
  auto?: boolean
}

export type PageOp =
  | { op: 'add'; name: string }
  | { op: 'rename'; id: string; name: string }
  | { op: 'route'; id: string; route: string }
  | { op: 'icon'; id: string; icon: string }
  | { op: 'order'; ids: string[] }
  | { op: 'remove'; id: string }
