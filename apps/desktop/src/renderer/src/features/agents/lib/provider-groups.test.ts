import { describe, expect, it } from 'vitest'
import { providerGroups } from './provider-groups'

describe('providers to connect', () => {
  it('split into subscriptions and API keys', () => {
    const groups = providerGroups([
      { id: 'openrouter', label: 'OpenRouter', kind: 'key' },
      { id: 'chatgpt', label: 'ChatGPT Plus or Pro', kind: 'plan' }
    ])
    expect(groups.plans.map((p) => p.id)).toEqual(['chatgpt'])
    expect(groups.keys.map((p) => p.id)).toEqual(['openrouter'])
  })
})
