import { describe, expect, it } from 'vitest'
import type { Draft } from '../types'
import { MAX_ATTACHMENTS } from '@shared/constants'
import {
  attachmentCount,
  describeElement,
  draftLabel,
  draftMeta,
  fileSize,
  figmaLabel,
  fileIcon,
  isFigma,
  MARKED_UP_NAME,
  normalizeUrl,
  toInputs,
  toSent
} from './drafts'

describe('normalizeUrl', () => {
  it('adds https and keeps full addresses', () => {
    expect(normalizeUrl(' example.com ')).toBe('https://example.com/')
    expect(normalizeUrl('http://a.io/x')).toBe('http://a.io/x')
  })
  it('refuses things that are not web addresses', () => {
    expect(normalizeUrl('')).toBeNull()
    expect(normalizeUrl('localhost')).toBeNull()
    expect(normalizeUrl('http://')).toBeNull()
  })
})

describe('isFigma', () => {
  it('spots figma.com and its subdomains', () => {
    expect(isFigma('https://www.figma.com/file/x')).toBe(true)
    expect(isFigma('https://notfigma.com')).toBe(false)
    expect(isFigma('nope')).toBe(false)
  })
})

describe('labels', () => {
  it('describes elements', () => {
    expect(describeElement({ tag: 'button', text: '  Buy   now ' })).toBe('button “Buy now”')
    expect(describeElement({ tag: 'img', text: '' })).toBe('<img>')
    expect(describeElement({ tag: 'p', text: 'x'.repeat(40) })).toBe(`p “${'x'.repeat(32)}…”`)
  })
  it('names Figma attachments', () => {
    expect(figmaLabel({ name: 'App', screens: [{ name: 'Home' }] })).toBe('App: Home')
    expect(figmaLabel({ name: 'App', screens: [{ name: 'A' }, { name: 'B' }] })).toBe(
      'App: 2 screens'
    )
  })
  it('shortens links on chips', () => {
    const link: Draft = { id: '1', kind: 'link', url: 'https://www.example.com/', figma: false }
    expect(draftLabel(link)).toBe('example.com')
  })
})

describe('toInputs and toSent', () => {
  const file: Draft = {
    id: '1',
    kind: 'file',
    name: 'a.png',
    mime: 'image/png',
    data: new Uint8Array([1]),
    preview: 'p'
  }
  const link: Draft = { id: '2', kind: 'link', url: 'https://a.io/', figma: false }
  it('maps drafts for main', () => {
    expect(toInputs([file, link])).toEqual([
      { kind: 'file', name: 'a.png', mime: 'image/png', data: new Uint8Array([1]) },
      { kind: 'link', url: 'https://a.io/' }
    ])
  })
  it('maps drafts for the sent message', () => {
    expect(toSent([file, link])).toEqual([
      { kind: 'file', name: 'a.png', preview: 'p' },
      { kind: 'link', url: 'https://a.io/' }
    ])
  })
  it('sends a marked-up preview and a preview pick as chips, like the composer shows them', () => {
    const drawing: Draft = { ...file, id: '3', name: MARKED_UP_NAME, preview: 'd' } as Draft
    const pick = {
      id: '4',
      kind: 'element',
      preview: 'e',
      selector: 'h1',
      tag: 'h1',
      text: 'Menu',
      html: '<h1>Menu</h1>',
      image: new Uint8Array()
    } as Draft
    expect(toSent([drawing, pick])).toEqual([
      {
        kind: 'pick',
        name: 'Marked-up preview',
        meta: 'From the preview',
        preview: 'd',
        from: 'drawing'
      },
      { kind: 'pick', name: 'h1 “Menu”', meta: 'From the preview', preview: 'e', from: 'element' }
    ])
  })
})

describe('file icons', () => {
  it('picks an icon by extension, with a plain file as the fallback', () => {
    expect(fileIcon('brief.pdf')).toBe('file-pdf')
    expect(fileIcon('site.zip')).toBe('file-zip')
    expect(fileIcon('clip.MP4')).toBe('file-media')
    expect(fileIcon('Q3 report.docx')).toBe('file-text')
    expect(fileIcon('prices.csv')).toBe('file-text')
    expect(fileIcon('app.tsx')).toBe('file-code')
    expect(fileIcon('notes')).toBe('file')
  })
})

describe('draft meta', () => {
  it('says what each draft is and how big a file is', () => {
    const file = (name: string, mime: string, size: number): Draft => ({
      id: '1',
      kind: 'file',
      name,
      mime,
      data: new Uint8Array(size),
      preview: null
    })
    expect(draftMeta(file('mood.jpg', 'image/jpeg', 640 * 1024))).toBe('Image · 640 KB')
    expect(draftMeta(file('price-list.pdf', 'application/pdf', 2_400_000))).toBe('PDF · 2.3 MB')
    expect(draftMeta({ id: '2', kind: 'link', url: 'https://a.co/', figma: false })).toBe('Website')
    expect(
      draftMeta({ id: '3', kind: 'figma', path: '/a.fig', name: 'A', screens: [], preview: null })
    ).toBe('Figma · 0 screens')
    expect(fileSize(900)).toBe('900 B')
  })

  it('names a layer picked in Motion and where it came from', () => {
    const picked = {
      id: '4',
      kind: 'element' as const,
      preview: null,
      selector: '#title',
      tag: 'h1',
      text: 'Hello',
      html: 'Layer "Title"',
      image: new Uint8Array(),
      motion: { video: 'launch', file: 'index.html', time: 2 }
    }
    expect(draftLabel(picked)).toBe('Layer "Title"')
    expect(draftMeta(picked)).toBe('From Motion · at 2.0s')
    expect(toInputs([picked])[0]).toMatchObject({ motion: { video: 'launch', time: 2 } })
  })
})

describe('attachmentCount', () => {
  it('says how many of the limit are used', () => {
    expect(attachmentCount(7)).toBe(`7 of ${MAX_ATTACHMENTS} attachments`)
  })
})
