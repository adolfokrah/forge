import { mkdir, mkdtemp, readFile, rm, stat } from 'fs/promises'
import { tmpdir } from 'os'
import { basename, isAbsolute, join } from 'path'
import type { FigmaScreen } from '@shared/models'
import { run } from '../../lib/process'
import { getUserEnv, RUNTIME_DIR, which } from '../agents/shell-env'

// Reads Figma .fig files (File > Save local copy) with figlens (MIT,
// github.com/runkids/figlens): no Figma login, nothing leaves the Mac. figlens
// is installed on first use into Forge's runtime folder; its launcher downloads
// the release binary and checks it against the release's SHA256SUMS.

export const FIGLENS_VERSION = '0.14.7'
const PREFIX = join(RUNTIME_DIR, 'npm-global')
const BIN = join(PREFIX, 'bin', 'figlens')

let installing: Promise<string> | null = null

async function installed(): Promise<boolean> {
  const res = await run(BIN, ['--version'], { env: await getUserEnv(), timeoutMs: 120_000 }).catch(
    () => null
  )
  return !!res && res.code === 0 && res.stdout.includes(FIGLENS_VERSION)
}

/** The figlens command, installing it the first time. */
export function figlens(): Promise<string> {
  installing ??= (async () => {
    if (await installed()) return BIN
    const env = await getUserEnv()
    const npm = await which('npm', env)
    if (!npm)
      throw new Error('Reading Figma files needs Node.js. Install it from the welcome screen.')
    const res = await run(
      npm,
      [
        'install',
        '-g',
        `@runkids/figlens@${FIGLENS_VERSION}`,
        '--prefix',
        PREFIX,
        '--no-audit',
        '--no-fund'
      ],
      { env, timeoutMs: 300_000 }
    )
    if (res.code !== 0 || !(await installed()))
      throw new Error('Forge could not set up its Figma reader. Check your internet connection.')
    return BIN
  })().catch((e) => {
    installing = null
    throw e
  })
  return installing
}

async function figlensRun(args: string[], timeoutMs = 120_000): Promise<string> {
  const bin = await figlens()
  const res = await run(bin, args, { env: await getUserEnv(), timeoutMs })
  if (res.code !== 0)
    throw new Error(
      /not a fig|unsupported|invalid|magic/i.test(res.stderr)
        ? 'That file is not a Figma design Forge can read. In Figma use File, Save local copy.'
        : res.stderr.trim().split('\n').pop() || 'Forge could not read that Figma file.'
    )
  return res.stdout
}

/** Figma layer ids ("12:34", "I12:34;56:78"); never something figlens reads as an option. */
const NODE_ID = /^[A-Za-z0-9][A-Za-z0-9:;_-]{0,199}$/

function checkId(id: string): void {
  if (!NODE_ID.test(id)) throw new Error('That is not a Figma screen id.')
}

export async function checkFigFile(path: string): Promise<void> {
  // A full path (figlens has no "--", so this keeps the file from being read as an option).
  if (!isAbsolute(path)) throw new Error('That file could not be found.')
  if (!/\.fig$/i.test(path))
    throw new Error('Choose a .fig file (in Figma: File, Save local copy).')
  const s = await stat(path).catch(() => null)
  if (!s?.isFile()) throw new Error('That file could not be found.')
}

interface TreeEntry {
  id: string
  type: string
  name: string
  size?: [number, number]
  page?: string
  firstText?: string
}

/**
 * The screens worth building from: frames at least phone-sized, not helper
 * layers (names starting "_") or divider pages. Exported for tests.
 */
