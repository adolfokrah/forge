// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { picker } from './inspect-scripts'

type Picked = { tag: string; comment?: string }[]

/** Starts the picker on a page with one button, as the preview's frame would run it. */
function start(multi: boolean): { button: HTMLElement; done: Promise<Picked> } {
  document.body.innerHTML = '<button id="buy">Buy</button>'
  const button = document.getElementById('buy')!
  document.elementFromPoint = () => button
  const g = globalThis as unknown as { CSS?: { escape: (s: string) => string } }
  g.CSS ??= { escape: (s: string) => s }
  const done = (0, eval)(picker(multi)) as Promise<Picked>
  return { button, done }
}

const press = (target: Element, key: string): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
}

const finish = (): void =>
  (window as unknown as { __forgePickFinish: () => void }).__forgePickFinish()

describe('picker note popover', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('opens a note box on click and returns the typed note with the element', async () => {
    const { button, done } = start(true)
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    const box = document.querySelector('textarea')!
    expect(box).toBeTruthy()
    box.value = 'Make this bigger'
    press(box, 'Enter')
    finish()
    expect(await done).toMatchObject([{ tag: 'button', comment: 'Make this bigger' }])
  })

  it('drops a new element when its note is cancelled with Escape', async () => {
    const { button, done } = start(true)
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    press(document.querySelector('textarea')!, 'Escape')
    finish()
    expect(await done).toEqual([])
  })

  it('saves the open note when finishing', async () => {
    const { button, done } = start(true)
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    document.querySelector('textarea')!.value = 'Rename to Add to bag'
    finish()
    expect(await done).toMatchObject([{ comment: 'Rename to Add to bag' }])
  })

  it('picks straight away, without a note box, when not in several mode', async () => {
    const { button, done } = start(false)
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    expect(await done).toMatchObject([{ tag: 'button' }])
    expect(document.querySelector('textarea')).toBeNull()
  })
})
