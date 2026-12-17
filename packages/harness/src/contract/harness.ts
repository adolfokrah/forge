// The harness contract: what one AI helper (a CLI agent, an ACP agent or a model SDK)
// tells Forge about itself, and how Forge runs a turn with it.

import type { ChildProcessWithoutNullStreams } from 'child_process'
import type { Run, Turn } from './turn'

/** How a harness was found on this computer, and whether it's signed in. */
export type HarnessStatus<Id extends string = string> =
  | { id: Id; installed: false }
  | {
      id: Id
      installed: true
      path: string
      version: string | null
      /** null when the harness gives no reliable answer (unknown, not signed out). */
      loggedIn: boolean | null
      account: string | null
      plan: string | null
      /** Forge's own pinned copy rather than one installed on this computer. */
      managed?: boolean
      /** What it bills: the person's plan, an API key, or a cloud provider. */
      billing?: 'plan' | 'api-key' | 'cloud'
      /** An API key was added in Forge. */
      apiKey?: boolean
    }

/** The program a turn runs: found and prepared by Forge before the turn starts. */
export interface Program {
  bin: string
  env: Record<string, string | undefined>
  /** A script the binary runs (a Node launcher, say), when the harness needs one. */
  launcher?: string
}

/** What Forge lends a harness while it runs: things that differ per computer. */
export interface HarnessHost {
  /** Starts a program the way Forge does on this OS (Windows `.cmd` shims, no window). */
  spawn: (
    command: string,
    args: readonly string[],
    options: { env: Record<string, string | undefined>; stdio: 'pipe'; cwd?: string }
  ) => ChildProcessWithoutNullStreams
}

/** What a harness supports. Forge works around what it doesn't. */
export interface Capabilities {
  /** Runs `/name` skill commands itself; otherwise Forge rewords them as a request. */
  slashCommands: boolean
  /** Reads the project's own notes (AGENTS.md); otherwise Forge adds them to the instructions. */
  projectNotes: boolean
}

/** One entry in the model picker. People pick a model; Forge routes it to its harness. */
export interface ModelChoice {
  /** The id the harness passes to its AI. */
  id: string
  label: string
  /** The model family, for its icon ("claude", "gpt", "gemini"…). */
  family: string
  /** The harness that runs it. */
  agent: string
  available: boolean
  /** Why it can't be used yet, in plain words. */
  note: string | null
}

/** How a harness presents itself to people. */
export interface HarnessMeta {
  /** The product name people know it by, as in "Claude isn’t set up yet". */
  product: string
}

export interface Harness<Id extends string = string, Model extends ModelChoice = ModelChoice> {
  /** Stable id, saved with chats and settings. Never changes once shipped. */
  id: Id
  meta: HarnessMeta
  can: Capabilities
  /** Whether it's installed on this computer and signed in. */
  detect(env: Record<string, string | undefined>): Promise<HarnessStatus<Id>>
  /** Its models for the picker (its own default first), given what `detect` found. */
  models(status: HarnessStatus<Id>): Promise<Model[]>
  /** Why this program can't run a turn (in plain words), or null when it can. */
  checkProgram?(program: Program): string | null
  /** Runs one turn. Events stream through `turn.onEvent`; the last is always `done`. */
  run(turn: Turn, program: Program, host: HarnessHost): Run | Promise<Run>
}
