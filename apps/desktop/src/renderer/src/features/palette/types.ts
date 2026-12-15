import type { IconName } from '@renderer/lib/icons'
/** Something the command palette can do. */
export interface Command {
  id: string
  icon: IconName
  /** "Area: Action", like VS Code. */
  label: string
  keys?: string[]
  run: () => void
}

/** Where a query matched a label: all of it unmarked, one run of letters, or letters spread out. */
export type Highlight =
  | { kind: 'plain' }
  | { kind: 'run'; at: number; length: number }
  | { kind: 'letters'; indices: number[] }

/** A command that matched the query, with how well and where. */
export interface Match {
  c: Command
  rank: number
  highlight: Highlight
}
