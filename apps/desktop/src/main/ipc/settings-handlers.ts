import { ipcMain, shell } from 'electron'
import { mkdir } from 'fs/promises'
import { AppSettingsPatch, getAppSettings, setAppSettings } from '../services/settings/app-settings'
import { projectsDir } from '../services/projects/paths'
import { getPermissionLevel, setPermissionLevel } from '../services/settings/permissions'
import { approveWaiting } from '../services/agents/prompts'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { getProject } from '../services/projects/store'
import { saveVersion } from '../services/history/git'
import { stopPreview } from '../services/preview/dev-server'
import { prepareProject } from '../services/projects/setup'
import {
  ENV_KEY,
  SKILL_SLUG,
  deleteSkill,
  readSettings,
  saveSkill,
  writeEnv,
  writeNotes
} from '../services/settings/project-settings'

const Id = z.string().uuid()
const Env = z
  .array(z.object({ key: z.string().regex(ENV_KEY).max(100), value: z.string().max(10_000) }))
  .max(200)
const SkillInput = z.object({
  slug: z.string().regex(SKILL_SLUG),
  name: z.string().max(80),
  description: z.string().trim().min(1).max(500),
  body: z.string().trim().min(1).max(50_000)
})

export function registerSettingsHandlers(): void {
  ipcMain.handle('app-settings:get', () =>
    toResult('APP_SETTINGS_FAILED', async () => getAppSettings())
  )

  ipcMain.handle('app-settings:set', async (_e, patch: unknown) => {
    const p = AppSettingsPatch.safeParse(patch)
    if (!p.success) return err('Unknown setting.', 'INVALID_SETTING')
    return toResult('APP_SETTINGS_FAILED', async () => setAppSettings(p.data))
  })

  ipcMain.handle('app:projects-folder', () =>
    toResult('APP_SETTINGS_FAILED', async () => projectsDir())
  )

  ipcMain.handle('app:reveal-projects-folder', () =>
    toResult('APP_SETTINGS_FAILED', async () => {
      await mkdir(projectsDir(), { recursive: true })
      const failed = await shell.openPath(projectsDir())
      if (failed) throw new Error(failed)
      return null
    })
  )

  ipcMain.handle('settings:get', async (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('SETTINGS_GET_FAILED', async () => ({
      ...(await readSettings((await getProject(p.data)).path)),
      permissions: getPermissionLevel(p.data)
    }))
  })

  ipcMain.handle('settings:set-permissions', async (_e, projectId: unknown, level: unknown) => {
    const a = z.tuple([Id, z.enum(['ask', 'auto', 'skip'])]).safeParse([projectId, level])
    if (!a.success) return err('Unknown setting.', 'INVALID_SETTING')
    return toResult('SETTINGS_SAVE_FAILED', async () => {
      setPermissionLevel(...a.data)
      // Takes effect right away, including cards already waiting in a reply.
      if (a.data[1] === 'skip') approveWaiting(a.data[0])
      return null
    })
  })

  ipcMain.handle('settings:set-env', async (_e, projectId: unknown, vars: unknown) => {
    const a = z.tuple([Id, Env]).safeParse([projectId, vars])
    if (!a.success) return err('Names can use letters, numbers and _ only.', 'INVALID_ENV')
    return toResult('SETTINGS_ENV_FAILED', async () => {
      const project = await getProject(a.data[0])
      const saved = await writeEnv(project.path, a.data[1])
      // Vite reads env files when it starts, so restart the preview to pick them up.
      stopPreview(project.id)
      void prepareProject(project)
      return saved
    })
  })

  ipcMain.handle('settings:save-skill', async (_e, projectId: unknown, skill: unknown) => {
    const a = z.tuple([Id, SkillInput]).safeParse([projectId, skill])
    if (!a.success)
      return err('A skill needs a name, a description and instructions.', 'INVALID_SKILL')
    return toResult('SETTINGS_SKILL_FAILED', async () => {
      const project = await getProject(a.data[0])
      const skills = await saveSkill(project.path, a.data[1])
      await saveVersion(project.path, project.id, `Updated skill "${a.data[1].slug}"`)
      return skills
    })
  })

  ipcMain.handle('settings:delete-skill', async (_e, projectId: unknown, slug: unknown) => {
    const a = z.tuple([Id, z.string().regex(SKILL_SLUG)]).safeParse([projectId, slug])
    if (!a.success) return err('Unknown skill.', 'INVALID_SKILL')
    return toResult('SETTINGS_SKILL_FAILED', async () => {
      const project = await getProject(a.data[0])
      const skills = await deleteSkill(project.path, a.data[1])
      await saveVersion(project.path, project.id, `Removed skill "${a.data[1]}"`)
      return skills
    })
  })

  ipcMain.handle('settings:set-notes', async (_e, projectId: unknown, notes: unknown) => {
    const a = z.tuple([Id, z.string().max(50_000)]).safeParse([projectId, notes])
    if (!a.success) return err('Notes are too long.', 'INVALID_NOTES')
    return toResult('SETTINGS_NOTES_FAILED', async () => {
      const project = await getProject(a.data[0])
      await writeNotes(project.path, a.data[1])
      await saveVersion(project.path, project.id, 'Updated notes for the AI')
      return null
    })
  })
}
