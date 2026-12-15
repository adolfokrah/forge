import { describe, expect, it } from 'vitest'
import { planSteps } from './plan-steps'

describe('planSteps', () => {
  it('reads a plain numbered or bulleted list', () => {
    expect(
      planSteps('1. Add a **Stripe** button\n2. Make `/thanks`\n3. Keep the key safe')
    ).toEqual(['Add a Stripe button', 'Make /thanks', 'Keep the key safe'])
    expect(planSteps('- One\n- Two')).toEqual(['One', 'Two'])
  })

  it('leaves other plans as text', () => {
    expect(planSteps('## Plan\n1. One\n2. Two')).toBeNull()
    expect(planSteps('Just do it.')).toBeNull()
    expect(planSteps('1. One\n   - detail\n2. Two')).toBeNull()
  })
})
