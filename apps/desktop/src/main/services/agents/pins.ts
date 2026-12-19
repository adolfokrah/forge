import type { AgentId } from '@shared/models'

// The exact Claude Code and Codex versions Forge runs. Forge downloads them itself
// (see managed.ts), so an update to someone's own copy can never break Forge, and a
// new version only reaches people after it has been tried here.
//
// Moving a pin: change the version, run `pnpm --filter forge codex:drift` for Codex
// (it lists every protocol change since the saved snapshot), check the flags
// claude/run.ts passes still exist for Claude, and run the tests.

/** Claude Code ships inside the Agent SDK's per-platform packages; 0.3.346 carries Claude Code 2.1.346. */
export const CLAUDE_SDK_VERSION = '0.3.346'
/** The Claude Code version inside it (checked by the smoke run, agents.smoke.ts). */
export const CLAUDE_CODE_VERSION = '2.1.346'
export const CODEX_VERSION = '0.177.4'
/** OpenCode, from its per-platform npm packages (`opencode-<os>-<arch>`). */
export const OPENCODE_VERSION = '1.19.6'

/** xAI's Grok Build CLI, from its per-platform npm packages (`@xai-official/grok-<os>-<arch>`). */
export const GROK_VERSION = '1.0.116'
export const GROK_FOLDER = `grok-${GROK_VERSION}`

/** The npm package that carries Grok's program for this computer. */
export function grokPin(platform: Platform): Pin {
  return { name: `@xai-official/grok-${platform}`, version: GROK_VERSION, folder: GROK_FOLDER }
}

/** Meta's Muse Code CLI, and the exact builds Forge downloads. */
export const MUSE_VERSION = '1.5.1-R11278.1'
export const MUSE_FOLDER = `muse-${MUSE_VERSION}`

const MUSE_ROOT = `https://lookaside.facebook.com/lookaside/muse/download/?channel=muse&version=${MUSE_VERSION}&file=`

// From https://api.meta.ai/muse-code/channels/muse-stable and the release manifest it
// names. Pin the version, URL and checksum together, as for Gemini.
const MUSE_BUILDS: Record<Platform, { url: string; sha256: string }> = {
  'darwin-arm64': {
    url: `${MUSE_ROOT}muse-aarch64-macos`,
    sha256: 'b412695ab374939b701bec2811f934e14effdcc2a784968e45aa044fcdd159f1'
  },
  'darwin-x64': {
    url: `${MUSE_ROOT}muse-x86-macos`,
    sha256: 'e3445c328061aa7630991f522defea91f7e05f0c88f5e923e44fff4d64c0179f'
  },
  'linux-arm64': {
    url: `${MUSE_ROOT}muse-aarch64-linux`,
    sha256: '132420aa4fc4fc53adfea24443274bc62fe5648a44987854096803fc47e9f0de'
  },
  'linux-x64': {
    url: `${MUSE_ROOT}muse-x86-linux`,
    sha256: '2b1058e2aff3ed9e5d80c07a9e293ba90f27409efae0b1d9dff728c32197fbec'
  },
  'win32-arm64': {
    url: `${MUSE_ROOT}muse-aarch64-windows.exe`,
    sha256: '91c2b48aa8031c1b0b839bb3f2b6ae875460a5d7f1ca6b9985eb68b28613ab90'
  },
  'win32-x64': {
    url: `${MUSE_ROOT}muse-x86-windows.exe`,
    sha256: '0d247ef99e26098b7a03a020bb304558792ffbee7856e461598903513a335fd3'
  }
}

export interface MuseBuild {
  url: string
  /** sha256 (hex), exactly as Meta's release manifest publishes it. */
  sha256: string
}

/** The Muse Code build for this computer: a single program file. */
export const museBuild = (platform: Platform): MuseBuild => MUSE_BUILDS[platform]

/** DeepSeek Harness, and the Node build its own desktop runtime ships. */
export const DSH_VERSION = '0.3.0-rc.1'
export const DSH_NODE_VERSION = '24.22.3'

/** Google Antigravity CLI, and the exact builds Forge downloads. */
export const AGY_VERSION = '1.5.30'
export const AGY_FOLDER = `agy-${AGY_VERSION}`

export interface AgyBuild {
  url: string
  /** sha512 (hex), exactly as Google's release manifest publishes it. */
  sha512: string
  /** Unix builds are tar.gz containing `antigravity`; Windows builds are the exe itself. */
  archive: boolean
}

