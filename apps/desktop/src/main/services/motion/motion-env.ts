import { delimiter, dirname } from 'path'

// The environment every video tool command runs with, Forge's or the AI's.

export interface MotionTools {
  /** The video tool's command. */
  cli: string
  /** FFmpeg and FFprobe Forge installed; unset when the computer has its own. */
  ffmpeg?: string
  ffprobe?: string
  /** The tool's settings folder, apart from any copy the person installed. */
  configDir: string
}

/**
 * The environment for the video tool: its command first on PATH, no usage data, no update
 * checks or self-installs (Forge pins the version), and Forge's FFmpeg when it installed one.
 */
export function motionEnv(base: NodeJS.ProcessEnv, tools: MotionTools): NodeJS.ProcessEnv {
  const path = [dirname(tools.cli), base.PATH ?? ''].filter(Boolean).join(delimiter)
  return {
    ...base,
    PATH: path,
    HYPERFRAMES_NO_TELEMETRY: '1',
    DO_NOT_TRACK: '1',
    HYPERFRAMES_NO_UPDATE_CHECK: '1',
    HYPERFRAMES_NO_AUTO_INSTALL: '1',
    HYPERFRAMES_SKIP_SKILLS: '1',
    HYPERFRAMES_CONFIG_DIR: tools.configDir,
    ...(tools.ffmpeg ? { HYPERFRAMES_FFMPEG_PATH: tools.ffmpeg } : {}),
    ...(tools.ffprobe ? { HYPERFRAMES_FFPROBE_PATH: tools.ffprobe } : {})
  }
}

/** Whether a `node -v` answer ("v22.19.0") is at least the version the tool needs. */
export function nodeAtLeast(version: string, min: readonly [number, number]): boolean {
  const m = version.trim().match(/^v?(\d+)\.(\d+)/)
  if (!m) return false
  const [major, minor] = [Number(m[1]), Number(m[2])]
  return major > min[0] || (major === min[0] && minor >= min[1])
}
