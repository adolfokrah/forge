import { createHash } from 'crypto'
import { access, mkdir, rename, rm, writeFile } from 'fs/promises'
import { join } from 'path'
import { run } from '../../../lib/process'
import { IS_WIN } from '../../../lib/platform'
import { AGENTS_DIR, downloadVerified, registryEntry, type InstallProgress } from '../managed'
import { currentPlatform, type Platform } from '../pins'

// Forge's own DeepSeek Harness: a standalone Node (the one DeepSeek ships its
// desktop runtime with) plus the ACP and account packages, installed from the npm
// registry on first use. The full `@deepseek-ai/dsh` package would pull 99 packages
// (LibreOffice, computer use, the whole web UI); the ACP app only needs these, and
// the launcher itself is dropped in from its own verified tarball.

export const DSH_VERSION = '0.3.0-rc.1'

/** The Node DeepSeek's own desktop runtime ships (and the version DSH requires). */
export const DSH_NODE_VERSION = '24.22.3'

/** Everything the `acp` profile boots, at the pinned version. */
const DSH_PACKAGES: Record<string, string> = {
  '@deepseek-ai/cordis': '~4.2.0',
  '@deepseek-ai/dsh-acp-app': DSH_VERSION,
  '@deepseek-ai/dsh-app-boot': DSH_VERSION,
  '@deepseek-ai/dsh-atomic-write': DSH_VERSION,
  '@deepseek-ai/dsh-base': DSH_VERSION,
  '@deepseek-ai/dsh-cmdline': DSH_VERSION,
  '@deepseek-ai/dsh-deepseek-account': DSH_VERSION,
  '@deepseek-ai/dsh-deepseek-auth': DSH_VERSION,
  '@deepseek-ai/dsh-home-paths': DSH_VERSION,
  '@deepseek-ai/dsh-http-proxy': DSH_VERSION,
  '@deepseek-ai/dsh-launch-environment': DSH_VERSION,
  '@deepseek-ai/dsh-llm-deepseek-account': DSH_VERSION,
  '@deepseek-ai/dsh-official-bundles': DSH_VERSION
}

const NODE_DIST = `https://nodejs.org/dist/v${DSH_NODE_VERSION}`

/** Forge's installed DeepSeek Harness. */
export interface ManagedDeepSeek {
  /** The Node binary it runs on. */
  node: string
  /** The launcher (`lib/bin.js`) of the pinned `@deepseek-ai/dsh`. */
  launcher: string
  version: string
  folder: string
}

type Fetch = typeof fetch

/** The Node archive for this computer, or null when there isn't one. */
export function nodeArchive(
  platform: Platform
): { file: string; root: string; zip: boolean } | null {
  const target: Record<Platform, string | null> = {
    'darwin-arm64': 'darwin-arm64',
    'darwin-x64': 'darwin-x64',
    'linux-arm64': 'linux-arm64',
    'linux-x64': 'linux-x64',
    'win32-arm64': 'win-arm64',
    'win32-x64': 'win-x64'
  }
  const t = target[platform]
  if (!t) return null
  const root = `node-v${DSH_NODE_VERSION}-${t}`
  return {
    file: `${root}.${t.startsWith('win') ? 'zip' : 'tar.gz'}`,
    root,
    zip: t.startsWith('win')
  }
}

/** The checksum the Node release publishes for one file. */
export function checksumFor(shasums: string, file: string): string | null {
  for (const line of shasums.split('\n')) {
    const m = /^([0-9a-f]{64})\s+\*?(.+)$/.exec(line.trim())
    if (m && m[2] === file) return m[1]
  }
  return null
}

/** Downloads `url` and writes it to `dest` only if its sha256 is `sha256`. */
async function downloadNode(
  url: string,
  sha256: string,
  dest: string,
  onProgress: (p: InstallProgress) => void,
  fetchImpl: Fetch
): Promise<void> {
  const res = await fetchImpl(url)
  if (!res.ok) throw new Error(`Downloading Node failed (HTTP ${res.status}).`)
  const bytes = Buffer.from(await res.arrayBuffer())
  const digest = createHash('sha256').update(bytes).digest('hex')
  if (digest !== sha256)
    throw new Error('The Node download didn’t match nodejs.org, so Forge stopped.')
  await writeFile(dest, bytes)
  onProgress({ percent: 100, message: 'Downloading Node… done' })
}

/** Unpacks an archive, dropping the single top folder it contains. */
async function unpack(archive: string, into: string, zip: boolean): Promise<void> {
  const tar = process.platform === 'darwin' ? '/usr/bin/tar' : 'tar'
  const args = zip
    ? ['-xf', archive, '-C', into, '--strip-components=1']
    : ['-xzf', archive, '-C', into, '--strip-components=1']
  const res = await run(tar, args, { timeoutMs: 600_000 })
  if (res.code !== 0) throw new Error('Forge couldn’t unpack the Node download.')
}

