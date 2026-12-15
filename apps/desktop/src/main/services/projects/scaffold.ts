import { cp, mkdir, readdir, readFile, rename, writeFile } from 'fs/promises'
import { join } from 'path'
import { run } from '../../lib/process'
import { which } from '../agents/shell-env'
import { projectsDir, templatesDir } from './paths'
import { slugify, uniqueSlug } from './naming'

import type { Stack } from './stack'

// A website (TanStack Start: pages, server functions, SEO) or an app (TanStack Router:
// client-side, static). The caller picks from what the person described.
const TEMPLATES: Record<Stack, string> = {
  'tanstack-start': 'tanstack-start',
  'tanstack-router': 'tanstack-router'
}

/** Copies the starter template into a new folder and saves it as version 1. Returns the folder. */
export async function scaffoldProject(
  name: string,
  env: NodeJS.ProcessEnv,
  stack: Stack = 'tanstack-start'
): Promise<string> {
  const root = projectsDir()
  await mkdir(root, { recursive: true })
  const slug = uniqueSlug(slugify(name), new Set(await readdir(root)))
  const dir = join(root, slug)

  await cp(join(templatesDir(), TEMPLATES[stack]), dir, { recursive: true, errorOnExist: true })
  // Stored without the dot so tools that strip dotfiles from packages keep it.
  await rename(join(dir, 'gitignore'), join(dir, '.gitignore'))

  const pkgPath = join(dir, 'package.json')
  const pkg = JSON.parse(await readFile(pkgPath, 'utf-8'))
  pkg.name = slug
  await writeFile(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
  // The starter's placeholder title becomes the project's name: the root route in
  // Start, index.html in Router. Quote/escape it for each file.
  const rootRoute = join(dir, 'src', 'routes', '__root.tsx')
  const rootText = await readFile(rootRoute, 'utf-8').catch(() => null)
  if (rootText?.includes("'New site'"))
    await writeFile(rootRoute, rootText.replace("'New site'", JSON.stringify(name)))
  const indexHtml = join(dir, 'index.html')
  const htmlText = await readFile(indexHtml, 'utf-8').catch(() => null)
  if (htmlText?.includes('New site'))
    await writeFile(
      indexHtml,
      htmlText.replace(
        'New site',
        name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      )
    )

  // Which starter this is, for the agent's instructions (the git-ignored .forge
  // folder; package.json is the fallback when the project is shared).
  await mkdir(join(dir, '.forge'), { recursive: true })
  await writeFile(join(dir, '.forge', 'stack.json'), JSON.stringify({ stack }, null, 2) + '\n')

  await saveFirstVersion(
    dir,
    env,
    stack === 'tanstack-router' ? 'Started from a blank app' : 'Started from a blank site'
  )
  return dir
}

/** History is plain git. Without git the project still works, just without versions. */
export async function saveFirstVersion(
  dir: string,
  env: NodeJS.ProcessEnv,
  message: string
): Promise<void> {
  const git = await which('git', env)
  if (!git) return
  const author = ['-c', 'user.name=Forge', '-c', 'user.email=forge@localhost']
  await run(git, ['init', '-q', '-b', 'main'], { cwd: dir, env })
  await run(git, ['add', '-A'], { cwd: dir, env })
  await run(git, [...author, 'commit', '-q', '-m', message], { cwd: dir, env })
}
