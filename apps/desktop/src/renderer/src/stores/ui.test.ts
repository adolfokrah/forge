import { beforeEach, describe, expect, it } from 'vitest'
import { useUi } from './ui'

describe('Settings navigation', () => {
  beforeEach(() =>
    useUi.setState({ page: 'project', beforeSettings: 'home', settingsSection: null })
  )

  it('opens from a project and goes back to it', () => {
    useUi.getState().openAppSettings()
    expect(useUi.getState()).toMatchObject({ page: 'settings', beforeSettings: 'project' })
    useUi.getState().closeAppSettings()
    expect(useUi.getState().page).toBe('project')
  })

  it("opens at one of the project's sections", () => {
    useUi.getState().openSettings('skills')
    expect(useUi.getState().settingsSection).toMatchObject({ id: 'skills' })
    // Asking again for the same section still jumps there.
    const first = useUi.getState().settingsSection!.n
    useUi.getState().openSettings('skills')
    expect(useUi.getState().settingsSection!.n).toBe(first + 1)
  })

  it('remembers the page picked in the nav, so Settings reopens there', () => {
    useUi.getState().openAppSettings()
    useUi.getState().pickSettingsPage('appearance', null)
    useUi.getState().closeAppSettings()
    useUi.getState().openAppSettings()
    expect(useUi.getState().settingsPick).toEqual({ id: 'appearance', request: null })
  })

  it('saves the picked page without its request number, so a new launch can’t match an old one', () => {
    useUi.getState().pickSettingsPage('appearance', 1)
    const saved = JSON.parse(localStorage.getItem('forge.ui') ?? '{}')
    expect(saved.state.settingsPick).toEqual({ id: 'appearance', request: null })
  })

  it('remembers where it came from when opened again from Settings', () => {
    useUi.getState().openAppSettings()
    useUi.getState().openAppSettings('notes')
    expect(useUi.getState().beforeSettings).toBe('project')
  })

  it('does nothing during setup', () => {
    useUi.setState({ page: 'onboarding' })
    useUi.getState().openAppSettings()
    expect(useUi.getState().page).toBe('onboarding')
  })
})

describe('Saved theme', () => {
  it('opens on Graphite Dark by default', () => {
    expect(useUi.getInitialState().theme).toBe('graphite-dark')
  })

  it('carries a theme saved under its old Orca name over to Graphite', async () => {
    localStorage.setItem('forge.ui', JSON.stringify({ state: { theme: 'orca-light' }, version: 2 }))
    await useUi.persist.rehydrate()
    expect(useUi.getState().theme).toBe('graphite-light')
  })
})
