import { cp, mkdir, readdir, readFile, rename, writeFile } from 'fs/promises'
import { join } from 'path'
import { run } from '../../lib/process'
import { which } from '../agents/shell-env'
import { projectsDir, templatesDir } from './paths'
import { slugify, uniqueSlug } from './naming'

import type { Stack } from './stack'

// A plain website (Astro: static pages), a website that does more (TanStack Start: pages,
// server functions, SEO) or an app (TanStack Router: client-side, static). The caller picks
// from what the person described.
const TEMPLATES: Record<Stack, string> = {
  astro: 'astro',
  'tanstack-start': 'tanstack-start',
  'tanstack-router': 'tanstack-router',
  // A mobile app (Home's "Mobile app"): Expo Router, previewed in Expo Go.
  expo: 'expo',
  // A desktop app (Home's "Desktop app"): Electron, run in its own window.
  electron: 'electron'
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
  // Start, the layout in Astro, index.html in Router. Quote/escape it for each file.
  for (const file of [
    join('src', 'routes', '__root.tsx'),
    join('src', 'layouts', 'Layout.astro')
  ]) {
    const path = join(dir, file)
    const text = await readFile(path, 'utf-8').catch(() => null)
    if (text?.includes("'New site'"))
      await writeFile(path, text.replace("'New site'", JSON.stringify(name)))
  }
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
  if (stack === 'expo') await nameExpoApp(dir, name, slug)
  if (stack === 'electron') await nameDesktopApp(dir, name, slug)

  await saveFirstVersion(
    dir,
    env,
    stack === 'tanstack-start' || stack === 'astro'
      ? 'Started from a blank site'
      : 'Started from a blank app'
  )
  return dir
}

/**
 * An Expo app: its name, address and link scheme in app.json, its start screen's title, and
 * how Forge starts it (the dev server on the local network, so the person's phone reaches it).
 */
async function nameExpoApp(dir: string, name: string, slug: string): Promise<void> {
  const appPath = join(dir, 'app.json')
  const app = JSON.parse(await readFile(appPath, 'utf-8')) as {
    expo: { name: string; slug: string; scheme: string }
  }
  app.expo.name = name
  app.expo.slug = slug
  app.expo.scheme = slug.replace(/[^a-z0-9]/g, '') || 'app'
  await writeFile(appPath, JSON.stringify(app, null, 2) + '\n')
  const home = join(dir, 'src', 'app', 'index.tsx')
  const text = await readFile(home, 'utf-8').catch(() => null)
  if (text?.includes('>New app<'))
    await writeFile(home, text.replace('>New app<', `>${name.replace(/[<>{}]/g, '')}<`))
  await writeFile(
    join(dir, '.forge', 'start.json'),
    JSON.stringify({ start: 'npx expo start --port $PORT --host lan' }, null, 2) + '\n'
  )
}

/**
 * A desktop app: its name on the window, the installers and the app id, and how Forge starts
 * it (its own window, with the debugging port the browser tools use on $PORT).
 */
async function nameDesktopApp(dir: string, name: string, slug: string): Promise<void> {
  const clean = name.replace(/["\\\n]/g, '').trim() || 'New app'
  const builder = join(dir, 'electron-builder.yml')
  const yml = await readFile(builder, 'utf-8')
  await writeFile(
    builder,
    yml
      .replace(
        'appId: com.forge.app',
        `appId: com.forge.${slug.replace(/[^a-z0-9]/g, '') || 'app'}`
      )
      .replace('productName: New app', `productName: ${JSON.stringify(clean)}`)
  )
  const main = join(dir, 'src', 'main', 'index.ts')
  const text = await readFile(main, 'utf-8')
  await writeFile(main, text.replace("title: 'New app'", `title: ${JSON.stringify(clean)}`))
  const html = join(dir, 'src', 'renderer', 'index.html')
  const page = await readFile(html, 'utf-8')
  await writeFile(
    html,
    page.replace(
      '<title>New app</title>',
      `<title>${clean.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>`
    )
  )
  await writeFile(
    join(dir, '.forge', 'start.json'),
    JSON.stringify({ start: 'npx electron-vite dev -w --remoteDebuggingPort $PORT' }, null, 2) +
      '\n'
  )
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
