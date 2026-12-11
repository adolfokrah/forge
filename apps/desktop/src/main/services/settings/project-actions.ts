import { shell } from 'electron'
import { mkdir } from 'fs/promises'
import type { EnvVar, PermissionLevel, ProjectSettings, Skill } from '@shared/models'
import { approveWaiting } from '../agents/prompts'
import { saveVersion } from '../history/git'
import { stopPreview } from '../preview/dev-server'
import { prepareProject } from '../projects/setup'
import { projectsDir } from '../projects/paths'
import { getProject } from '../projects/store'
import { getPermissionLevel, setPermissionLevel } from './permissions'
import { deleteSkill, readSettings, saveSkill, writeEnv, writeNotes } from './project-settings'

// The steps behind the Settings screens, so the IPC handlers stay thin.

/** Opens Forge's projects folder in Finder, making it first if needed. */
export async function revealProjectsFolder(): Promise<void> {
  await mkdir(projectsDir(), { recursive: true })
  const failed = await shell.openPath(projectsDir())
  if (failed) throw new Error(failed)
}

/** A project's settings: env, skills, notes and how much the AI may do alone. */
export async function projectSettings(projectId: string): Promise<ProjectSettings> {
  return {
    ...(await readSettings((await getProject(projectId)).path)),
    permissions: getPermissionLevel(projectId)
  }
}

/** Sets how much the AI may do without asking. */
export function setPermissions(projectId: string, level: PermissionLevel): void {
  setPermissionLevel(projectId, level)
  // Takes effect right away, including cards already waiting in a reply.
  if (level === 'skip') approveWaiting(projectId)
}

/** Saves the project's env values and restarts the preview to read them. */
export async function saveEnv(projectId: string, vars: EnvVar[]): Promise<EnvVar[]> {
  const project = await getProject(projectId)
  const saved = await writeEnv(project.path, vars)
  // Vite reads env files when it starts, so restart the preview to pick them up.
  stopPreview(project.id)
  void prepareProject(project)
  return saved
}

/** Saves a skill and records it as a version. */
export async function saveProjectSkill(projectId: string, skill: Skill): Promise<Skill[]> {
  const project = await getProject(projectId)
  const skills = await saveSkill(project.path, skill)
  await saveVersion(project.path, project.id, `Updated skill "${skill.slug}"`)
  return skills
}

/** Deletes a skill and records it as a version. */
export async function deleteProjectSkill(projectId: string, slug: string): Promise<Skill[]> {
  const project = await getProject(projectId)
  const skills = await deleteSkill(project.path, slug)
  await saveVersion(project.path, project.id, `Removed skill "${slug}"`)
  return skills
}

/** Saves the notes for the AI and records them as a version. */
export async function saveProjectNotes(projectId: string, notes: string): Promise<void> {
  const project = await getProject(projectId)
  await writeNotes(project.path, notes)
  await saveVersion(project.path, project.id, 'Updated notes for the AI')
}
