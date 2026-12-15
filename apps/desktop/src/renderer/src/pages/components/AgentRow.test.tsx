import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AgentStatus, SetupProgress } from '@shared/models'
import { useSetup } from '@renderer/stores/setup'
import { AgentRow } from './AgentRow'

const GEMINI: AgentStatus = {
  id: 'antigravity',
  installed: true,
  path: '/bin/agy',
  version: '1.5.30',
  loggedIn: false,
  account: null,
  plan: null
}

const login = (state: SetupProgress['state'], message: string): SetupProgress => ({
  target: 'antigravity-login',
  state,
  percent: null,
  message
})

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  useSetup.setState({ progress: {} })
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = (): string => {
  act(() => {
    root.render(<AgentRow agent={GEMINI} isDefault={false} />)
  })
  return container.innerHTML
}

describe('Gemini on the Welcome page', () => {
  it('uses the same sign-in label as Settings and the account menu', () => {
    const html = render()
    expect(html).toContain('Sign in with Google')
    expect(html).toContain('Sign in with Google to use Gemini.')
  })

  it('shows the same waiting sign-in state', () => {
    useSetup.setState({
      progress: {
        'antigravity-login': login('waiting', 'Finish signing in in your browser…')
      }
    })
    const html = render()
    expect(html).toContain('Signing in…')
    expect(html).toContain('Finish signing in in your browser…')
    expect(html).toContain('disabled')
  })

  it('shows a failed sign-in while still asking to sign in again', () => {
    useSetup.setState({
      progress: { 'antigravity-login': login('failed', 'Google sign-in did not finish.') }
    })
    const html = render()
    expect(html).toContain('Google sign-in did not finish.')
    expect(html).toContain('Sign in with Google to use Gemini.')
  })

  it('sets up a missing AI with the same action as Settings', async () => {
    const install = vi.fn(async () => ({ success: true, data: null }))
    window.forge = { setup: { install } } as unknown as Window['forge']
    const claude: AgentStatus = { id: 'claude', installed: false }
    act(() => {
      root.render(<AgentRow agent={claude} isDefault={false} />)
    })
    expect(container.innerHTML).toContain('Builds with Claude.')
    const button = container.querySelector('button')
    expect(button?.textContent).toContain('Set up')
    await act(async () => {
      button!.click()
    })
    expect(install).toHaveBeenCalledWith('claude')
  })

  it('downloads Gemini when it is missing', async () => {
    const install = vi.fn(async () => ({ success: true, data: null }))
    window.forge = { setup: { install } } as unknown as Window['forge']
    const gemini: AgentStatus = { id: 'antigravity', installed: false }
    act(() => {
      root.render(<AgentRow agent={gemini} isDefault={false} />)
    })
    expect(container.innerHTML).toContain('Forge downloads Google’s Antigravity CLI')
    const button = container.querySelector('button')
    expect(button?.textContent).toContain('Set up')
    await act(async () => {
      button!.click()
    })
    expect(install).toHaveBeenCalledWith('antigravity')
  })
})
