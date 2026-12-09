import { describe, expect, it, vi } from 'vitest'

vi.mock('../../lib/db', () => ({ getDb: () => ({}) }))
vi.mock('./permissions', () => ({ setPermissionLevel: vi.fn() }))

const { APP_SETTINGS_DEFAULTS, AppSettingsPatch, parseAppSettings } = await import('./app-settings')

describe('parseAppSettings', () => {
  it('starts from the defaults', () => {
    expect(parseAppSettings(undefined)).toEqual(APP_SETTINGS_DEFAULTS)
    expect(parseAppSettings('not json')).toEqual(APP_SETTINGS_DEFAULTS)
  })
  it('keeps valid stored values and drops bad or unknown ones', () => {
    const s = parseAppSettings(
      JSON.stringify({
        saveVersions: false,
        codeFontSize: 99,
        defaultPermissions: 'nope',
        extra: 1
      })
    )
    expect(s.saveVersions).toBe(false)
    expect(s.codeFontSize).toBe(APP_SETTINGS_DEFAULTS.codeFontSize)
    expect(s.defaultPermissions).toBe('ask')
    expect(s).not.toHaveProperty('extra')
  })
})

describe('AppSettingsPatch', () => {
  it('accepts a partial change', () => {
    expect(AppSettingsPatch.safeParse({ autoStartPreview: false }).success).toBe(true)
  })
  it('refuses unknown settings and values out of range', () => {
    expect(AppSettingsPatch.safeParse({ projectsFolder: '/tmp' }).success).toBe(false)
    expect(AppSettingsPatch.safeParse({ codeFontSize: 4 }).success).toBe(false)
    expect(AppSettingsPatch.safeParse({ defaultPermissions: 'yolo' }).success).toBe(false)
  })
})
