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

const finish = (): void =>
  (window as unknown as { __forgePickFinish: () => void }).__forgePickFinish()

type Win = {
  __forgeNoteAsk?: { n: number; index: number; isNew: boolean; label: string }
  __forgeNoteDone: (remove: boolean) => void
}
const win = (): Win => window as unknown as Win

const click = (el: Element): void => {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
}

describe('picker notes', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('asks Forge for a note on click, without a text box in the site’s page', async () => {
    const { button, done } = start(true)
    click(button)
    expect(win().__forgeNoteAsk).toMatchObject({ index: 0, isNew: true, label: 'button' })
    // The note is typed in Forge's own bar, so a site's scripts can never read or change it.
    expect(document.querySelector('textarea, input')).toBeNull()
    win().__forgeNoteDone(false)
    finish()
    const picked = await done
    expect(picked).toMatchObject([{ tag: 'button' }])
    expect(picked[0]).not.toHaveProperty('comment')
  })

  it('drops the element when Forge says to remove it', async () => {
    const { button, done } = start(true)
    click(button)
    win().__forgeNoteDone(true)
    finish()
    expect(await done).toEqual([])
  })

  it('ignores clicks on the page while a note is being asked for', async () => {
    const { button, done } = start(true)
    click(button)
    const first = win().__forgeNoteAsk?.n
    click(button)
    expect(win().__forgeNoteAsk?.n).toBe(first)
    win().__forgeNoteDone(false)
    finish()
    expect(await done).toHaveLength(1)
  })

  it('asks again for the same element once it is marked', async () => {
    const { button, done } = start(true)
    click(button)
    win().__forgeNoteDone(false)
    click(button)
    expect(win().__forgeNoteAsk).toMatchObject({ index: 0, isNew: false })
    win().__forgeNoteDone(false)
    finish()
    expect(await done).toHaveLength(1)
  })

  it('picks straight away, without asking for a note, when not in several mode', async () => {
    const { button, done } = start(false)
    click(button)
    expect(await done).toMatchObject([{ tag: 'button' }])
    expect(win().__forgeNoteAsk).toBeUndefined()
  })
})
