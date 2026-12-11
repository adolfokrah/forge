import { ipcMain } from 'electron'
import { AppSettingsPatch, getAppSettings, setAppSettings } from '../services/settings/app-settings'
import { projectsDir } from '../services/projects/paths'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { ENV_KEY, SKILL_SLUG } from '../services/settings/project-settings'
import {
  deleteProjectSkill,
  projectSettings,
  revealProjectsFolder,
  saveEnv,
  saveProjectNotes,
  saveProjectSkill,
  setPermissions
} from '../services/settings/project-actions'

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
    toResult('APP_SETTINGS_FAILED', async () => (await revealProjectsFolder(), null))
  )

  ipcMain.handle('settings:get', async (_e, projectId: unknown) => {
    const p = Id.safeParse(projectId)
    if (!p.success) return err('Unknown project.', 'INVALID_ID')
    return toResult('SETTINGS_GET_FAILED', () => projectSettings(p.data))
  })

  ipcMain.handle('settings:set-permissions', async (_e, projectId: unknown, level: unknown) => {
    const a = z.tuple([Id, z.enum(['ask', 'auto', 'skip'])]).safeParse([projectId, level])
    if (!a.success) return err('Unknown setting.', 'INVALID_SETTING')
    return toResult('SETTINGS_SAVE_FAILED', async () => (setPermissions(...a.data), null))
  })

  ipcMain.handle('settings:set-env', async (_e, projectId: unknown, vars: unknown) => {
    const a = z.tuple([Id, Env]).safeParse([projectId, vars])
    if (!a.success) return err('Names can use letters, numbers and _ only.', 'INVALID_ENV')
    return toResult('SETTINGS_ENV_FAILED', () => saveEnv(...a.data))
  })

  ipcMain.handle('settings:save-skill', async (_e, projectId: unknown, skill: unknown) => {
    const a = z.tuple([Id, SkillInput]).safeParse([projectId, skill])
    if (!a.success)
      return err('A skill needs a name, a description and instructions.', 'INVALID_SKILL')
    return toResult('SETTINGS_SKILL_FAILED', () => saveProjectSkill(...a.data))
  })

  ipcMain.handle('settings:delete-skill', async (_e, projectId: unknown, slug: unknown) => {
    const a = z.tuple([Id, z.string().regex(SKILL_SLUG)]).safeParse([projectId, slug])
    if (!a.success) return err('Unknown skill.', 'INVALID_SKILL')
    return toResult('SETTINGS_SKILL_FAILED', () => deleteProjectSkill(...a.data))
  })

  ipcMain.handle('settings:set-notes', async (_e, projectId: unknown, notes: unknown) => {
    const a = z.tuple([Id, z.string().max(50_000)]).safeParse([projectId, notes])
    if (!a.success) return err('Notes are too long.', 'INVALID_NOTES')
    return toResult('SETTINGS_NOTES_FAILED', async () => (await saveProjectNotes(...a.data), null))
  })
}
