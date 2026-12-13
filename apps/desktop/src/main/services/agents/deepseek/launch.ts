import { createHash } from 'crypto'
import { mkdir, writeFile } from 'fs/promises'
import { join } from 'path'
import { RUNTIME_DIR } from '../shell-env'

// Where Forge keeps DeepSeek Harness's own home (the account sign-in and the
// sessions) and the profile patches that make every session bill the account and
// see Forge's and the project's skills.

/** Forge's DeepSeek home. The account sign-in is stored here by the sign-in step. */
export const DSH_HOME = join(RUNTIME_DIR, 'dsh', 'home')

const PATCH_DIR = join(RUNTIME_DIR, 'dsh')

/**
 * The `acp` profile patch: the account route (never an API key) and its default
 * model, plus the extra skill roots DeepSeek should scan. One file per set of
 * roots, so two projects open at once never share a patch.
 */
export async function runPatch(skillDirs: string[] = [], dir = PATCH_DIR): Promise<string> {
  await mkdir(dir, { recursive: true })
  const key = createHash('sha256').update(skillDirs.join('\0')).digest('hex').slice(0, 12)
  const file = join(dir, `patch-${key}.yml`)
  const lines = [
    '- id: acp',
    '  config:',
    '    provider: deepseek-account',
    '    model: deepseek-flash',
    ...(skillDirs.length
      ? [
          '- id: skill-filesystem',
          '  config:',
          '    customSkillDirs:',
          ...skillDirs.map((d) => `      - ${JSON.stringify(d)}`)
        ]
      : []),
    ''
  ]
  await writeFile(file, lines.join('\n'))
  return file
}
