// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import * as more from './page-scripts-more'

// The page scripts run as plain expressions in the page, as Forge sends them.
const run = <T>(script: string): T => (0, eval)(script) as T

describe('page scripts for the standard browser tools', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <select data-forge-ref="1"><option value="s">Small</option><option value="l">Large</option></select>
      <input data-forge-ref="2" type="file">
      <input data-forge-ref="3" type="text">
      <p>Your order is ready</p>`
  })

  it('picks a dropdown option by value or by its text, and says what it picked', () => {
    let changed = 0
    document.querySelector('select')!.addEventListener('change', () => changed++)
    expect(run<{ picked: string[] }>(more.selectOption(1, ['Large'])).picked).toEqual(['Large'])
    expect(document.querySelector('select')!.value).toBe('l')
    expect(run<{ picked: string[] }>(more.selectOption(1, ['s'])).picked).toEqual(['Small'])
    expect(changed).toBe(2)
    expect(run<{ picked: string[]; options: string[] }>(more.selectOption(1, ['Huge']))).toEqual({
      picked: [],
      options: ['Small', 'Large']
    })
    expect(run<{ error: string }>(more.selectOption(3, ['x'])).error).toBe('not-select')
    expect(run<{ error: string }>(more.selectOption(9, ['x'])).error).toBe('gone')
  })

  it('tells file fields apart and finds text on the page', () => {
    expect(run(more.isFileInput(2))).toBe(true)
    expect(run(more.isFileInput(3))).toBe(false)
    expect(run(more.hasText('order is ready'))).toBe(true)
    expect(run(more.hasText('sold out'))).toBe(false)
  })

  it('answers dialogs instead of freezing the page, and reports them', () => {
    run(more.DIALOG_GUARD)
    run(more.DIALOG_GUARD) // safe twice
    window.alert('Saved')
    expect(window.confirm('Delete?')).toBe(true)
    run(more.dialogChoice(false, ''))
    expect(window.confirm('Really?')).toBe(false)
    expect(window.prompt('Name?')).toBeNull()
    run(more.dialogChoice(true, 'Ama'))
    expect(window.prompt('Name?')).toBe('Ama')
    expect(run<{ type: string }[]>(more.TAKE_DIALOGS).map((d) => d.type)).toEqual([
      'alert',
      'confirm',
      'confirm',
      'prompt',
      'prompt'
    ])
    expect(run(more.TAKE_DIALOGS)).toEqual([])
  })
})
