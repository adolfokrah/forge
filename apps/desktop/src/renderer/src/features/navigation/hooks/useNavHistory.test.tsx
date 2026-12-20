import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_HISTORY } from '../lib/history'
import { queryClient } from '@renderer/lib/query'
import { projectsKey } from '@renderer/queries/projects'
import { useNav } from '@renderer/stores/navigation'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { useNavHistory } from './useNavHistory'

function Probe(): null {
  useNavHistory()
  return null
}

let container: HTMLDivElement
let root: Root
const settle = (): Promise<void> => act(async () => {})

beforeEach(async () => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  useNav.setState({ history: EMPTY_HISTORY, moving: false })
  useUi.setState({
    page: 'home',
    projectPage: null,
    beforeSettings: 'home',
    settingsPick: null,
    settingsSection: null
  })
  // Opening a project asks main to refresh its preview; there is no main here.
  useProjects.setState({ currentId: 'a', refreshPreview: vi.fn() })
  // Both projects exist, so Back doesn't skip their places.
  queryClient.setQueryData(projectsKey, [{ id: 'a' }, { id: 'b' }])
  container = document.createElement('div')
  root = createRoot(container)
  await act(async () => root.render(<Probe />))
})

afterEach(() => {
  act(() => root.unmount())
})

const pages = (): string[] => useNav.getState().history.stack.map((p) => p.page)

describe('useNavHistory', () => {
  it('records a move once it has settled, not halfway', async () => {
    useUi.setState({ page: 'project', projectPage: 'connectors' })
    await settle()
    useUi.setState({ page: 'projects' })
    await settle()
    // New chat: the page changes first, the project's full page is cleared right after.
    useUi.setState({ page: 'project' })
    useUi.setState({ projectPage: null })
    await settle()
    expect(useNav.getState().history.stack.map((p) => [p.page, p.projectPage])).toEqual([
      ['home', null],
      ['project', 'connectors'],
      ['projects', null],
      ['project', null]
    ])
  })

  it('keeps Settings opened from two projects apart, and Back returns to the right one', async () => {
    useUi.setState({ page: 'project' })
    await settle()
    useUi.getState().openAppSettings('skills')
    await settle()
    useProjects.setState({ currentId: 'b' })
    useUi.setState({ page: 'project' })
    await settle()
    useUi.getState().openAppSettings('skills')
    await settle()
    expect(pages()).toEqual(['home', 'project', 'settings', 'project', 'settings'])
    const settings = useNav.getState().history.stack.filter((p) => p.page === 'settings')
    expect(settings.map((p) => p.projectId)).toEqual(['a', 'b'])
    // Back twice lands on Settings of project a, with a as the open project.
    useNav.getState().go(-1)
    await settle()
    useNav.getState().go(-1)
    await settle()
    expect(useUi.getState().page).toBe('settings')
    expect(useProjects.getState().currentId).toBe('a')
    expect(useUi.getState().beforeSettings).toBe('project')
    expect(useNav.getState().history.stack).toHaveLength(5)
  })
})
