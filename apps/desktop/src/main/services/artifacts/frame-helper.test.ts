import { JSDOM } from 'jsdom'
import { afterEach, describe, expect, it } from 'vitest'
import { FRAME_HELPER } from './frame-helper'

// The helper inside every frame, run in a real (jsdom) page: a component instance is
// outlined in purple with its name in a tag above it, anything else in blue.

let dom: JSDOM | null = null
afterEach(() => dom?.window.close())

/** A frame with one component instance (as components.js draws it) and a plain heading. */
function open(): JSDOM {
  dom = new JSDOM(
    `<!doctype html><html><body>
      <h1 id="title">Hello</h1>
      <c-product-card style="display:contents"><div class="card"><b id="inner">Card</b></div></c-product-card>
      ${FRAME_HELPER}
    </body></html>`,
    { runScripts: 'dangerously', pretendToBeVisual: true }
  )
  const w = dom.window
  // The board turns editing on for the selected frame.
  w.dispatchEvent(
    new w.MessageEvent('message', {
      data: { forge: 'artifacts', type: 'edit', on: true },
      source: w
    })
  )
  return dom
}
const $ = (d: JSDOM, sel: string): HTMLElement => d.window.document.querySelector(sel)!
const over = (d: JSDOM, el: HTMLElement): boolean =>
  el.dispatchEvent(new d.window.MouseEvent('mouseover', { bubbles: true }))
const click = (d: JSDOM, el: HTMLElement): boolean =>
  el.dispatchEvent(new d.window.MouseEvent('click', { bubbles: true, cancelable: true }))
const tag = (d: JSDOM): HTMLElement | null => d.window.document.querySelector('[data-forge-tag]')

describe('components inside a frame', () => {
  it('outlines a hovered component in dashed purple, with its name tag', () => {
    const d = open()
    over(d, $(d, '#inner'))
    const card = $(d, '.card')
    expect(card.style.outline).toContain('dashed')
    expect(card.style.outline).toMatch(/#9747ff|rgb\(151, 71, 255\)/i)
    expect(tag(d)?.style.display).toBe('block')
    expect(tag(d)?.textContent).toBe('◇ Product card')
  })

  it('outlines a hovered plain element in blue, with no tag', () => {
    const d = open()
    over(d, $(d, '#title'))
    expect($(d, '#title').style.outline).toMatch(/#0078d4|rgb\(0, 120, 212\)/i)
    expect(tag(d)?.style.display ?? 'none').toBe('none')
  })

  it('selects a component whole, marked as an instance (purple), keeping its tag', () => {
    const d = open()
    click(d, $(d, '#inner'))
    const card = $(d, '.card')
    expect(card.dataset.forgePicked).toBe('instance')
    // Hover leaves; the selected component keeps its name tag.
    over(d, $(d, '#title'))
    expect(tag(d)?.textContent).toBe('◇ Product card')
    expect(tag(d)?.style.display).toBe('block')
  })

  it('selects a plain element in blue', () => {
    const d = open()
    click(d, $(d, '#title'))
    expect($(d, '#title').dataset.forgePicked).toBe('')
  })

  it('styles a selected instance purple and anything else blue', () => {
    const d = open()
    const css = [...d.window.document.querySelectorAll('style')].map((s) => s.textContent).join('')
    expect(css).toContain('[data-forge-picked=instance]{outline-color:#9747ff!important')
    expect(css).toContain('[data-forge-picked]{outline:2px solid #0078d4!important')
  })
})
