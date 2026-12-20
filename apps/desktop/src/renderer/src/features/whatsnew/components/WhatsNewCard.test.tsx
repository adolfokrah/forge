import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUi } from '@renderer/stores/ui'
import { latestRelease } from '../lib/releases'
import { lastSeenVersion } from '../lib/seen'
import { WhatsNewCard } from './WhatsNewCard'

let container: HTMLDivElement
let root: Root
const version = latestRelease()!.version

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn()
      disconnect = vi.fn()
    }
  )
  localStorage.clear()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => {
    useUi.getState().setWhatsNewOpen(false)
    useUi.getState().setWhatsNewPending(null)
  })
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

describe('WhatsNewCard', () => {
  it('shows nothing until an update offers notes', () => {
    act(() => root.render(<WhatsNewCard />))
    expect(container.textContent).toBe('')
  })

  it('opens the dialog when clicked', () => {
    act(() => useUi.getState().setWhatsNewPending(version))
    act(() => root.render(<WhatsNewCard />))
    expect(container.textContent).toContain('What’s new in Forge')
    act(() => container.querySelector<HTMLElement>('[role="button"]')!.click())
    expect(useUi.getState().whatsNewOpen).toBe(true)
  })

  it('hides for good when dismissed', () => {
    act(() => useUi.getState().setWhatsNewPending(version))
    act(() => root.render(<WhatsNewCard />))
    act(() => container.querySelector<HTMLButtonElement>('button[aria-label]')!.click())
    expect(container.textContent).toBe('')
    expect(lastSeenVersion()).toBe(version)
  })
})
