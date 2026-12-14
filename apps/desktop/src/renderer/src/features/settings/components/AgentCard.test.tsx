import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AgentStatus, SetupProgress } from '@shared/models'
import { useSetup } from '@renderer/stores/setup'
import { AgentCard } from './AgentCard'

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
    root.render(
      <AgentCard agent={GEMINI} isDefault={false} checking={false} onCheck={() => undefined} />
    )
  })
  return container.innerHTML
}

describe('Gemini in Settings › AI helpers', () => {
  it('shows the browser sign-in waiting and disables the button', () => {
    useSetup.setState({
      progress: {
        'antigravity-login': login('waiting', 'Finish signing in in your browser…')
      }
    })
    const html = render()
    expect(html).toContain('Signing in…')
    expect(html).toContain('Finish signing in in your browser…')
    expect(html).toContain('Sign in with Google to use Gemini.')
    expect(html).toContain('disabled')
  })

  it('shows a failed sign-in while still asking to sign in again', () => {
    useSetup.setState({
      progress: { 'antigravity-login': login('failed', 'Google sign-in did not finish.') }
    })
    const html = render()
    expect(html).toContain('Google sign-in did not finish.')
    expect(html).toContain('Sign in with Google to use Gemini.')
    expect(html).toContain('Sign in with Google')
  })
})
