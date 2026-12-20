import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PreviewTab } from '@shared/ipc-types'
import { usePreviewTabs } from './usePreviewTabs'

type Tabs = { tabs: PreviewTab[]; active: number }

const tab = (id: number, title: string, site = false): PreviewTab => ({
  id,
  site,
  title,
  url: `https://example.com/${id}`,
  loading: false,
  canGoBack: false,
  canGoForward: false
})

function Probe(): React.JSX.Element {
  const { tabs, active } = usePreviewTabs()
  return <output data-tabs={tabs.map((t) => t.title).join('|')} data-active={active} />
}

let container: HTMLDivElement
let root: Root
let emit: ((state: Tabs) => void) | null
let off: ReturnType<typeof vi.fn>
let fetchTabs: ReturnType<typeof vi.fn>

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  emit = null
  off = vi.fn()
  fetchTabs = vi.fn()
  window.forge = {
    preview: {
      tabs: fetchTabs,
      onTabs: (cb: (state: Tabs) => void) => {
        emit = cb
        return off
      }
    }
  } as unknown as Window['forge']
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('the preview tabs hook', () => {
  it('asks for the tabs that already exist when it mounts', async () => {
    fetchTabs.mockResolvedValue({
      success: true,
      data: { tabs: [tab(1, 'Home', true)], active: 1 }
    })
    act(() => {
      root.render(<Probe />)
    })
    await act(async () => {
      await Promise.resolve()
    })
    expect(fetchTabs).toHaveBeenCalledTimes(1)
    expect(container.innerHTML).toContain('data-tabs="Home"')
    expect(container.innerHTML).toContain('data-active="1"')
  })

  it('follows tab changes after it has mounted', async () => {
    fetchTabs.mockResolvedValue({ success: true, data: { tabs: [], active: 0 } })
    act(() => {
      root.render(<Probe />)
    })
    await act(async () => {
      await Promise.resolve()
    })
    expect(emit).toBeTypeOf('function')
    act(() => {
      emit!({ tabs: [tab(1, 'Home', true), tab(2, 'Pay')], active: 2 })
    })
    expect(container.innerHTML).toContain('data-tabs="Home|Pay"')
    expect(container.innerHTML).toContain('data-active="2"')
  })

  it('keeps a newer change when the initial answer arrives late', async () => {
    let answer!: (value: { success: true; data: Tabs }) => void
    fetchTabs.mockReturnValue(
      new Promise((resolve) => {
        answer = resolve
      })
    )
    act(() => {
      root.render(<Probe />)
    })
    act(() => {
      emit!({ tabs: [tab(2, 'Pay')], active: 2 })
    })
    await act(async () => {
      answer({ success: true, data: { tabs: [tab(1, 'Home', true)], active: 1 } })
      await Promise.resolve()
    })
    expect(container.innerHTML).toContain('data-tabs="Pay"')
    expect(container.innerHTML).not.toContain('Home')
    expect(container.innerHTML).toContain('data-active="2"')
  })
})
