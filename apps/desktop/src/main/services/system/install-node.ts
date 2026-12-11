import { createHash } from 'crypto'
import { createWriteStream } from 'fs'
import { mkdir, rename, rm } from 'fs/promises'
import { join } from 'path'
import { shell } from 'electron'
import { run } from '../../lib/process'
import { RUNTIME_DIR, resetUserEnv } from '../agents/shell-env'
import { pickLts, type NodeRelease } from './node-version'
import { progress } from './setup-progress'

// Node.js: the official LTS build, checked against its published checksum and
// unpacked into ~/Forge/runtime/node. No admin password needed.

/** Downloads and unpacks Node.js for Forge's own use, reporting progress. */
export async function installNode(): Promise<void> {
  const platform =
    process.platform === 'darwin'
      ? 'darwin'
      : process.platform === 'linux'
        ? 'linux'
        : process.platform === 'win32'
          ? 'win'
          : null
  // Windows builds come as .zip; macOS and Linux as .tar.gz.
  const ext = platform === 'win' ? 'zip' : 'tar.gz'
  const arch = process.arch === 'arm64' ? 'arm64' : process.arch === 'x64' ? 'x64' : null
  if (!platform || !arch) {
    await shell.openExternal('https://nodejs.org/en/download')
    progress({
      target: 'node',
      state: 'waiting',
      percent: null,
      message: 'Install Node.js from the page that opened, then come back.'
    })
    return
  }

  progress({ target: 'node', state: 'running', percent: 0, message: 'Finding the latest Node.js…' })
  const releases = (await (
    await fetch('https://nodejs.org/dist/index.json')
  ).json()) as NodeRelease[]
  const lts = pickLts(releases)
  if (!lts) throw new Error('Could not find a Node.js version to install.')
  const name = `node-${lts.version}-${platform}-${arch}`
  const base = `https://nodejs.org/dist/${lts.version}`

  const sums = await (await fetch(`${base}/SHASUMS256.txt`)).text()
  const expected = sums
    .split('\n')
    .find((l) => l.endsWith(`  ${name}.${ext}`))
    ?.split(/\s+/)[0]
  if (!expected) throw new Error('Could not verify the Node.js download.')

  await mkdir(RUNTIME_DIR, { recursive: true })
  const archive = join(RUNTIME_DIR, `${name}.${ext}`)
  const res = await fetch(`${base}/${name}.${ext}`)
  if (!res.ok || !res.body)
    throw new Error('The Node.js download failed. Check your internet connection.')
  const total = Number(res.headers.get('content-length')) || 0
  const hash = createHash('sha256')
  const out = createWriteStream(archive)
  let got = 0
  let lastPct = -1
  const reader = res.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    hash.update(value)
    got += value.length
    if (!out.write(value)) await new Promise<void>((r) => out.once('drain', () => r()))
    const pct = total ? Math.floor((got / total) * 90) : null
    if (pct !== null && pct !== lastPct) {
      lastPct = pct
      progress({
        target: 'node',
        state: 'running',
        percent: pct,
        message: `Downloading Node.js ${lts.version}…`
      })
    }
  }
  await new Promise<void>((resolve, reject) =>
    out.end((e?: Error | null) => (e ? reject(e) : resolve()))
  )

  // Never run a download that doesn't match the checksum Node.js publishes.
  if (hash.digest('hex') !== expected) {
    await rm(archive, { force: true })
    throw new Error('The Node.js download was damaged. Please try again.')
  }

  progress({ target: 'node', state: 'running', percent: 95, message: 'Unpacking…' })
  // Windows 10+ ships tar.exe, which also opens .zip files.
  const unpack =
    platform === 'win'
      ? await run('tar', ['-xf', archive, '-C', RUNTIME_DIR], { timeoutMs: 300_000 })
      : await run('/usr/bin/tar', ['-xzf', archive, '-C', RUNTIME_DIR], { timeoutMs: 120_000 })
  await rm(archive, { force: true })
  if (unpack.code !== 0) throw new Error('Could not unpack Node.js.')
  await rm(join(RUNTIME_DIR, 'node'), { recursive: true, force: true })
  await rename(join(RUNTIME_DIR, name), join(RUNTIME_DIR, 'node'))
  resetUserEnv()
}
