import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUi } from '@renderer/stores/ui'
import { latestRelease } from '../lib/releases'
import { lastSeenVersion } from '../lib/seen'
import { WhatsNewDialog } from './WhatsNewDialog'

let container: HTMLDivElement
let root: Root

// The dialog draws in a portal, so buttons are found on the whole document.
const button = (name: string): HTMLButtonElement =>
  [...document.body.querySelectorAll('button')].find(
    (b) => b.textContent === name
  ) as HTMLButtonElement

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn()
      disconnect = vi.fn()
    }
  )
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => {
    useUi.getState().setWhatsNewOpen(true)
    useUi.getState().setWhatsNewPending('9.9.9')
  })
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

describe('WhatsNewDialog', () => {
  it('walks the slides and remembers the version when done', () => {
    const release = latestRelease()!
    act(() => root.render(<WhatsNewDialog />))
    expect(document.body.textContent).toContain(`New in Forge ${release.version}`)
    for (let i = 0; i < release.slides.length - 1; i++) act(() => button('Next').click())
    act(() => button('Got it').click())
    expect(useUi.getState().whatsNewOpen).toBe(false)
    expect(useUi.getState().whatsNewPending).toBeNull()
    expect(lastSeenVersion()).toBe(release.version)
  })
})
