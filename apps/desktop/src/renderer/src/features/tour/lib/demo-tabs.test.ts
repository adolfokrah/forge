import { describe, expect, it } from 'vitest'
import { rowTabs } from './demo-tabs'

describe('rowTabs', () => {
  it('holds only the tabs opened, in the order they opened', () => {
    expect(rowTabs([])).toEqual([])
    expect(rowTabs(['site']).map((t) => t.label)).toEqual(['Crumb & Co.'])
    expect(rowTabs(['site', 'artifacts', 'motion', 'phone']).map((t) => t.id)).toEqual([
      'site',
      'artifacts',
      'motion',
      'phone'
    ])
  })
  it('names the site tab after the site, and knows the browser tabs', () => {
    expect(rowTabs(['site'], 'Strada')[0].label).toBe('Strada')
    const tabs = rowTabs(['site', 'artifacts', 'phone'])
    expect(tabs.filter((t) => t.browser).map((t) => t.id)).toEqual(['site', 'phone'])
  })
})