export function pickScreens(entries: TreeEntry[], pages: Map<string, string>): FigmaScreen[] {
  return entries
    .filter((e) => {
      if (!e.size || e.size[0] < 320 || e.size[1] < 320) return false
      if (!['FRAME', 'COMPONENT', 'COMPONENT_SET', 'INSTANCE', 'SECTION'].includes(e.type))
        return false
      if (/^[_.]/.test(e.name.trim())) return false
      const page = pages.get(e.page ?? '') ?? ''
      return !/^[-–—\s]*$/.test(page)
    })
    .map((e) => {
      const [w, h] = e.size!
      const text = e.firstText?.replace(/\s+/g, ' ').trim() || null
      return {
        id: e.id,
        name: e.name.trim() || text || 'Untitled frame',
        page: pages.get(e.page ?? '') ?? '',
        width: Math.round(w),
        height: Math.round(h),
        kind: screenKind(e.type, w, h),
        hint: text && e.name.trim() && text !== e.name.trim() ? text.slice(0, 60) : null
      }
    })
}

/** Website page, phone screen, other artwork (posts, banners) or a component. */
export function screenKind(type: string, w: number, h: number): FigmaScreen['kind'] {
  if (type.startsWith('COMPONENT') || type === 'INSTANCE') return 'component'
  if (w >= 1024 && h >= 600) return 'website'
  if (w >= 320 && w <= 480 && h >= 560) return 'phone'
  return 'other'
}

export async function listScreens(path: string): Promise<{ name: string; screens: FigmaScreen[] }> {
  await checkFigFile(path)
  const [framesRaw, pagesRaw] = await Promise.all([
    figlensRun(['tree', path, '--top-frames', '--json']),
    figlensRun(['tree', path, '--depth', '1', '--json'])
  ])
  const root = JSON.parse(pagesRaw) as { children?: { id: string; name: string }[] }
  const pages = new Map((root.children ?? []).map((p) => [p.id, p.name]))
  return {
    name: basename(path).replace(/\.fig$/i, ''),
    screens: pickScreens(JSON.parse(framesRaw) as TreeEntry[], pages)
  }
}

/** A small picture of one screen, as a data URL. */
export async function screenThumbnail(path: string, id: string): Promise<string> {
  await checkFigFile(path)
  checkId(id)
  const dir = await mkdtemp(join(tmpdir(), 'forge-fig-'))
  try {
    const out = join(dir, 'thumb.webp')
    await figlensRun(['export', path, id, out, '--max-size', '480', '--quality', '70'])
    return `data:image/webp;base64,${(await readFile(out)).toString('base64')}`
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

/**
 * Writes a design bundle for one screen into `outDir`: layout and text
 * (design/nodes.json), variables, fonts, images and icons (assets/), a
 * reference picture (references/screen.png) and context.md for the AI.
 */
export async function bundleScreen(path: string, id: string, outDir: string): Promise<void> {
  checkId(id)
  await checkFigFile(path)
  if (!isAbsolute(outDir)) throw new Error('Forge could not unpack the Figma design.')
  await mkdir(outDir, { recursive: true })
  const zip = `${outDir}.zip`
  try {
    await figlensRun(['bundle', path, id, zip], 300_000)
    // Only plain files and folders inside the bundle: no links (a link could point a
    // later file outside the project) and no names that climb out.
    const list = await run('/usr/bin/zipinfo', [zip], { timeoutMs: 60_000 })
    if (list.code !== 0 || !safeZipListing(list.stdout))
      throw new Error('Forge could not unpack the Figma design.')
    const unzip = await run('/usr/bin/unzip', ['-q', '-o', zip, '-d', outDir], {
      timeoutMs: 120_000
    })
    if (unzip.code !== 0) throw new Error('Forge could not unpack the Figma design.')
  } finally {
    await rm(zip, { force: true })
  }
}

/** zipinfo's long listing: every entry a file or folder with a relative, non-climbing name. */
export function safeZipListing(listing: string): boolean {
  for (const line of listing.split('\n')) {
    if (!line.trim() || /^(Archive:|Zip file size:|\d+ files?,)/.test(line)) continue
    const m = line.match(/^(\S+)\s+\S+\s+\S+\s+\d+\s+\S+\s+\S+\s+\S+\s+\S+\s(.+)$/)
    if (!m || (m[1][0] !== '-' && m[1][0] !== 'd')) return false
    const name = m[2]
    if (name.startsWith('/') || name.includes('\\') || name.split('/').includes('..')) return false
  }
  return true
}
