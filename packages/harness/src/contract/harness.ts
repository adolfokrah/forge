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
  /** A folder the harness may keep its own state in (saved conversations, say). */
  dataDir: string
}

/** What a harness supports. Forge works around what it doesn't. */
export interface Capabilities {
  /** Takes any model name, listed or not (Claude Code does); it then runs ids nobody else owns. */
  anyModelName?: boolean
  /** Reports how much of the person's plan is used (or money left), for the usage meters. */
  usage?: boolean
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
  /** Costs nothing to use (shown as a "Free" tag, not in its name). */
  free?: boolean
  /** Makes pictures (an image model): Forge uses it for make_image, and tags it. */
  images?: boolean
  /** Its maker, for a harness that runs many makers' models ("openai" in "openai/gpt-5"). */
  maker?: string
}

/** Download progress while Forge installs a harness's program. */
export interface InstallProgress {
  /** 0 to 100, or null when unknown. */
  percent: number | null
  message: string
}

/** A model provider a harness can connect (OpenCode reaches hundreds). */
export interface ProviderOption {
  /** The harness's own id for this choice. */
  id: string
  /** Its name, as people know it: "ChatGPT Plus or Pro", "OpenRouter". */
  label: string
  /** `plan`: uses a subscription the person pays for; `key`: an API key, paid per use. */
  kind: 'plan' | 'key'
  /** A few words on what it is or needs. */
  note?: string
}

/** Signing the harness's own account in and out. */
export interface HarnessAccount {
  /** Starts the AI's own sign-in (a browser, usually) in the background. */
  signIn(): Promise<void>
  signOut(): Promise<void>
  /** Its own login in a terminal window, for when the browser can't call back. */
  signInInTerminal?(): Promise<{ opened: boolean; command: string }>
  /** Model providers it can connect, subscriptions first: shown as "Connect a provider". */
  providers?: ProviderOption[]
  /** Connects one of `providers` (its own sign-in, in a terminal), or any other with 'other'. */
  connectProvider?(id: string): Promise<{ opened: boolean; command: string }>
  /** An API key to bill instead of the person's plan: how to ask for it, and where it goes. */
  apiKey?: ApiKeyInfo & {
    set(key: string): Promise<void>
    clear(): Promise<void>
  }
}

/** A command or skill the AI can run, for the composer's "/" menu. */
export interface HarnessCommand {
  name: string
  description: string
  source: 'forge' | 'project' | 'yours' | 'built-in'
}

/**
 * How a harness presents itself to people, in plain words for non-developers. Forge's
 * setup screen, settings, account menu and model picker show these.
 */
export interface HarnessMeta {
  /** The name in sentences: "Claude isn’t set up yet", "Gemini". */
  product: string
  /** Its title in lists: "ChatGPT (Codex)", "Gemini (Antigravity)". */
  name: string
  /** The plan's name in the model picker: "Claude", "ChatGPT", "Gemini". */
  planName: string
  /** Whose plan it is, before the plan's name: "Google" in "Google AI Pro · signed in". */
  maker: string
  /** What it bills, after a model's name: "your Claude plan", "your DeepSeek account". */
  bills: string
  /** What it is and what installing it means, for someone who hasn't set it up. */
  about: string
  /** The sign-in button: "Sign in with Google". */
  signInLabel: string
  /** What to do when it's set up but signed out. */
  signedOutText: string
  /** Its square brand tile, as SVG markup. */
  tile: string
  /** Forge can't build without it (Claude); the others are shown as optional. */
  required?: boolean
  /** A short tag next to its name in Setup ("Free models"), instead of "Optional". */
  badge?: string
  /**
   * Listed first (it costs nothing), but the default AI only when no other AI is ready:
   * someone with their own plan keeps building with it.
   */
  fallback?: boolean
  /**
   * The model makers whose models this harness runs itself (models.dev ids: "anthropic",
   * "openai"). Another harness's copies of them are hidden while this one has models.
   */
  serves?: string[]
}

/** An API key a harness can bill instead of the person's plan. */
export interface ApiKeyInfo {
  /** The field's label: "Anthropic API key". */
  label: string
  /** What a key looks like: "sk-ant-…". */
  placeholder: string
}

/** What the screens need to know about a harness (no functions: it crosses to the UI). */
export interface HarnessInfo {
  id: string
  meta: HarnessMeta
  /** Its own login in a terminal window is offered. */
  terminalSignIn: boolean
  apiKey: ApiKeyInfo | null
  /** Model providers it can connect ("Connect a provider"), or null. */
  providers: ProviderOption[] | null
  /** It reports plan usage, so its card has room for the meters. */
  usage: boolean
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
  /** Finds the program to run (Forge's own copy, or one on this computer); null when there's none. */
  locate(env: Record<string, string | undefined>): Promise<Program | null>
  /** Installs Forge's own copy of the program. */
  install?(onProgress: (p: InstallProgress) => void): Promise<void>
  account?: HarnessAccount
  /** The "Ready · …" line for a signed-in harness ("Ready · signed in with Google (a@b.c)"). */
  readyText?(status: Extract<HarnessStatus<Id>, { installed: true }>): string
  /** Whether a model id is one of this harness's (for ids no longer in its list). */
  ownsModel?(id: string): boolean
  /** A picker entry for one of its model ids that isn't listed (any more), or null. */
  adoptModel?(id: string, status: HarnessStatus<Id>): Promise<Model | null>
  /**
   * The AI's own commands and skills for the "/" menu in this project, beyond the
   * project's skills (which Forge lists). `skip` holds names already listed.
   */
  commands?(
    cwd: string,
    env: Record<string, string | undefined>,
    skip: Set<string>
  ): Promise<HarnessCommand[]>
  /** Why this program can't run a turn (in plain words), or null when it can. */
  checkProgram?(program: Program): string | null
  /** Runs one turn. Events stream through `turn.onEvent`; the last is always `done`. */
  run(turn: Turn, program: Program, host: HarnessHost): Run | Promise<Run>
}

/** What the screens need to know about a harness. */
export function harnessInfo(harness: Harness): HarnessInfo {
  return {
    id: harness.id,
    meta: harness.meta,
    terminalSignIn: !!harness.account?.signInInTerminal,
    apiKey: harness.account?.apiKey
      ? { label: harness.account.apiKey.label, placeholder: harness.account.apiKey.placeholder }
      : null,
    providers: harness.account?.connectProvider ? (harness.account.providers ?? []) : null,
    usage: !!harness.can.usage
  }
}
