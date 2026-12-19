import { createHash, randomBytes } from 'crypto'
import { createWriteStream } from 'fs'
import {
  access,
  chmod,
  constants,
  lstat,
  mkdir,
  readFile,
  readdir,
  realpath,
  rename,
  rm
} from 'fs/promises'
import { isAbsolute, join, relative, sep } from 'path'
import { Readable } from 'stream'
import { pipeline } from 'stream/promises'
import type { AgentId } from '@shared/models'
import { run } from '../../lib/process'
import { IS_MAC, IS_WIN } from '../../lib/platform'
import { RUNTIME_DIR } from './shell-env'
import {
  AGY_FOLDER,
  currentPlatform,
  DSH_VERSION,
  GROK_FOLDER,
  MUSE_FOLDER,
  pinFor,
  type Pin
} from './pins'

// Forge's own copies of Claude Code, Codex and OpenCode, at the versions in pins.ts.
// They come straight from the npm registry on this computer, exactly as Anthropic
// and OpenAI publish them: checked against the registry's sha512, unpacked into a
// staging folder, then moved into place in one step. Nothing in them is changed,
// so each keeps its maker's own code signature.

export const AGENTS_DIR = join(RUNTIME_DIR, 'agents')
const REGISTRY = 'https://registry.npmjs.org/'

export interface ManagedAgent {
  /** The program to run. */
  bin: string
  /** Codex's helper tools (ripgrep), which it expects on PATH. */
  pathDir?: string
  version: string
}

export interface InstallProgress {
  /** 0-100 while downloading, null while unpacking. */
  percent: number | null
  message: string
}

type Fetch = typeof fetch

