import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { AgentStatus } from '@shared/models'
import type { AgentAccess } from '../hooks/useAgentAccess'
import { AccessActions } from './AccessActions'

type Ready = Extract<AgentStatus, { installed: true }>

const agent = (id: AgentStatus['id']): Ready => ({
  id,
  installed: true,
  path: '/bin/agent',
  version: '1.0',
  loggedIn: false,
  account: null,
  plan: null
})

const access: AgentAccess = {
  progress: undefined,
  installing: false,
  waiting: false,
  ready: false,
  needsSignIn: true,
  status: 'Sign in',
  setUp: () => undefined,
  signIn: () => undefined
}

const render = (id: AgentStatus['id']): string =>
  renderToStaticMarkup(<AccessActions agent={agent(id)} access={access} />)

describe('the AI access actions', () => {
  it('uses the shared sign-in button for every AI', () => {
    expect(render('claude')).toContain('Sign in with Claude')
    expect(render('codex')).toContain('Sign in with ChatGPT')
    expect(render('deepseek')).toContain('Sign in with DeepSeek')
    expect(render('antigravity')).toContain('Sign in with Google')
  })

  it('keeps API-key and terminal sign-in for Claude and ChatGPT only', () => {
    for (const id of ['claude', 'codex'] as const) {
      const html = render(id)
      expect(html).toContain('Use an API key')
      expect(html).toContain('Sign in in a terminal')
    }
    for (const id of ['deepseek', 'antigravity'] as const) {
      const html = render(id)
      expect(html).not.toContain('Use an API key')
      expect(html).not.toContain('Sign in in a terminal')
    }
  })
})
