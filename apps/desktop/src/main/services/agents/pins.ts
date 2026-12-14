import type { AgentId } from '@shared/models'

// The exact Claude Code and Codex versions Forge runs. Forge downloads them itself
// (see managed.ts), so an update to someone's own copy can never break Forge, and a
// new version only reaches people after it has been tried here.
//
// Moving a pin: change the version, run `pnpm --filter forge codex:drift` for Codex
// (it lists every protocol change since the saved snapshot), check the flags
// claude/run.ts passes still exist for Claude, and run the tests.

/** Claude Code ships inside the Agent SDK's per-platform packages; 0.3.337 carries Claude Code 2.1.337. */
export const CLAUDE_SDK_VERSION = '0.3.337'
/** The Claude Code version inside it (checked by the smoke run, agents.smoke.ts). */
export const CLAUDE_CODE_VERSION = '2.1.337'
export const CODEX_VERSION = '0.177.4'

/** DeepSeek Harness, and the Node build its own desktop runtime ships. */
export const DSH_VERSION = '0.3.0-rc.1'
export const DSH_NODE_VERSION = '24.22.3'

export type Platform =
  'darwin-arm64' | 'darwin-x64' | 'linux-arm64' | 'linux-x64' | 'win32-arm64' | 'win32-x64'

const PLATFORMS: Platform[] = [
  'darwin-arm64',
  'darwin-x64',
  'linux-arm64',
  'linux-x64',
  'win32-arm64',
  'win32-x64'
]

/** This computer's platform, or null where Forge can't run the AI (e.g. 32-bit). */
export function currentPlatform(
  platform: string = process.platform,
  arch: string = process.arch
): Platform | null {
  const p = `${platform}-${arch}` as Platform
  return PLATFORMS.includes(p) ? p : null
}

export interface Pin {
  /** npm package name. */
  name: string
  /** npm version (Codex's platform builds are versions of @openai/codex itself). */
  version: string
  /** The folder its files go in, under the agents folder. */
  folder: string
}

/** Linux without glibc (e.g. Alpine): Claude Code has separate musl builds there. */
export function isMusl(): boolean {
  if (process.platform !== 'linux') return false
  const report = process.report?.getReport() as
    { header?: { glibcVersionRuntime?: string } } | undefined
  return !!report && report.header?.glibcVersionRuntime === undefined
}

export function pinFor(agent: AgentId, platform: Platform, musl = isMusl()): Pin {
  if (agent === 'claude')
    return {
      name: `@anthropic-ai/claude-agent-sdk-${platform}${musl && platform.startsWith('linux') ? '-musl' : ''}`,
      version: CLAUDE_SDK_VERSION,
      folder: `claude-${CLAUDE_SDK_VERSION}`
    }
  return {
    name: '@openai/codex',
    version: `${CODEX_VERSION}-${platform}`,
    folder: `codex-${CODEX_VERSION}`
  }
}