async function exists(path: string): Promise<boolean> {
  try {
    await access(path, IS_WIN ? constants.F_OK : constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** True when `path` is `root` or inside it, after following links. */
async function inside(root: string, path: string): Promise<boolean> {
  try {
    const rel = relative(await realpath(root), await realpath(path))
    return !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`)
  } catch {
    return false
  }
}

/** Where the registry keeps the package, and its sha512. Only registry.npmjs.org is trusted. */
export async function registryEntry(
  pin: Pin,
  fetchImpl: Fetch = fetch
): Promise<{ tarball: string; integrity: string; size: number | null }> {
  const res = await fetchImpl(`${REGISTRY}${pin.name.replace('/', '%2f')}/${pin.version}`)
  if (!res.ok) throw new Error(`Couldn’t find ${pin.name} ${pin.version} (HTTP ${res.status}).`)
  const body = (await res.json()) as {
    name?: string
    version?: string
    dist?: { tarball?: string; integrity?: string; unpackedSize?: number }
  }
  const { tarball, integrity } = body.dist ?? {}
  if (body.name !== pin.name || body.version !== pin.version)
    throw new Error('The registry answered with a different package.')
  if (!tarball?.startsWith(REGISTRY) || !integrity?.startsWith('sha512-'))
    throw new Error('The registry didn’t give a download Forge can check.')
  return { tarball, integrity, size: body.dist?.unpackedSize ?? null }
}

/** Downloads to `dest`, hashing as it goes; throws (and deletes it) unless the sha512 or sha256 matches. */
export async function downloadVerified(
  url: string,
  integrity: string,
  dest: string,
  /** Called as it goes: the percentage when the size is known, and megabytes so far. */
  onPercent: (percent: number | null, mb: number) => void = () => {},
  fetchImpl: Fetch = fetch
): Promise<void> {
  const algorithm = integrity.match(/^(sha512|sha256)-/)?.[1]
  if (!algorithm) throw new Error('Forge doesn’t have a checksum it can check for this download.')
  const res = await fetchImpl(url)
  if (!res.ok || !res.body) throw new Error(`The download failed (HTTP ${res.status}).`)
  const total = Number(res.headers.get('content-length')) || null
  const hash = createHash(algorithm)
  let got = 0
  let shown = ''
  const source = Readable.fromWeb(res.body as Parameters<typeof Readable.fromWeb>[0])
  source.on('data', (chunk: Buffer) => {
    hash.update(chunk)
    got += chunk.length
    const percent = total ? Math.floor((got / total) * 100) : null
    const mb = Math.floor(got / 1_048_576)
    // The registry often sends no size, so report every whole megabyte too.
    const key = `${percent}:${mb}`
    if (key !== shown) {
      shown = key
      onPercent(percent, mb)
    }
  })
  await pipeline(source, createWriteStream(dest))
  if (`${algorithm}-${hash.digest('base64')}` !== integrity) {
    await rm(dest, { force: true })
    throw new Error('The download didn’t match its published checksum, so Forge deleted it.')
  }
}

/** Every entry under `root` is a plain file or folder: no links, nothing else. */
export async function onlyFilesAndFolders(root: string): Promise<boolean> {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    const s = await lstat(path)
    if (s.isDirectory()) {
      if (!(await onlyFilesAndFolders(path))) return false
    } else if (!s.isFile()) return false
  }
  return true
}

/** Finds the program inside an unpacked package folder (`<dir>/package`). */
export async function resolveIn(
  agent: AgentId,
  dir: string
): Promise<Omit<ManagedAgent, 'version'> | null> {
  const pkg = join(dir, 'package')
  if (agent === 'claude' || agent === 'opencode') {
    const bin =
      agent === 'claude'
        ? join(pkg, IS_WIN ? 'claude.exe' : 'claude')
        : join(pkg, 'bin', IS_WIN ? 'opencode.exe' : 'opencode')
    return (await exists(bin)) && (await inside(pkg, bin)) ? { bin } : null
  }
  // Codex describes its own layout in vendor/<target>/codex-package.json.
  const vendor = join(pkg, 'vendor')
  for (const target of await readdir(vendor).catch(() => [])) {
    const root = join(vendor, target)
    let layout: { layoutVersion?: number; entrypoint?: unknown; pathDir?: unknown }
    try {
      layout = JSON.parse(await readFile(join(root, 'codex-package.json'), 'utf-8'))
    } catch {
      continue
    }
    if (layout.layoutVersion !== 1 || typeof layout.entrypoint !== 'string') continue
    const parts = [layout.entrypoint, typeof layout.pathDir === 'string' ? layout.pathDir : null]
    if (parts.some((p) => p !== null && (isAbsolute(p) || p.includes('\0')))) continue
    let bin = join(root, layout.entrypoint)
    if (IS_WIN && !bin.toLowerCase().endsWith('.exe')) bin += '.exe'
    if (!(await exists(bin)) || !(await inside(root, bin))) continue
    const pathDir = typeof layout.pathDir === 'string' ? join(root, layout.pathDir) : undefined
    if (pathDir && !(await inside(root, pathDir))) continue
    return { bin, pathDir }
  }
  return null
}

/** Forge's own copy of an agent, if it has been set up on this computer. */
export async function managedAgent(
  agent: AgentId,
  /** Where the copies live (another folder only for the smoke check, agents.smoke.ts). */
  dir = AGENTS_DIR
): Promise<ManagedAgent | null> {
  const platform = currentPlatform()
  if (!platform) return null
  const pin = pinFor(agent, platform)
  const found = await resolveIn(agent, join(dir, pin.folder))
  return found ? { ...found, version: pin.version.replace(/-.*$/, '') } : null
}

export async function unpack(archive: string, into: string): Promise<void> {
  // Apple's and Windows' own tar, never one found on PATH on a Mac.
  const tar = IS_MAC ? '/usr/bin/tar' : 'tar'
  const res = await run(tar, ['-xzf', archive, '-C', into], { timeoutMs: 600_000 })
  if (res.code !== 0) throw new Error('Forge couldn’t unpack the download.')
}

const installing = new Map<string, Promise<ManagedAgent>>()

/** The names downloads are shown under. */
const NAMES: Record<string, string> = { claude: 'Claude', codex: 'Codex', opencode: 'OpenCode' }

/** Downloads and sets up Forge's copy of an agent (once; later calls share the same run). */
export function installManaged(
  agent: AgentId,
  onProgress: (p: InstallProgress) => void = () => {},
  fetchImpl: Fetch = fetch,
  dir = AGENTS_DIR
): Promise<ManagedAgent> {
  const key = `${dir}\0${agent}`
  const running = installing.get(key)
  if (running) return running
  const job = doInstall(agent, onProgress, fetchImpl, dir).finally(() => installing.delete(key))
  installing.set(key, job)
  return job
}

async function doInstall(
  agent: AgentId,
  onProgress: (p: InstallProgress) => void,
  fetchImpl: Fetch,
  dir: string
): Promise<ManagedAgent> {
  const already = await managedAgent(agent, dir)
  if (already) return already
  const platform = currentPlatform()
  if (!platform) throw new Error('This computer’s processor isn’t supported yet.')
  const pin = pinFor(agent, platform)
  const name = NAMES[agent] ?? agent

  await mkdir(dir, { recursive: true })
  const id = randomBytes(6).toString('hex')
  const archive = join(dir, `.download-${id}.tgz`)
  const staging = join(dir, `.staging-${id}`)
  const final = join(dir, pin.folder)
  try {
    onProgress({ percent: 0, message: `Downloading ${name}…` })
    const { tarball, integrity } = await registryEntry(pin, fetchImpl)
    await downloadVerified(
      tarball,
      integrity,
      archive,
      (percent, mb) => onProgress({ percent, message: `Downloading ${name}… ${mb} MB` }),
      fetchImpl
    )
    onProgress({ percent: null, message: `Unpacking ${name}…` })
    await mkdir(staging)
    await unpack(archive, staging)
    if (!(await onlyFilesAndFolders(staging)))
      throw new Error('The download contained links, so Forge didn’t use it.')
    const found = await resolveIn(agent, staging)
    if (!found) throw new Error(`Forge couldn’t find ${name} in the download.`)
    if (!IS_WIN) await chmod(found.bin, 0o755)
    await rm(final, { recursive: true, force: true })
    await rename(staging, final)
    const ready = await managedAgent(agent, dir)
    if (!ready) throw new Error(`${name} didn’t set up correctly. Please try again.`)
    return ready
  } finally {
    await rm(archive, { force: true })
    await rm(staging, { recursive: true, force: true })
  }
}

/** Removes copies of older pinned versions (and leftovers of interrupted downloads). */
export async function removeOldAgents(dir = AGENTS_DIR): Promise<void> {
  const platform = currentPlatform()
  if (!platform) return
  const keep = new Set([
    ...(['claude', 'codex', 'opencode'] as const).map((a) => pinFor(a, platform).folder),
    `dsh-${DSH_VERSION}`,
    AGY_FOLDER,
    GROK_FOLDER,
    MUSE_FOLDER
  ])
  for (const name of await readdir(dir).catch(() => [])) {
    if (!keep.has(name)) await rm(join(dir, name), { recursive: true, force: true })
  }
}
