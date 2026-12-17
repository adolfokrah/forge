import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { WithHarnesses } from '@renderer/lib/WithHarnesses'
import { ConnectProviderMenu } from './ConnectProviderMenu'

const render = (agent: string): string =>
  renderToStaticMarkup(
    <WithHarnesses>
      <ConnectProviderMenu agent={agent} />
    </WithHarnesses>
  )

describe('Connect a provider', () => {
  it('shows for an AI that connects providers (OpenCode), and not for the others', () => {
    expect(render('opencode')).toContain('Connect a provider')
    expect(render('claude')).toBe('')
  })
})
