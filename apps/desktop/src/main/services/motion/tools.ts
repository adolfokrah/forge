import { access } from 'fs/promises'
import { join } from 'path'
import { IS_WIN } from '../../lib/platform'
import { getUserEnv } from '../agents/shell-env'
import { FFMPEG_BIN, MOTION_CLI, MOTION_CONFIG_DIR, MOTION_RUNTIME_DIR } from './paths'
import { motionEnv, type MotionTools } from './motion-env'

// Finding the installed video tools, and the environment to run them in.

const exists = (p: string): Promise<boolean> =>
  access(p).then(
    () => true,
    () => false
  )

/** FFprobe from npm: each computer gets its own package (@ffprobe-installer/<platform>-<arch>). */
const FFPROBE_BIN = join(
  MOTION_RUNTIME_DIR,
  'node_modules',
  '@ffprobe-installer',
  `${process.platform}-${process.arch}`,
  IS_WIN ? 'ffprobe.exe' : 'ffprobe'
)

/** The tool's command, and Forge's FFmpeg when Forge installed it (else the computer's own). */
export async function motionTools(): Promise<MotionTools> {
  const [ffmpeg, ffprobe] = await Promise.all([exists(FFMPEG_BIN), exists(FFPROBE_BIN)])
  return {
    cli: MOTION_CLI,
    configDir: MOTION_CONFIG_DIR,
    ffmpeg: ffmpeg ? FFMPEG_BIN : undefined,
    ffprobe: ffprobe ? FFPROBE_BIN : undefined
  }
}

/** The person's environment, ready for the video tool. */
export async function motionToolEnv(): Promise<NodeJS.ProcessEnv> {
  return motionEnv(await getUserEnv(), await motionTools())
}

/** The FFmpeg to run directly (Forge's, else the one on PATH). */
export async function ffmpegCommand(): Promise<string> {
  return (await motionTools()).ffmpeg ?? 'ffmpeg'
}
export async function ffprobeCommand(): Promise<string> {
  return (await motionTools()).ffprobe ?? 'ffprobe'
}
