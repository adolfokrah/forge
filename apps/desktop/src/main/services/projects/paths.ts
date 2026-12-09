import { app } from 'electron'
import { homedir } from 'os'
import { join } from 'path'
import { e2eHome } from '../../lib/e2e'

/** ~/Forge holds the project index and, by default, the projects themselves. */
export const forgeHome = (): string => e2eHome() ?? join(homedir(), 'Forge')
export const projectsDir = (): string => join(forgeHome(), 'projects')
export const indexFile = (): string => join(forgeHome(), 'forge.json')
export const dbFile = (): string => join(forgeHome(), 'forge.db')

/** Starter templates ship next to the app; in dev they live in the repo. */
export const templatesDir = (): string =>
  app.isPackaged ? join(process.resourcesPath, 'templates') : join(app.getAppPath(), 'templates')
