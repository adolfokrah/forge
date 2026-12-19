import { randomBytes } from 'crypto'
import { access, chmod, constants, lstat, mkdir, rename, rm } from 'fs/promises'
import { join } from 'path'
import { IS_WIN } from '../../../lib/platform'
import { AGENTS_DIR, downloadVerified, type InstallProgress } from '../managed'
import { currentPlatform, MUSE_FOLDER, MUSE_VERSION, museBuild, type MuseBuild } from '../pins'

// Forge's own copy of Meta's Muse Code CLI. It comes straight from Meta's release
// server, checked against the sha256 in their release manifest, then moved into place
// in one step. Forge runs the program itself, not Meta's self-updating launcher, so the
// pinned copy stays the one Forge tested.

export interface ManagedMuse {
  bin: string
  version: string
}

type Fetch = typeof fetch

const EXE = IS_WIN ? 'muse.exe' : 'muse'

async function isProgram(path: string): Promise<boolean> {
  try {
    if (!(await lstat(path)).isFile()) return false
    await access(path, IS_WIN ? constants.F_OK : constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** Forge's installed Muse Code, if it has been set up on this computer. */
export async function managedMuse(dir = AGENTS_DIR): Promise<ManagedMuse | null> {
  if (!currentPlatform()) return null
  const bin = join(dir, MUSE_FOLDER, EXE)
  return (await isProgram(bin)) ? { bin, version: MUSE_VERSION.replace(/-.*$/, '') } : null
}

const installing = new Map<string, Promise<ManagedMuse>>()

/** Downloads and sets up Forge's copy of Muse Code (once; later calls share the same run). */
export function installMuse(
  onProgress: (p: InstallProgress) => void = () => {},
  fetchImpl: Fetch = fetch,
  dir = AGENTS_DIR,
  /** Only for tests. */
  build?: MuseBuild
): Promise<ManagedMuse> {
  const key = `${dir}\0${build?.url ?? MUSE_VERSION}`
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
  wanted?: MuseBuild
): Promise<ManagedMuse> {
  const already = await managedMuse(dir)
  if (already) return already
  const platform = currentPlatform()
  if (!platform) throw new Error('This computer’s processor isn’t supported yet.')
  const build = wanted ?? museBuild(platform)
  if (!/^[0-9a-f]{64}$/i.test(build.sha256))
    throw new Error('Forge doesn’t have a valid checksum for Muse.')

  await mkdir(dir, { recursive: true })
  const id = randomBytes(6).toString('hex')
  const download = join(dir, `.download-${id}`)
  const staging = join(dir, `.staging-${id}`)
  const final = join(dir, MUSE_FOLDER)
  try {
    onProgress({ percent: 0, message: 'Downloading Muse…' })
    await downloadVerified(
      build.url,
      `sha256-${Buffer.from(build.sha256, 'hex').toString('base64')}`,
      download,
      (percent, mb) => onProgress({ percent, message: `Downloading Muse… ${mb} MB` }),
      fetchImpl
    )
    onProgress({ percent: null, message: 'Setting up Muse…' })
    await mkdir(staging)
    await rename(download, join(staging, EXE))
    if (!IS_WIN) await chmod(join(staging, EXE), 0o755)
    await rm(final, { recursive: true, force: true })
    await rename(staging, final)
    const ready = await managedMuse(dir)
    if (!ready) throw new Error('Muse didn’t set up correctly. Please try again.')
    return ready
  } finally {
    await rm(download, { force: true })
    await rm(staging, { recursive: true, force: true })
  }
}
