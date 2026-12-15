import { describe, expect, it } from 'vitest'
import type { ConnectorInfo } from '@shared/models'
import { categoriesOf, filterConnectors, needsSetup, statusOf } from './connector-status'

const c = (over: Partial<ConnectorInfo> = {}): ConnectorInfo =>
  ({
    id: 'x',
    name: 'Stripe',
    publisher: 'Stripe',
    tagline: 'Payments',
    category: 'Sell',
    account: null,
    oauth: false,
    added: false,
    accountConnected: false,
    secretsMissing: [],
    ...over
  }) as ConnectorInfo

describe('connector status', () => {
  it('needs setup only once added and something is missing', () => {
    expect(needsSetup(c({ secretsMissing: ['KEY'] }))).toBe(false)
    expect(needsSetup(c({ added: true, secretsMissing: ['KEY'] }))).toBe(true)
    expect(needsSetup(c({ added: true, oauth: true }))).toBe(true)
    expect(needsSetup(c({ added: true, oauth: true, accountConnected: true }))).toBe(false)
  })
  it('names the status', () => {
    expect(statusOf(c()).tone).toBe('off')
    expect(statusOf(c({ added: true }))).toEqual({ label: 'Connected', tone: 'ok' })
    expect(statusOf(c({ added: true, secretsMissing: ['K'] })).label).toBe('Finish setup')
  })
  it('lists categories once, in order', () => {
    expect(categoriesOf([c(), c({ category: 'Email' }), c()])).toEqual(['Sell', 'Email'])
  })
  it('filters by search and category', () => {
    const list = [c(), c({ name: 'Resend', category: 'Email', tagline: 'Send emails' })]
    expect(filterConnectors(list, 'mail', null).map((x) => x.name)).toEqual(['Resend'])
    expect(filterConnectors(list, '', 'Sell').map((x) => x.name)).toEqual(['Stripe'])
    expect(filterConnectors(list, '  ', null)).toHaveLength(2)
  })
})
