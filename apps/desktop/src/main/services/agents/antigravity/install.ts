import { randomBytes } from 'crypto'
import { access, chmod, constants, lstat, mkdir, rename, rm } from 'fs/promises'
import { join } from 'path'
import { run } from '../../../lib/process'
import { IS_MAC, IS_WIN } from '../../../lib/platform'
import { AGENTS_DIR, downloadVerified, onlyFilesAndFolders, type InstallProgress } from '../managed'
import { AGY_FOLDER, AGY_VERSION, agyBuild, currentPlatform, type AgyBuild } from '../pins'

// Forge's own copy of Google's Antigravity CLI. It comes straight from Google's
// release bucket, checked against the sha512 in their release manifest, unpacked into
// a staging folder, then moved into place in one step. The self-updater is switched
// off when Forge runs it, so the pinned copy stays the one Forge tested.

export interface ManagedAntigravity {
  bin: string
  version: string
}

type Fetch = typeof fetch

async function exists(path: string): Promise<boolean> {
  try {
    if (!(await lstat(path)).isFile()) return false
    await access(path, IS_WIN ? constants.F_OK : constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** Forge's installed Gemini CLI, if it has been set up on this computer. */
export async function managedAntigravity(dir = AGENTS_DIR): Promise<ManagedAntigravity | null> {
  if (!currentPlatform()) return null
  const bin = join(dir, AGY_FOLDER, IS_WIN ? 'agy.exe' : 'agy')
  return (await exists(bin)) ? { bin, version: AGY_VERSION } : null
}

const installing = new Map<string, Promise<ManagedAntigravity>>()

/** Downloads and sets up Forge's copy of Gemini (once; later calls share the same run). */
export function installAntigravity(
  onProgress: (p: InstallProgress) => void = () => {},
  fetchImpl: Fetch = fetch,
  dir = AGENTS_DIR,
  /** Only for tests and the opt-in live install check. */
  build?: AgyBuild
): Promise<ManagedAntigravity> {
  const key = `${dir}\0${build?.url ?? AGY_VERSION}`
  const running = installing.get(key)
  if (running) return running
  const job = doInstall(onProgress, fetchImpl, dir, build).finally(() => installing.delete(key))
  installing.set(key, job)
  return job
}

async function doInstall(
  onProgress: (p: InstallProgress) => void,
  fetchImpl: Fetch,
  dir: string,
  wanted?: AgyBuild
): Promise<ManagedAntigravity> {
  const already = await managedAntigravity(dir)
  if (already) return already
  const platform = currentPlatform()
  if (!platform) throw new Error('This computer’s processor isn’t supported yet.')
  const build = wanted ?? agyBuild(platform)
  if (!build) throw new Error('Gemini isn’t available for this computer yet.')
  if (!/^[0-9a-f]{128}$/i.test(build.sha512))
    throw new Error('Forge doesn’t have a valid checksum for Gemini.')

  await mkdir(dir, { recursive: true })
  const id = randomBytes(6).toString('hex')
  const download = join(dir, `.download-${id}`)
  const staging = join(dir, `.staging-${id}`)
  const extract = join(dir, `.extract-${id}`)
  const final = join(dir, AGY_FOLDER)
  try {
    onProgress({ percent: 0, message: 'Downloading Gemini…' })
    await downloadVerified(
      build.url,
      `sha512-${Buffer.from(build.sha512, 'hex').toString('base64')}`,
      download,
      (percent, mb) => onProgress({ percent, message: `Downloading Gemini… ${mb} MB` }),
      fetchImpl
    )
    onProgress({
      percent: null,
      message: build.archive ? 'Unpacking Gemini…' : 'Setting up Gemini…'
    })
    await mkdir(staging)
    const binary = IS_WIN ? 'agy.exe' : 'agy'
    if (build.archive) {
      await mkdir(extract)
      const tar = IS_MAC ? '/usr/bin/tar' : 'tar'
      const res = await run(tar, ['-xzf', download, '-C', extract], { timeoutMs: 600_000 })
      if (res.code !== 0) throw new Error('Forge couldn’t unpack the Gemini download.')
      if (!(await onlyFilesAndFolders(extract)))
        throw new Error('The download contained links, so Forge didn’t use it.')
      const source = join(extract, 'antigravity')
      if (!(await lstat(source).catch(() => null))?.isFile())
        throw new Error('Forge couldn’t find Gemini in the download.')
      await rename(source, join(staging, binary))
    } else {
      await rename(download, join(staging, binary))
    }
    if (!IS_WIN) await chmod(join(staging, binary), 0o755)
    await rm(final, { recursive: true, force: true })
    await rename(staging, final)
    const ready = await managedAntigravity(dir)
    if (!ready) throw new Error('Gemini didn’t set up correctly. Please try again.')
    return ready
  } finally {
    await rm(download, { force: true })
    await rm(staging, { recursive: true, force: true })
    await rm(extract, { recursive: true, force: true })
  }
}
