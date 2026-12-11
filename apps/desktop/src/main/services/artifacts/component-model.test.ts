import { describe, expect, it } from 'vitest'
import {
  NAME,
  SHEET_PREFIX,
  componentsIn,
  escHtml,
  opens,
  parseComponent,
  registry,
  sheetHtml
} from './component-model'

const CARD = `<!-- component name="Product card" kind="composite" source="src/Card.tsx" defaults="title=Shoe; price = 9" -->
<style>.card{padding:8px}</style>
<template variant="wide"><div class="card">{title} {price} {content}</div></template>
<template><div>{title}</div></template>
<template variant="wide"><b>duplicate</b></template>`

describe('NAME', () => {
  it('takes a lower-case name starting with a letter, up to 41 long', () => {
    expect(NAME.test('button')).toBe(true)
    expect(NAME.test('product-card2')).toBe(true)
    expect(NAME.test('a'.repeat(41))).toBe(true)
    expect(NAME.test('a'.repeat(42))).toBe(false)
    expect(NAME.test('2button')).toBe(false)
    expect(NAME.test('Button')).toBe(false)
    expect(NAME.test('')).toBe(false)
  })
})

describe('parseComponent', () => {
  it('reads its title, kind, source, variants, properties, defaults and CSS', () => {
    const c = parseComponent('card', CARD)!
    expect(c).toEqual({
      name: 'card',
      title: 'Product card',
      kind: 'composite',
      source: 'src/Card.tsx',
      variants: {
        wide: '<div class="card">{title} {price} {content}</div>',
        v2: '<div>{title}</div>'
      },
      order: ['wide', 'v2'],
      props: ['title', 'price'],
      defaults: { title: 'Shoe', price: '9' },
      css: '.card{padding:8px}'
    })
  })

  it('calls an unnamed first variant "default", and defaults the rest', () => {
    const c = parseComponent('chip', '<template><span>{label}</span></template>')!
    expect(c).toMatchObject({ title: 'Chip', kind: 'primitive', order: ['default'], css: '' })
    expect(c).not.toHaveProperty('source')
    expect(c.defaults).toEqual({})
  })

  it('is null for a bad name or a file with no templates', () => {
    expect(parseComponent('Bad Name', CARD)).toBeNull()
    expect(parseComponent('card', '')).toBeNull()
    expect(parseComponent('card', '<div>no template</div>')).toBeNull()
  })

  it('ignores style inside templates', () => {
    const c = parseComponent('x', '<template><style>.in{}</style>a</template>')!
    expect(c.css).toBe('')
  })
})

describe('SHEET_PREFIX', () => {
  it('marks the frames Forge writes for the Components page', () => {
    expect(SHEET_PREFIX).toBe('cmp-')
  })
})

describe('registry', () => {
  it('is empty for no components', () => {
    expect(registry([])).toEqual({})
  })

  it('keeps what frames need, by name', () => {
    const c = parseComponent('card', CARD)!
    expect(registry([c])).toEqual({
      card: {
        variants: c.variants,
        order: c.order,
        props: c.props,
        defaults: c.defaults,
        css: c.css
      }
    })
  })
})

describe('escHtml', () => {
  it('escapes &, <, > and "', () => {
    expect(escHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;')
  })

  it('leaves other text, and single quotes, as they are', () => {
    expect(escHtml("it's fine")).toBe("it's fine")
    expect(escHtml('')).toBe('')
  })
})

describe('sheetHtml', () => {
  it('is a frame on the Components page showing every variant', () => {
    const c = parseComponent('card', CARD)!
    const html = sheetHtml(c)
    expect(html).toMatch(
      /^<!-- frame name="Product card" size="desktop" group="Components" page="Components" -->/
    )
    expect(html).toContain('&lt;c-card&gt; · src/Card.tsx')
    expect(html).toContain('<c-card variant="wide" title="Shoe" price="9"></c-card>')
    expect(html).toContain('<c-card variant="v2" title="Shoe" price="9"></c-card>')
  })

  it('names a property without a default after itself, and escapes text', () => {
    const c = parseComponent('tag', '<!-- component name="A & B" --><template>{label}</template>')!
    const html = sheetHtml(c)
    expect(html).toContain('<h1>A &amp; B</h1>')
    expect(html).toContain('label="Label"')
  })
})

describe('opens', () => {
  it('finds the opening tags of a component, in order', () => {
    const html = '<c-card a="1"></c-card><c-cards></c-cards><C-CARD b/>'
    const found = opens(html, 'card')
    expect(found.map((m) => m[0])).toEqual(['<c-card a="1">', '<C-CARD b/>'])
    expect(found[0].index).toBe(0)
  })

  it('is empty when the component isn’t used', () => {
    expect(opens('', 'card')).toEqual([])
    expect(opens('<div></div>', 'card')).toEqual([])
  })
})

describe('componentsIn', () => {
  it('lists each component a frame uses once, lower-cased, in order', () => {
    expect(componentsIn('<c-button></c-button><C-Card/><c-button x>')).toEqual(['button', 'card'])
  })

  it('is empty for a frame without components', () => {
    expect(componentsIn('')).toEqual([])
    expect(componentsIn('<div class="c-button"></div><c-1x>')).toEqual([])
  })
})
