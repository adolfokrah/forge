import { mkdir, readFile, writeFile } from 'fs/promises'
import type { MotionRuntimeStatus } from '@shared/models'
import { emit } from '../../lib/events'
import { run } from '../../lib/process'
import { getUserEnv, resetUserEnv, which } from '../agents/shell-env'
import { installNode } from '../system/install-node'
import { applyEditorBundle } from './editor-bundle'
import { motionToolEnv } from './tools'
import { nodeAtLeast } from './motion-env'
import { MOTION_CLI, MOTION_READY_FILE, MOTION_RUNTIME_DIR } from './paths'
import {
  FFMPEG_STATIC_VERSION,
  FFPROBE_INSTALLER_VERSION,
  MIN_MOTION_NODE,
  MOTION_CLI_VERSION
} from './pins'

// Forge Motion's video tools, set up the first time someone uses Motion: the pinned video
// tool from npm (checked by npm against its published hash), FFmpeg when the computer has
// none, and the headless browser the tool renders with. All in ~/Forge/runtime/motion; no
// admin password. Usage data and self-updates stay off (see motion-env.ts).

let status: MotionRuntimeStatus | null = null
let installing: Promise<void> | null = null

function set(next: MotionRuntimeStatus): void {
  status = next
  emit('motion:runtime', next)
}

async function readyVersion(): Promise<string | null> {
  try {
    return (JSON.parse(await readFile(MOTION_READY_FILE, 'utf-8')) as { cli?: string }).cli ?? null
  } catch {
    return null
  }
}

/** Whether the video tools are ready, being set up, missing or failed. */
export async function motionStatus(): Promise<MotionRuntimeStatus> {
  if (status && status.state !== 'ready') return status
  return { state: (await readyVersion()) === MOTION_CLI_VERSION ? 'ready' : 'missing' }
}

async function ensureNode(): Promise<NodeJS.ProcessEnv> {
  let env = await getUserEnv()
  const version = async (): Promise<string> => {
    const node = await which('node', env)
    return node ? (await run(node, ['-v'], { env })).stdout : ''
  }
  if (nodeAtLeast(await version(), MIN_MOTION_NODE)) return env
  set({ state: 'installing', step: 'Updating Node.js' })
  await installNode()
  resetUserEnv()
  env = await getUserEnv()
  if (!nodeAtLeast(await version(), MIN_MOTION_NODE))
    throw new Error('Forge Motion needs a newer Node.js. Update it from Settings, then try again.')
  return env
}

async function installPackages(env: NodeJS.ProcessEnv): Promise<void> {
  const npm = await which('npm', env)
  if (!npm) throw new Error('Forge Motion needs Node.js. Install it from Settings, then try again.')
  // FFmpeg only when the computer has none of its own.
  const hasFfmpeg = !!(await which('ffmpeg', env)) && !!(await which('ffprobe', env))
  const packages = [
    `hyperframes@${MOTION_CLI_VERSION}`,
    ...(hasFfmpeg
      ? []
      : [
          `ffmpeg-static@${FFMPEG_STATIC_VERSION}`,
          `@ffprobe-installer/ffprobe@${FFPROBE_INSTALLER_VERSION}`
        ])
  ]
  await mkdir(MOTION_RUNTIME_DIR, { recursive: true })
  await writeFile(`${MOTION_RUNTIME_DIR}/package.json`, '{ "private": true }\n')
  set({ state: 'installing', step: 'Downloading the video tools' })
  const res = await run(
    npm,
    [
      'install',
      '--prefix',
      MOTION_RUNTIME_DIR,
      '--no-audit',
      '--no-fund',
      '--save-exact',
      ...packages
    ],
    { env: { ...env, npm_config_loglevel: 'error' }, cwd: MOTION_RUNTIME_DIR, timeoutMs: 900_000 }
  )
  if (res.code !== 0)
    throw new Error(
      "Forge couldn't download the video tools. Check your internet connection and try again."
    )
}

async function installBrowser(): Promise<void> {
  set({ state: 'installing', step: 'Downloading the video renderer' })
  const res = await run(MOTION_CLI, ['browser', 'ensure'], {
    env: await motionToolEnv(),
    cwd: MOTION_RUNTIME_DIR,
    timeoutMs: 900_000
  })
  if (res.code !== 0)
    throw new Error(
      "Forge couldn't download the video renderer. Check your internet connection and try again."
    )
}

/** Sets up the video tools if they aren't ready (once at a time); resolves when they are. */
export function ensureMotionRuntime(): Promise<void> {
  installing ??= (async () => {
    if ((await motionStatus()).state === 'ready') {
      await applyEditorBundle()
      return
    }
    set({ state: 'installing', step: 'Getting ready' })
    const env = await ensureNode()
    await installPackages(env)
    await installBrowser()
    set({ state: 'installing', step: 'Setting up the editor' })
    await applyEditorBundle()
    await writeFile(MOTION_READY_FILE, JSON.stringify({ cli: MOTION_CLI_VERSION }) + '\n')
    set({ state: 'ready' })
  })()
    .catch((e: Error) => {
      set({ state: 'failed', error: e.message })
      throw e
    })
    .finally(() => {
      installing = null
    })
  return installing
}
