import { cp, mkdir, readdir, readFile, rename, writeFile } from 'fs/promises'
import { join } from 'path'
import { run } from '../../lib/process'
import { which } from '../agents/shell-env'
import { projectsDir, templatesDir } from './paths'
import { slugify, uniqueSlug } from './naming'

// New sites are TanStack Start (pages, server functions and API routes) on Cloudflare Workers.
const TEMPLATE = 'tanstack-start'

/** Copies the starter template into a new folder and saves it as version 1. Returns the folder. */
export async function scaffoldProject(name: string, env: NodeJS.ProcessEnv): Promise<string> {
  const root = projectsDir()
  await mkdir(root, { recursive: true })
  const slug = uniqueSlug(slugify(name), new Set(await readdir(root)))
  const dir = join(root, slug)

  await cp(join(templatesDir(), TEMPLATE), dir, { recursive: true, errorOnExist: true })
  // Stored without the dot so tools that strip dotfiles from packages keep it.
  await rename(join(dir, 'gitignore'), join(dir, '.gitignore'))

  const pkgPath = join(dir, 'package.json')
  const pkg = JSON.parse(await readFile(pkgPath, 'utf-8'))
  pkg.name = slug
  await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
  const rootRoute = join(dir, 'src', 'routes', '__root.tsx')
  await writeFile(
    rootRoute,
    (await readFile(rootRoute, 'utf-8')).replace("'New site'", JSON.stringify(name))
  )

  await saveFirstVersion(dir, env)
  return dir
}

/** History is plain git. Without git the project still works, just without versions. */
async function saveFirstVersion(dir: string, env: NodeJS.ProcessEnv): Promise<void> {
  const git = await which('git', env)
  if (!git) return
  const author = ['-c', 'user.name=Forge', '-c', 'user.email=forge@localhost']
  await run(git, ['init', '-q', '-b', 'main'], { cwd: dir, env })
  await run(git, ['add', '-A'], { cwd: dir, env })
  await run(git, [...author, 'commit', '-q', '-m', 'Started from a blank site'], { cwd: dir, env })
}
