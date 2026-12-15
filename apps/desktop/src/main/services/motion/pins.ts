// The exact versions of the video tools Forge Motion installs. Bump them together, then run
// `pnpm motion:editor` (the editor is built from the same version) and the motion tests.

/** The video tool's command line (it renders HTML to video and serves the editor). */
export const MOTION_CLI_VERSION = '0.10.46'
/** FFmpeg, installed only when the computer has none of its own. */
export const FFMPEG_STATIC_VERSION = '5.3.0'
export const FFPROBE_INSTALLER_VERSION = '2.1.2'
/** The video tool needs Node.js 22.19 or newer. */
export const MIN_MOTION_NODE = [22, 19] as const
