import { describe, expect, it } from 'vitest'
import { INVOICE_STATUS, day, invoiceMoney, money } from './billing-format'

describe('billing text', () => {
  it('writes prices with cents only when needed', () => {
    const whole = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(12)
    expect(money(1200, 'usd')).toBe(whole)
    expect(money(250, 'usd')).toContain('2.50')
    expect(invoiceMoney(1200, 'usd')).toContain('12.00')
  })
  it('writes dates with the year', () => {
    expect(day('2027-01-15T12:00:00Z')).toContain('2027')
  })
  it('names invoice states', () => {
    expect(INVOICE_STATUS.open).toBe('Waiting for payment')
    expect(INVOICE_STATUS.draft).toBeUndefined()
  })
})
