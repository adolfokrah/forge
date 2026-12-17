// Finding a harness's program on this computer, the way a shell would.

import { access, constants } from 'fs/promises'
import { delimiter, join } from 'path'

const IS_WIN = process.platform === 'win32'

/** The full path of `name` on the environment's PATH, or null when it isn't there. */
export async function findOnPath(
  name: string,
  env: Record<string, string | undefined>
): Promise<string | null> {
  const dirs = (env.PATH ?? env.Path ?? '').split(delimiter).filter(Boolean)
  const exts = IS_WIN ? (env.PATHEXT ?? '.EXE;.CMD;.BAT').split(';').concat('') : ['']
  for (const dir of dirs)
    for (const ext of exts) {
      const path = join(dir, name + ext)
      try {
        await access(path, IS_WIN ? constants.F_OK : constants.X_OK)
        return path
      } catch {
        // not here
      }
    }
  return null
}