const AGY_BUILD = '6546581994995712'
const AGY_ROOT = `https://storage.googleapis.com/antigravity-public/antigravity-cli/${AGY_VERSION}-${AGY_BUILD}/`

// From https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/<build>.json.
// Pin the version, URL and checksum together; a new CLI only reaches people after it
// has been tried here.
const AGY_BUILDS: Record<string, { url: string; sha512: string }> = {
  'darwin-arm64': {
    url: `${AGY_ROOT}darwin-arm/cli_mac_arm64.tar.gz`,
    sha512:
      'e6fcb2c45c73fb3865dd7e15c41a42d93c2d20133dd99899f74e369f9e2580a40cd42b231c047948e2d41aef7400808a6a64b65002a321a5ae330f6c64c039c6'
  },
  'darwin-x64': {
    url: `${AGY_ROOT}darwin-x64/cli_mac_x64.tar.gz`,
    sha512:
      '8ac994f0f24e0817e5641ebfd51517d392f629570f8462cbdbc08a26df79609bdc939806670ce1e10fa0dd44d1e26f528b85f4fffd3b5812088cca99cbfadfec'
  },
  'linux-arm64': {
    url: `${AGY_ROOT}linux-arm/cli_linux_arm64.tar.gz`,
    sha512:
      '9d8cd240217558b6bfd78d1128f61972266e2da8461f1c0a099e211042847863c50bc9873232f3927b123901585faa8513375b614cd4318817452b41562f0e83'
  },
  'linux-x64': {
    url: `${AGY_ROOT}linux-x64/cli_linux_x64.tar.gz`,
    sha512:
      'de52a594377781005cf96e28736e15f9e198abec6c473a366ada3c96072798d37a6327c8af4e6297e9bada5f3a1419c686588d85d09ac59a38335525d99dc868'
  },
  'linux-arm64-musl': {
    url: `${AGY_ROOT}linux-arm-musl/cli_linux_arm64_musl.tar.gz`,
    sha512:
      '5bd84a425bcf2a6c7491c741ba26cf2446f121912ee5bbb484cb45413a72d66da0461defe6f26798460ea9e02aae43fec8ed34e507a719eb594d5d95d3398c7b'
  },
  'linux-x64-musl': {
    url: `${AGY_ROOT}linux-x64-musl/cli_linux_x64_musl.tar.gz`,
    sha512:
      'a0e4dca2cfb9b745bc8ece3724529438ab9ec970b316c97d4765e0bee8d018425d466892d5e31e415615849143858a9cd0935ebfdfb4a295ccc9e8bd1562ba6c'
  },
  'win32-arm64': {
    url: `${AGY_ROOT}windows-arm/cli_windows_arm64.exe`,
    sha512:
      '835ab6307b474dbf91a449461304f5200349c8100bf2079fffd1e63f3ee5502b74c10392d869a45395219375768714a77eade61317ab01fd4b51989c93524b99'
  },
  'win32-x64': {
    url: `${AGY_ROOT}windows-x64/cli_windows_x64.exe`,
    sha512:
      '734b2590ffa9b23b9f8a0e8328d9a74ed0daa9f46e6552c3abdc945827365235e4323d7d4d782c8e748d4653cba4763bef5b29c881c62e7022b2cf5ccee4d31d'
  }
}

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

/** The Antigravity CLI build for this computer, including the Linux musl variants. */
export function agyBuild(platform: Platform, musl = isMusl()): AgyBuild | null {
  const key = platform.startsWith('linux') && musl ? `${platform}-musl` : platform
  const build = AGY_BUILDS[key]
  return build ? { ...build, archive: !build.url.endsWith('.exe') } : null
}

export function pinFor(agent: AgentId, platform: Platform, musl = isMusl()): Pin {
  if (agent === 'claude')
    return {
      name: `@anthropic-ai/claude-agent-sdk-${platform}${musl && platform.startsWith('linux') ? '-musl' : ''}`,
      version: CLAUDE_SDK_VERSION,
      folder: `claude-${CLAUDE_SDK_VERSION}`
    }
  if (agent === 'opencode')
    return {
      // OpenCode names Windows "windows" and has musl builds for Linux without glibc.
      name: `opencode-${platform.replace('win32', 'windows')}${musl && platform.startsWith('linux') ? '-musl' : ''}`,
      version: OPENCODE_VERSION,
      folder: `opencode-${OPENCODE_VERSION}`
    }
  return {
    name: '@openai/codex',
    version: `${CODEX_VERSION}-${platform}`,
    folder: `codex-${CODEX_VERSION}`
  }
}
