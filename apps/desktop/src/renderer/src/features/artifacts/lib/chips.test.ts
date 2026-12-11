import { describe, expect, it } from 'vitest'
import { componentChip } from './chips'

describe('componentChip', () => {
  it('stands for the component as a <c-name> tag, for its frame', () => {
    const chip = componentChip({ name: 'button', title: 'Button' }, 'home')
    expect(chip).toMatchObject({
      selector: 'c-button',
      tag: 'component',
      text: 'Button',
      html: '<c-button>',
      frame: 'home'
    })
    expect(chip.image.length).toBe(0)
  })
})
