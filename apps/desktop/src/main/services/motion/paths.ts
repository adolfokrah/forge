import { dirname, join } from 'path'
import { IS_WIN } from '../../lib/platform'
import { RUNTIME_DIR } from '../agents/shell-env'
import { FORGE_PLUGIN_DIR } from '../agents/instructions'

// Where Forge Motion keeps things: its tools in Forge's runtime folder, each project's
// videos in that project's .forge/motion folder.

/** The video tools, installed on first use (see runtime.ts). */
export const MOTION_RUNTIME_DIR = join(RUNTIME_DIR, 'motion')
const MODULES = join(MOTION_RUNTIME_DIR, 'node_modules')

/** The video tool's command. */
export const MOTION_CLI = join(MODULES, '.bin', IS_WIN ? 'hyperframes.cmd' : 'hyperframes')
export const MOTION_CLI_PACKAGE = join(MODULES, 'hyperframes')
/** The editor page the tool's preview server serves; Forge's own editor goes here. */
export const MOTION_EDITOR_DIR = join(MOTION_CLI_PACKAGE, 'dist', 'studio')
/** The tool's own skills, which the AI reads (see the forge-motion skill). */
export const MOTION_SKILLS_DIR = join(MOTION_CLI_PACKAGE, 'dist', 'skills')
/** The tool's settings, kept apart from any copy the person installed themselves. */
export const MOTION_CONFIG_DIR = join(MOTION_RUNTIME_DIR, 'config')
/** Marks a finished setup: the versions it installed. */
export const MOTION_READY_FILE = join(MOTION_RUNTIME_DIR, 'ready.json')

/** Forge's built editor (pnpm motion:editor), next to the built-in skills. */
export const FORGE_MOTION_EDITOR = join(dirname(FORGE_PLUGIN_DIR), 'motion-editor')

/** FFmpeg from npm, when Forge had to install it. */
export const FFMPEG_BIN = join(MODULES, 'ffmpeg-static', IS_WIN ? 'ffmpeg.exe' : 'ffmpeg')

/** A project's videos. */
export const MOTION_DIR = join('.forge', 'motion')
export function motionDir(projectPath: string): string {
  return join(projectPath, MOTION_DIR)
}
export function videoDir(projectPath: string, id: string): string {
  return join(motionDir(projectPath), id)
}
