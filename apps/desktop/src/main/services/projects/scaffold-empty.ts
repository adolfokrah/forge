import { mkdir, readdir, writeFile } from 'fs/promises'
import { join } from 'path'
import { projectsDir } from './paths'
import { slugify, uniqueSlug } from './naming'
import { saveFirstVersion } from './scaffold'

// Projects that start without a site or app: a video project (Home's "Motion") and a design
// project (Home's "Design"). Each gets a folder, notes telling the AI what it is, and
// version 1 in History; nothing to install.

interface EmptyStarter {
  /** The folder Forge's own work lives in. */
  folder: string
  gitignore: string
  /** Notes for the AI (AGENTS.md; CLAUDE.md points to it). */
  notes: string
  /** Version 1's name in History. */
  firstVersion: string
}

const MOTION: EmptyStarter = {
  folder: join('.forge', 'motion'),
  gitignore: `.DS_Store
.forge/attachments/
.forge/motion/*/renders/
.forge/motion/*/.hyperframes/
`,
  notes: `# Notes for the AI

This is a Forge Motion project: it makes videos, not a website. Each video lives in
.forge/motion/<video-folder>/ (follow the forge-motion skill). There is no site to build,
run or preview unless the person asks for one.
`,
  firstVersion: 'Started a video project'
}

const DESIGN: EmptyStarter = {
  folder: join('.forge', 'artifacts', 'frames'),
  gitignore: `.DS_Store
.forge/attachments/
node_modules/
`,
  notes: `# Notes for the AI

This project starts as designs on Forge's Design board (frames in .forge/artifacts/frames/).
There is no website or app yet: sketch what the person asks for as frames.

When they ask to build a design for real:

1. If it isn't clear, ask whether it should become a website or web app, a mobile app or
   a desktop app (a question with those options).
2. A website or web app: set it up in this folder with Forge's standard stack (TanStack Start
   and Tailwind on Cloudflare Workers, see the forge-server skill), then build the design.
3. A mobile app: set it up in this folder with Expo (\`npx create-expo-app@latest\` with the
   default template, Expo Router; see the forge-mobile skill), then build the design.
   A desktop app: set it up in this folder with Electron, electron-vite and React (see the
   forge-desktop skill), then build the design.
4. Start it with Forge's \`run_server\` tool, on $PORT (for Expo, named "Mobile app":
   \`npx expo start --port $PORT --host lan\`; for Electron, its own window:
   \`npx electron-vite dev -w --remoteDebuggingPort $PORT\`), then open it with
   \`browser_navigate\`.
5. If they want both a website and a mobile app: when the two share data, sign-in or a
   brand, recommend keeping both in this folder (\`apps/web\` and \`apps/mobile\`, with shared
   code in \`packages/\`); otherwise suggest making the second one a new project from
   Forge's Home. Let them choose.
`,
  firstVersion: 'Started a design project'
}

async function scaffoldEmpty(
  name: string,
  env: NodeJS.ProcessEnv,
  s: EmptyStarter
): Promise<string> {
  const root = projectsDir()
  await mkdir(root, { recursive: true })
  const dir = join(root, uniqueSlug(slugify(name), new Set(await readdir(root))))
  await mkdir(join(dir, s.folder), { recursive: true })
  await writeFile(join(dir, '.gitignore'), s.gitignore)
  await writeFile(join(dir, 'AGENTS.md'), s.notes)
  await writeFile(join(dir, 'CLAUDE.md'), '@AGENTS.md\n')
  await saveFirstVersion(dir, env, s.firstVersion)
  return dir
}

/** Makes the folder for a new video project and saves it as version 1. Returns the folder. */
export function scaffoldMotionProject(name: string, env: NodeJS.ProcessEnv): Promise<string> {
  return scaffoldEmpty(name, env, MOTION)
}

/** Makes the folder for a new design project and saves it as version 1. Returns the folder. */
export function scaffoldDesignProject(name: string, env: NodeJS.ProcessEnv): Promise<string> {
  return scaffoldEmpty(name, env, DESIGN)
}
