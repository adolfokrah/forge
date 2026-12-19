import { randomBytes } from 'crypto'
import { createReadStream, createWriteStream } from 'fs'
import { access, chmod, constants, lstat, mkdir, rename, rm } from 'fs/promises'
import { join } from 'path'
import { pipeline } from 'stream/promises'
import { createBrotliDecompress } from 'zlib'
import { IS_WIN } from '../../../lib/platform'
import {
  AGENTS_DIR,
  downloadVerified,
  onlyFilesAndFolders,
  registryEntry,
  unpack,
  type InstallProgress
} from '../managed'
import { currentPlatform, GROK_FOLDER, GROK_VERSION, grokPin, type Pin } from '../pins'

// Forge's own copy of xAI's Grok Build CLI. It comes straight from the npm registry,
// exactly as xAI publishes it: checked against the registry's sha512, unpacked into a
// staging folder, its program decompressed (xAI ships it Brotli-packed, as their own
// installer unpacks it), then moved into place in one step. The bytes are xAI's own,
// so the program keeps their code signature.

export interface ManagedGrok {
  bin: string
  version: string
}

type Fetch = typeof fetch

const EXE = IS_WIN ? 'grok.exe' : 'grok'

/** Where the program sits inside an unpacked package folder. */
const programIn = (dir: string): string => join(dir, 'package', 'bin', EXE)

async function isProgram(path: string): Promise<boolean> {
  try {
    if (!(await lstat(path)).isFile()) return false
    await access(path, IS_WIN ? constants.F_OK : constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** Forge's installed Grok, if it has been set up on this computer. */
export async function managedGrok(dir = AGENTS_DIR): Promise<ManagedGrok | null> {
  if (!currentPlatform()) return null
  const bin = programIn(join(dir, GROK_FOLDER))
  return (await isProgram(bin)) ? { bin, version: GROK_VERSION } : null
}

const installing = new Map<string, Promise<ManagedGrok>>()

/** Downloads and sets up Forge's copy of Grok (once; later calls share the same run). */
export function installGrok(
  onProgress: (p: InstallProgress) => void = () => {},
  fetchImpl: Fetch = fetch,
  dir = AGENTS_DIR,
  /** Only for tests. */
  pin?: Pin
): Promise<ManagedGrok> {
  const key = `${dir}\0${pin?.name ?? GROK_VERSION}`
  const running = installing.get(key)
  if (running) return running
  const job = doInstall(onProgress, fetchImpl, dir, pin).finally(() => installing.delete(key))
  installing.set(key, job)
  return job
}

async function doInstall(
  onProgress: (p: InstallProgress) => void,
  fetchImpl: Fetch,
  dir: string,
  wanted?: Pin
): Promise<ManagedGrok> {
  const already = await managedGrok(dir)
  if (already) return already
  const platform = currentPlatform()
  if (!platform) throw new Error('This computer’s processor isn’t supported yet.')
  const pin = wanted ?? grokPin(platform)

  await mkdir(dir, { recursive: true })
  const id = randomBytes(6).toString('hex')
  const archive = join(dir, `.download-${id}.tgz`)
  const staging = join(dir, `.staging-${id}`)
  const final = join(dir, GROK_FOLDER)
  try {
    onProgress({ percent: 0, message: 'Downloading Grok…' })
    const { tarball, integrity } = await registryEntry(pin, fetchImpl)
    await downloadVerified(
      tarball,
      integrity,
      archive,
      (percent, mb) => onProgress({ percent, message: `Downloading Grok… ${mb} MB` }),
      fetchImpl
    )
    onProgress({ percent: null, message: 'Unpacking Grok…' })
    await mkdir(staging)
    await unpack(archive, staging)
    if (!(await onlyFilesAndFolders(staging)))
      throw new Error('The download contained links, so Forge didn’t use it.')
    const bin = programIn(staging)
    const packed = `${bin}.br`
    if (!(await lstat(packed).catch(() => null))?.isFile())
      throw new Error('Forge couldn’t find Grok in the download.')
    await pipeline(createReadStream(packed), createBrotliDecompress(), createWriteStream(bin))
    await rm(packed, { force: true })
    if (!IS_WIN) await chmod(bin, 0o755)
    await rm(final, { recursive: true, force: true })
    await rename(staging, final)
    const ready = await managedGrok(dir)
    if (!ready) throw new Error('Grok didn’t set up correctly. Please try again.')
    return ready
  } finally {
    await rm(archive, { force: true })
    await rm(staging, { recursive: true, force: true })
  }
}
