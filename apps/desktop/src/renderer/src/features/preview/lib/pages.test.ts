import { describe, expect, it } from 'vitest'
import { label } from './pages'

describe('label', () => {
  it('calls the root Home', () => {
    expect(label('/')).toBe('Home')
    expect(label('')).toBe('Home')
    expect(label('/about')).toBe('/about')
  })
})
