import { readEnv } from '../settings/project-settings'
import { motionStatus } from './runtime'
import { motionEnv } from './motion-env'
import { motionTools } from './tools'
import { toolKeys } from '../agents/tool-keys'

/**
 * The AI's environment with the video tool on PATH (and its settings) once it's set up, and
 * the project's tool keys (HeyGen, ElevenLabs, Expo) when those connectors are on.
 */
export async function withMotionTools(
  env: NodeJS.ProcessEnv,
  projectPath?: string
): Promise<NodeJS.ProcessEnv> {
  const keys = projectPath ? toolKeys(await readEnv(projectPath).catch(() => [])) : {}
  if ((await motionStatus()).state !== 'ready') return { ...env, ...keys }
  return { ...motionEnv(env, await motionTools()), ...keys }
}
