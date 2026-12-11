import { describe as group, expect, it } from 'vitest'
import { describe, type Look } from './describe-page'

const item = (ref: number, name: string): Look['items'][number] => ({
  ref,
  role: 'button',
  name,
  href: null,
  value: null,
  checked: null,
  disabled: false,
  where: 'visible'
})

group('describing the page for the AI', () => {
  it('lists clickable things with their numbers and the page text', () => {
    const text = describe({
      path: '/',
      title: 'Home',
      scrollY: 0,
      pageHeight: 900,
      viewport: { width: 1280, height: 800 },
      items: [{ ...item(1, 'Buy'), href: '/buy', where: 'below' }],
      text: 'Hello'
    })
    expect(text).toContain('Page: /  (Home)')
    expect(text).toContain('[1] button "Buy" -> /buy (below, scroll to see)')
    expect(text).toContain('Text on the page:\nHello')
  })

  it('says when nothing is clickable', () => {
    const text = describe({
      path: '/x',
      title: '',
      scrollY: 0,
      pageHeight: 0,
      viewport: { width: 1, height: 1 },
      items: [],
      text: ''
    })
    expect(text).toContain('(no title)')
    expect(text).toContain('(nothing clickable)')
    expect(text).toContain('(empty)')
  })
})