/** The Node binary and npm's entry point inside an unpacked Node folder. */
export function nodePaths(nodeDir: string): { node: string; npm: string } {
  return IS_WIN
    ? {
        node: join(nodeDir, 'node.exe'),
        npm: join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js')
      }
    : {
        node: join(nodeDir, 'bin', 'node'),
        npm: join(nodeDir, 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')
      }
}

/** Forge's copy of DeepSeek Harness, if it has been installed on this computer. */
export async function managedDeepSeek(dir = AGENTS_DIR): Promise<ManagedDeepSeek | null> {
  const folder = `dsh-${DSH_VERSION}`
  const node = nodePaths(join(dir, folder)).node
  const launcher = join(dir, folder, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js')
  try {
    await access(launcher)
    await access(node)
  } catch {
    return null
  }
  return { node, launcher, version: DSH_VERSION, folder }
}

const installing = new Map<string, Promise<ManagedDeepSeek>>()

/** Installs DeepSeek Harness once; later calls share the same run. */
export function installDeepSeek(
  onProgress: (p: InstallProgress) => void = () => {},
  fetchImpl: Fetch = fetch,
  dir = AGENTS_DIR
): Promise<ManagedDeepSeek> {
  const running = installing.get(dir)
  if (running) return running
  const job = doInstall(onProgress, fetchImpl, dir).finally(() => installing.delete(dir))
  installing.set(dir, job)
  return job
}

async function doInstall(
  onProgress: (p: InstallProgress) => void,
  fetchImpl: Fetch,
  dir: string
): Promise<ManagedDeepSeek> {
  const already = await managedDeepSeek(dir)
  if (already) return already
  const platform = currentPlatform()
  if (!platform) throw new Error('This computer’s processor isn’t supported yet.')
  const archive = nodeArchive(platform)
  if (!archive) throw new Error('DeepSeek Harness isn’t available for this computer yet.')

  await mkdir(dir, { recursive: true })
  const id = createHash('sha256').update(`${Date.now()}${Math.random()}`).digest('hex').slice(0, 12)
  const staging = join(dir, `.dsh-staging-${id}`)
  const final = join(dir, `dsh-${DSH_VERSION}`)
  const download = join(dir, `.dsh-download-${id}`)
  try {
    onProgress({ percent: 0, message: 'Downloading Node…' })
    const sums = await fetchImpl(`${NODE_DIST}/SHASUMS256.txt`).then((r) => {
      if (!r.ok) throw new Error('Couldn’t reach nodejs.org to check the download.')
      return r.text()
    })
    const sha256 = checksumFor(sums, archive.file)
    if (!sha256) throw new Error('nodejs.org didn’t publish a checksum for this build.')
    await downloadNode(`${NODE_DIST}/${archive.file}`, sha256, download, onProgress, fetchImpl)

    onProgress({ percent: null, message: 'Unpacking Node…' })
    await mkdir(staging)
    await unpack(download, staging, archive.zip)
    const paths = nodePaths(staging)

    onProgress({ percent: null, message: 'Installing DeepSeek Harness…' })
    await writeFile(
      join(staging, 'package.json'),
      JSON.stringify({ name: 'forge-deepseek', private: true, dependencies: DSH_PACKAGES }, null, 2)
    )
    const installed = await run(
      paths.node,
      [
        paths.npm,
        'install',
        '--omit=dev',
        // No third-party install scripts: every package here ships its binaries.
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--prefix',
        staging
      ],
      { cwd: staging, timeoutMs: 900_000 }
    )
    if (installed.code !== 0)
      throw new Error(
        `Installing DeepSeek Harness failed. ${(installed.stderr || installed.stdout).slice(-2000)}`.trim()
      )

    onProgress({ percent: null, message: 'Adding the launcher…' })
    const pin = { name: '@deepseek-ai/dsh', version: DSH_VERSION, folder: '' }
    const entry = await registryEntry(pin, fetchImpl)
    const launcherArchive = `${download}.tgz`
    await downloadVerified(
      entry.tarball,
      entry.integrity,
      launcherArchive,
      () => onProgress({ percent: null, message: 'Downloading the launcher…' }),
      fetchImpl
    )
    const launcherDir = join(staging, 'node_modules', '@deepseek-ai', 'dsh')
    await mkdir(launcherDir, { recursive: true })
    await unpack(launcherArchive, launcherDir, false)

    const check = await run(paths.node, [join(launcherDir, 'lib', 'bin.js'), '--version'], {
      timeoutMs: 60_000
    })
    if (check.code !== 0 || !check.stdout.includes(DSH_VERSION))
      throw new Error('DeepSeek Harness didn’t start after installing.')

    await rm(final, { recursive: true, force: true })
    await rename(staging, final)
    const ready = await managedDeepSeek(dir)
    if (!ready) throw new Error('DeepSeek Harness didn’t install correctly. Please try again.')
    return ready
  } finally {
    await rm(download, { force: true })
    await rm(staging, { recursive: true, force: true })
  }
}
