import { describe, expect, it, vi, beforeEach } from 'vitest'
import { mkdtemp, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join, resolve } from 'path'

const kv = new Map<string, string>()
vi.mock('../../lib/db', () => ({
  getDb: () => ({
    prepare: (sql: string) => ({
      get: (key: string) => (kv.has(key) ? { value: kv.get(key) } : undefined),
      run: (key: string, value?: string) => {
        if (sql.startsWith('DELETE')) kv.delete(key)
        else kv.set(key, value!)
      }
    })
  })
}))
vi.mock('electron', () => ({
  safeStorage: {
    isEncryptionAvailable: () => true,
    encryptString: (s: string) => Buffer.from(`enc:${s}`),
    decryptString: (b: Buffer) => b.toString().replace(/^enc:/, '')
  }
}))
vi.mock('../agents/instructions', () => ({
  FORGE_PLUGIN_DIR: resolve(__dirname, '../../../../resources/forge-plugin')
}))

const reg = await import('./registry')
const { runConnectors } = await import('./run-config')
const P = '11111111-1111-4111-8111-111111111111'

describe('connectors', () => {
  beforeEach(() => kv.clear())

  it('ships every connector with a valid manifest and skill', async () => {
    const all = await reg.manifests()
    expect(all.map((m) => m.id).sort()).toEqual([
      'anedai',
      'atlassian',
      'cashiar',
      'context7',
      'datadog',
      'datadog-eu',
      'elevenlabs',
      'expo',
      'heygen',
      'higgsfield',
      'linear',
      'mobbin',
      'neon',
      'notion',
      'paystack',
      'posthog',
      'resend',
      'runway',
      'sentry',
      'smtp',
      'stripe'
    ])
    for (const m of all) {
      expect(m.icon).toMatch(/^data:image\/svg\+xml;base64,/)
      const skill = await readFile(join(m.dir, 'skills', `forge-${m.id}`, 'SKILL.md'), 'utf-8')
      expect(skill).toMatch(new RegExp(`^---\\nname: forge-${m.id}\\n`))
    }
  })

  it('adds and removes connectors', async () => {
    await reg.addConnector(P, 'neon')
    await reg.addConnector(P, 'cashiar')
    expect(reg.addedIds(P).sort()).toEqual(['cashiar', 'neon'])
    await reg.removeConnector(P, 'neon')
    expect(reg.addedIds(P)).toEqual(['cashiar'])
  })

  it('keeps account keys in the Keychain and site keys in .env.local', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-cx-'))
    await reg.addConnector(P, 'cashiar')
    let shop = (await reg.listConnectors(P, dir)).find((c) => c.id === 'cashiar')!
    expect(shop.secretsMissing).toEqual(['VITE_CASHIAR_KEY'])
    await reg.setProjectSecrets(dir, 'cashiar', {
      VITE_CASHIAR_KEY: 'pk_live_x1234567',
      OTHER: 'ignored'
    })
    const env = await readFile(join(dir, '.env.local'), 'utf-8')
    expect(env).toMatch(/^VITE_CASHIAR_KEY="pk_live_x1234567"$/m)
    expect(env).not.toMatch(/OTHER/)
    shop = (await reg.listConnectors(P, dir)).find((c) => c.id === 'cashiar')!
    expect(shop.secretsMissing).toEqual([])

    await reg.setAccountToken('neon', 'napi_secret')
    expect(kv.get('connector-account:neon')).not.toContain('napi_secret')
    expect(reg.accountToken('neon')).toBe('napi_secret')
  })

  it('gives the AI skills, tools with the key in the environment, and what is missing', async () => {
    await reg.addConnector(P, 'neon')
    await reg.addConnector(P, 'cashiar')
    let run = await runConnectors(P, new Set())
    expect(run.mcp).toEqual([])
    expect(run.instructions).toMatch(/Neon is added but not connected/)
    expect(run.instructions).toMatch(/Cashiar needs Cashiar store key/)
    expect(run.instructions).toMatch(/Available in Forge but not added: .*Paystack .*Stripe/)

    await reg.setAccountToken('neon', 'napi_secret')
    run = await runConnectors(P, new Set(['VITE_CASHIAR_KEY']))
    expect(run.mcp).toEqual([
      {
        name: 'neon',
        url: 'https://mcp.neon.tech/mcp',
        token: 'napi_secret',
        envVar: 'FORGE_MCP_NEON_TOKEN'
      }
    ])
    expect(run.alwaysTools).toContain('mcp__neon__get_database_tables')
    expect(run.pluginDirs).toHaveLength(2)
    expect(run.instructions).not.toMatch(/not connected|needs Cashiar/)
  })

  it('work connectors sign in with OAuth and only read without asking', async () => {
    const all = await reg.manifests()
    // Anything that changes data must ask first in Always ask, so it can't be pre-allowed.
    const writes =
      /^(create|update|delete|edit|add|transition|move|assign|set|remove|archive|show|send|cancel|resolve|publish|verify|replay|rotate|reply|forward|duplicate|link|unlink|approve|analyze|submit|batch|share|enable|connect|disconnect|onboarding)|^execute(Write|Destructive)|comment(?!s$)/i
    for (const id of [
      'linear',
      'atlassian',
      'anedai',
      'sentry',
      'resend',
      'notion',
      'posthog',
      'datadog',
      'datadog-eu',
      'mobbin'
    ]) {
      const m = all.find((c) => c.id === id)!
      expect(m.oauth).toBe(true)
      expect(m.mcp?.url).toMatch(/^https:\/\//)
      // Notion's tools are named notion-<action>.
      for (const t of m.mcp!.always) expect(t, `${id}: ${t}`).not.toMatch(writes)
      for (const t of m.mcp!.always.map((t) => t.replace(/^notion-/, '')))
        expect(t, `${id}: ${t}`).not.toMatch(writes)
    }
    const notion = all.find((c) => c.id === 'notion')!
    expect(notion.mcp!.url).toBe('https://mcp.notion.com/mcp')
    expect(notion.mcp!.always).toEqual(expect.arrayContaining(['notion-search', 'notion-fetch']))
    for (const w of ['notion-create-pages', 'notion-update-page', 'notion-create-comment'])
      expect(notion.mcp!.always).not.toContain(w)
    const posthog = all.find((c) => c.id === 'posthog')!
    expect(new URL(posthog.mcp!.url).origin + new URL(posthog.mcp!.url).pathname).toBe(
      'https://mcp.posthog.com/mcp'
    )
    expect(posthog.mcp!.always).toEqual(expect.arrayContaining(['query-trends', 'insight-get']))
    // PostHog names writes <thing>-create/-update/-delete; none may run without asking.
    for (const t of posthog.mcp!.always)
      expect(t).not.toMatch(
        /(^|-)(create|update|delete|enable|disable|launch|archive|restore|ship|set|end|reset)(-|$)/
      )
    // Only what Forge needs: no billing, organization or user changes.
    expect(posthog.mcp!.scopes).toContain('feature_flag:write')
    for (const s of posthog.mcp!.scopes!)
      expect(s).not.toMatch(/^(billing|organization|user):write|admin/)
    expect(all.find((c) => c.id === 'linear')!.mcp!.always).toContain('list_comments')
    // Datadog: one connector per site (US1 and EU1), each on its own MCP host, with the
    // toolsets a site needs; reads run freely, anything that creates or runs asks.
    for (const [id, host] of [
      ['datadog', 'mcp.datadoghq.com'],
      ['datadog-eu', 'mcp.datadoghq.eu']
    ]) {
      const dd = all.find((c) => c.id === id)!
      const url = new URL(dd.mcp!.url)
      expect(url.host + url.pathname).toBe(`${host}/v1/mcp`)
      expect(url.searchParams.get('toolsets')!.split(',')).toEqual(
        expect.arrayContaining(['core', 'error-tracking', 'rum'])
      )
      expect(dd.mcp!.always).toEqual(
        expect.arrayContaining(['search_datadog_logs', 'search_datadog_error_tracking_issues'])
      )
      for (const t of dd.mcp!.always)
        expect(t).not.toMatch(
          /(^|_)(create|update|delete|edit|append|replace|upsert|run|recover|write)(_|$)/
        )
      for (const w of [
        'create_datadog_monitor',
        'run_datadog_synthetic_test',
        'execute_code',
        'execute_code_write'
      ])
        expect(dd.mcp!.always).not.toContain(w)
    }
  })

  it('Context7 works without a key, and uses one when it is added', async () => {
    const all = await reg.manifests()
    const c7 = all.find((c) => c.id === 'context7')!
    expect(c7.account?.optional).toBe(true)
    expect(c7.mcp!.always.sort()).toEqual(['query-docs', 'resolve-library-id'])
    await reg.addConnector(P, 'context7')
    let run = await runConnectors(P, new Set())
    expect(run.instructions).not.toMatch(/Context7 is added but not connected/)
    expect(run.mcp).toEqual([
      expect.objectContaining({ name: 'context7', url: 'https://mcp.context7.com/mcp', token: '' })
    ])
    expect(run.alwaysTools).toContain('mcp__context7__query-docs')
    const key = 'ctx7sk-' + 'abcdefghijklmnop'
    await reg.setAccountToken('context7', key)
    run = await runConnectors(P, new Set())
    expect(run.mcp[0].token).toBe(key)
  })

  it('Resend keeps its sending key on the server and refuses it in a VITE_ key', async () => {
    const m = (await reg.manifests()).find((c) => c.id === 'resend')!
    expect(m.needsServer).toBe(true)
    const key = m.secrets.find((s) => s.name === 'RESEND_API_KEY')!
    const value = 're_' + 'AbCdEf12_0123456789abcdefABCD'
    expect(new RegExp(key.pattern!).test(value)).toBe(true)
    const { secretProblem } = await import('@shared/connector-secrets')
    expect(secretProblem({ name: 'VITE_RESEND_KEY', label: 'Key' }, value)).toMatch(/secret key/)
    const dir = await mkdtemp(join(tmpdir(), 'forge-cx-'))
    await expect(
      reg.setProjectSecrets(dir, 'resend', { EMAIL_FROM: 'not-an-address' })
    ).rejects.toThrow(/email address/)
  })

  it('an OAuth connector is "not connected" until signed in, then gets its token', async () => {
    await reg.addConnector(P, 'linear')
    let run = await runConnectors(P, new Set())
    expect(run.instructions).toMatch(/Linear is added but not connected/)
    expect(run.mcp).toEqual([])
    kv.set(
      'connector-oauth:linear',
      Buffer.from(
        `enc:${JSON.stringify({ clientId: 'c', tokenEndpoint: 'https://mcp.linear.app/token', resource: 'https://mcp.linear.app/mcp', accessToken: 'lin_oauth', expiresAt: Date.now() + 3_600_000 })}`
      ).toString('base64')
    )
    run = await runConnectors(P, new Set())
    // The OAuth token travels with the MCP entry (a private config file), never in the env.
    expect(run.mcp).toEqual([
      expect.objectContaining({
        name: 'linear',
        url: 'https://mcp.linear.app/mcp',
        token: 'lin_oauth'
      })
    ])
    expect(run.alwaysTools).toContain('mcp__linear__get_issue')
    const linear = (await reg.listConnectors(P, await mkdtemp(join(tmpdir(), 'forge-cx-')))).find(
      (c) => c.id === 'linear'
    )!
    expect(linear.accountConnected).toBe(true)
  })

  it.each(['uploadthing', 'sign-in'])(
    'skips a connector id Forge no longer ships (%s)',
    async (gone) => {
      kv.set(`connectors:${P}`, JSON.stringify(['neon', gone]))
      const dir = await mkdtemp(join(tmpdir(), 'forge-cx-'))
      const list = await reg.listConnectors(P, dir)
      expect(list.filter((c) => c.added).map((c) => c.id)).toEqual(['neon'])
      const run = await runConnectors(P, new Set())
      expect(run.pluginDirs).toHaveLength(1)
      expect(run.instructions).not.toMatch(new RegExp(`connect:${gone}`))
    }
  )

  it('payments: secret keys stay server-only and pasted keys are checked', async () => {
    const all = await reg.manifests()
    for (const id of ['paystack', 'stripe']) {
      const m = all.find((c) => c.id === id)!
      expect(m.needsServer).toBe(true)
      // The browser only ever gets the public key (VITE_); everything else is a Worker secret.
      expect(m.secrets.filter((s) => s.name.startsWith('VITE_')).map((s) => s.label)).toEqual([
        expect.stringMatching(/public|publishable/i)
      ])
    }
    const dir = await mkdtemp(join(tmpdir(), 'forge-pay-'))
    await reg.addConnector(P, 'stripe')
    await expect(
      reg.setProjectSecrets(dir, 'stripe', { STRIPE_SECRET_KEY: 'pk_test_abcdefghijklmnop' })
    ).rejects.toThrow(/sk_test_/)
    await reg.setProjectSecrets(dir, 'stripe', {
      STRIPE_SECRET_KEY: 'sk_' + 'test_abcdefghijklmnop1234',
      VITE_STRIPE_PUBLISHABLE_KEY: 'pk_' + 'test_abcdefghijklmnop1234'
    })
    const stripe = (await reg.listConnectors(P, dir)).find((c) => c.id === 'stripe')!
    // The webhook secret comes after publishing, so it doesn't block building.
    expect(stripe.secretsMissing).toEqual([])
    expect(stripe.secretsUnset).toEqual(['STRIPE_WEBHOOK_SECRET'])
  })
})
