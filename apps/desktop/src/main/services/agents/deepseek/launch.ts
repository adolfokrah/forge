import { mkdir, writeFile } from 'fs/promises'
import { join } from 'path'
import { RUNTIME_DIR } from '../shell-env'

// Where Forge keeps DeepSeek Harness's own home (the account sign-in and the
// sessions) and the profile patch that makes every session bill the account.

/** Forge's DeepSeek home. The account sign-in is stored here by the sign-in step. */
export const DSH_HOME = join(RUNTIME_DIR, 'dsh', 'home')

const PATCH_DIR = join(RUNTIME_DIR, 'dsh')
const PATCH = join(PATCH_DIR, 'account.yml')

/** The `acp` profile patch: the account route (never an API key) and its default model. */
export async function accountPatch(): Promise<string> {
  await mkdir(PATCH_DIR, { recursive: true })
  await writeFile(
    PATCH,
    [
      '- id: acp',
      '  config:',
      '    provider: deepseek-account',
      '    model: deepseek-flash',
      ''
    ].join('\n')
  )
  return PATCH
}
