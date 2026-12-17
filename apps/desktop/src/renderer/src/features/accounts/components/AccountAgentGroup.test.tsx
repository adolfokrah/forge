import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AccountRow } from '@renderer/lib/account-rows'
import type { AgentStatus, SetupProgress } from '@shared/models'
import { useSetup } from '@renderer/stores/setup'
import { WithHarnesses } from '@renderer/lib/WithHarnesses'
import { AccountAgentGroup } from './AccountAgentGroup'

const GEMINI_AGENT: AgentStatus = {
  id: 'antigravity',
  installed: true,
  path: '/bin/agy',
  version: '1.5.30',
  loggedIn: false,
  account: null,
  plan: null
}

const GEMINI: AccountRow = {
  id: 'antigravity',
  name: 'Gemini',
  detail: 'Not signed in',
  agent: GEMINI_AGENT
}

const GEMINI_READY_AGENT: AgentStatus = {
  ...GEMINI_AGENT,
  loggedIn: true,
  account: 'a@b.c'
}

const GEMINI_READY: AccountRow = {
  id: 'antigravity',
  name: 'Gemini',
  detail: 'a@b.c',
  agent: GEMINI_READY_AGENT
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

const render = (row: AccountRow = GEMINI): string => {
  act(() => {
    root.render(
      <WithHarnesses>
        <AccountAgentGroup row={row} usage={undefined} isDefault={false} />
      </WithHarnesses>
    )
  })
  return container.innerHTML
}

describe('an AI account in the popover', () => {
  it('uses the same sign-in label as Settings and setup', () => {
    const html = render()
    expect(html).toContain('Sign in with Google')
    expect(html).toContain('Not signed in')
  })

  it('says Gemini is signing in while its browser sign-in is waiting', () => {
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

  it('shows a failed sign-in while still saying it is not signed in', () => {
    useSetup.setState({
      progress: { 'antigravity-login': login('failed', 'Google sign-in did not finish.') }
    })
    const html = render()
    expect(html).toContain('Google sign-in did not finish.')
    expect(html).toContain('Not signed in')
  })

  it('does not show an old failed sign-in once the account is signed in', () => {
    useSetup.setState({
      progress: { 'antigravity-login': login('failed', 'Google sign-in did not finish.') }
    })
    const html = render(GEMINI_READY)
    expect(html).toContain('a@b.c')
    expect(html).not.toContain('Google sign-in did not finish.')
    expect(html).not.toContain('Sign in with Google')
  })
})
