import { mkdir, readdir, writeFile } from 'fs/promises'
import { join } from 'path'
import { projectsDir } from './paths'
import { slugify, uniqueSlug } from './naming'
import { saveFirstVersion } from './scaffold'

// A video project (Home's "Motion"): no website and nothing to install, just a folder for
// its videos (.forge/motion, made by the AI with the forge-motion skill), notes telling the
// AI what the project is, and version 1 in History.

const GITIGNORE = `.DS_Store
.forge/attachments/
.forge/motion/*/renders/
.forge/motion/*/.hyperframes/
`

const AGENTS_MD = `# Notes for the AI

This is a Forge Motion project: it makes videos, not a website. Each video lives in
.forge/motion/<video-folder>/ (follow the forge-motion skill). There is no site to build,
run or preview unless the person asks for one.
`

/** Makes the folder for a new video project and saves it as version 1. Returns the folder. */
export async function scaffoldMotionProject(name: string, env: NodeJS.ProcessEnv): Promise<string> {
  const root = projectsDir()
  await mkdir(root, { recursive: true })
  const dir = join(root, uniqueSlug(slugify(name), new Set(await readdir(root))))
  await mkdir(join(dir, '.forge', 'motion'), { recursive: true })
  await writeFile(join(dir, '.gitignore'), GITIGNORE)
  await writeFile(join(dir, 'AGENTS.md'), AGENTS_MD)
  await writeFile(join(dir, 'CLAUDE.md'), '@AGENTS.md\n')
  await saveFirstVersion(dir, env, 'Started a video project')
  return dir
}
