import { describe, expect, it } from 'vitest'
import { signInCodeBoxes } from './sign-in-code'

describe('the GitHub sign-in code as boxes', () => {
  it('splits at the dash', () => {
    expect(signInCodeBoxes('WDJB-M48K')).toEqual({ value: 'WDJBM48K', halves: [4, 4] })
  })

  it('keeps a code with no dash in one group', () => {
    expect(signInCodeBoxes('ABC123')).toEqual({ value: 'ABC123', halves: [6, 0] })
  })
})
