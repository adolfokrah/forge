import type { ProviderOption } from '@shared/models'

/** A harness's providers split for the menu: subscriptions first, then API keys. */
export function providerGroups(providers: ProviderOption[]): {
  plans: ProviderOption[]
  keys: ProviderOption[]
} {
  return {
    plans: providers.filter((p) => p.kind === 'plan'),
    keys: providers.filter((p) => p.kind === 'key')
  }
}
