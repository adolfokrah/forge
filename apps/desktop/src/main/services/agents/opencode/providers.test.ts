import { mkdtemp, mkdir, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { connectedProviders, loginArgs, PROVIDERS, providerNames } from './providers'

describe('OpenCode’s providers', () => {
  it('lists subscriptions before API keys', () => {
    const kinds = PROVIDERS.map((p) => p.kind)
    expect(kinds.indexOf('key')).toBeGreaterThan(kinds.lastIndexOf('plan'))
  })

  it('opens the exact sign-in for a provider, skipping OpenCode’s own list', () => {
    expect(loginArgs('chatgpt')).toEqual([
      'providers',
      'login',
      '--provider',
      'openai',
      '--method',
      'ChatGPT Pro/Plus (browser)'
    ])
    expect(loginArgs('kimi')).toEqual(['providers', 'login', '--provider', 'kimi-code-plan-global'])
    expect(loginArgs('other')).toEqual(['providers', 'login'])
    expect(loginArgs('not-a-provider')).toBeNull()
  })

  it('reads which providers are connected (ids only), and names them', async () => {
    const data = await mkdtemp(join(tmpdir(), 'opencode-data-'))
    expect(await connectedProviders({ XDG_DATA_HOME: data })).toEqual([])
    await mkdir(join(data, 'opencode'))
    await writeFile(
      join(data, 'opencode', 'auth.json'),
      JSON.stringify({ openrouter: { type: 'api', key: 'secret' }, openai: { type: 'oauth' } })
    )
    const ids = await connectedProviders({ XDG_DATA_HOME: data })
    expect(ids).toEqual(['openai', 'openrouter'])
    expect(providerNames(ids)).toBe('ChatGPT Plus or Pro, OpenRouter')
    expect(providerNames(['some-new-thing'])).toBe('Some New Thing')
  })
})
