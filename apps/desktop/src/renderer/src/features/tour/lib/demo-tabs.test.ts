import { describe, expect, it } from 'vitest'
import { shownTabs } from './demo-tabs'

describe('shownTabs', () => {
  it('shows the site, Code and History', () => {
    expect(shownTabs('preview', false).map((t) => t.id)).toEqual(['preview', 'code', 'history'])
  })
  it('adds Artifacts or Connectors while they are open', () => {
    expect(shownTabs('artifacts', false).map((t) => t.id)).toContain('artifacts')
    expect(shownTabs('connectors', true).map((t) => t.id)).toContain('connectors')
  })
})
