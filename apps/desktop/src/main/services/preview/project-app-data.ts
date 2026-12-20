import { mkdir, readFile, writeFile } from 'fs/promises'
import { join } from 'path'

// A desktop app run in development keeps its data in ~/Library/Application Support/<name>,
// named in its package.json. That folder sits inside one the project sandbox shuts out,
// and the name is the project's to choose, so it could name another app's folder
// ("Google" is Chrome's). Forge only opens a folder it made for this project itself: one
// that didn't exist yet, which it creates with a note saying whose it is.

/** The note Forge leaves in a data folder it made for a project (holds the project id). */
export const OWNER_FILE = '.forge-project'

/**
 * An Electron app's data folder names: package.json's productName and name, plus
 * Electron's default for an unnamed app. None for any other project (no folders made).
 */
async function appNames(dir: string): Promise<string[]> {
  try {
    const pkg = JSON.parse(await readFile(join(dir, 'package.json'), 'utf-8')) as {
      name?: unknown
      productName?: unknown
      dependencies?: Record<string, unknown>
      devDependencies?: Record<string, unknown>
    }
    if (!pkg.dependencies?.electron && !pkg.devDependencies?.electron) return []
    return [pkg.productName, pkg.name, 'Electron'].filter((n): n is string => typeof n === 'string')
  } catch {
    return []
  }
}

/** A plain folder name: no slashes, no "." or "..". */
const plainName = (n: string): boolean => /^[\w .@()-]{1,100}$/.test(n) && !/^\.+$/.test(n)

/** The folder if Forge made it for this project, or makes it now when it's new; else null. */
async function claim(projectId: string, folder: string): Promise<string | null> {
  const owner = await readFile(join(folder, OWNER_FILE), 'utf-8').catch(() => null)
  if (owner !== null) return owner.trim() === projectId ? folder : null
  // Only a folder that doesn't exist yet: an existing one belongs to some other app.
  const made = await mkdir(folder).then(
    () => true,
    () => false
  )
  if (!made) return null
  await writeFile(join(folder, OWNER_FILE), projectId, { flag: 'wx' })
  return folder
}

/** The data folders a project's commands may use: under `appSupport`, only its own. */
export async function ownAppData(
  projectId: string,
  dir: string,
  appSupport: string
): Promise<string[]> {
  const names = [...new Set((await appNames(dir)).filter(plainName))]
  const folders = await Promise.all(
    names.map((n) => claim(projectId, join(appSupport, n)).catch(() => null))
  )
  return folders.filter((f): f is string => f !== null)
}
