import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { AgentStatus } from '@shared/models'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'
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
  name: 'An AI',
  optional: false,
  badge: null,
  reportsUsage: true,
  progress: undefined,
  installing: false,
  waiting: false,
  ready: false,
  needsSignIn: true,
  status: 'Sign in',
  setUp: () => undefined,
  signIn: () => undefined
}

// The harnesses' wording, as the main process sends it.
const client = new QueryClient()
client.setQueryData(['harnesses'], HARNESS_INFOS)

const render = (id: AgentStatus['id']): string =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <AccessActions agent={agent(id)} access={access} />
    </QueryClientProvider>
  )

describe('the AI access actions', () => {
  it('uses the shared sign-in button for every AI', () => {
    expect(render('claude')).toContain('Sign in with Claude')
    expect(render('codex')).toContain('Sign in with ChatGPT')
    expect(render('deepseek')).toContain('Sign in with DeepSeek')
    expect(render('antigravity')).toContain('Sign in with Google')
  })

  it('offers an API key and a terminal sign-in only where the harness has them', () => {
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
