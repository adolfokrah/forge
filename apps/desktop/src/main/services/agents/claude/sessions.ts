import { existsSync, readdirSync } from 'fs'
import { homedir } from 'os'
import { join } from 'path'

/**
 * Whether Claude still has this conversation saved. It can be gone (cleared data, a
 * different Claude account or config folder), and --resume then fails the whole reply;
 * without it the reply just starts a fresh conversation.
 */
export function hasSavedSession(sessionId: string, env: NodeJS.ProcessEnv): boolean {
  if (!/^[0-9a-f-]{8,64}$/i.test(sessionId)) return false
  const projects = join(env['CLAUDE_CONFIG_DIR'] || join(homedir(), '.claude'), 'projects')
  try {
    return readdirSync(projects).some((d) => existsSync(join(projects, d, `${sessionId}.jsonl`)))
  } catch {
    return false
  }
}
