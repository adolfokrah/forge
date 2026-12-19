import { describe, expect, it } from 'vitest'
import { effortOption, MODE } from './options'

describe('Muse session options', () => {
  it('asks as much as the person chose', () => {
    expect(MODE).toEqual({ ask: 'promptUnmatched', auto: 'onRequest', skip: 'allowAll' })
  })

  it('sets the thinking level only where Muse offers it', () => {
    const thought = {
      id: 'effort',
      category: 'thought_level',
      options: [{ value: 'low' }, { value: 'medium' }, { value: 'high' }]
    }
    expect(effortOption([thought], 'high')).toEqual({ id: 'effort', value: 'high' })
    expect(effortOption([thought], undefined)).toBeNull()
    expect(effortOption([{ id: 'mode', category: 'mode' }], 'high')).toBeNull()
    expect(effortOption(undefined, 'low')).toBeNull()
  })
})
