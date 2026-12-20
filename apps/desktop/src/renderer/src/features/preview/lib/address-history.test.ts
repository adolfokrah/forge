import { describe, expect, it } from 'vitest'
import {
  HISTORY_LIMIT,
  bareAddress,
  isRecordable,
  suggestPages,
  withVisit,
  type HistoryEntry
} from './address-history'

const page = (url: string, title = '', visits = 1, at = 1): HistoryEntry => ({
  url,
  title,
  visits,
  at
})

describe('bareAddress', () => {
  it('drops the scheme and www, and lower-cases', () => {
    expect(bareAddress('https://www.ForgeAi.run/')).toBe('forgeai.run/')
  })
})

describe('isRecordable', () => {
  it('takes web pages only', () => {
    expect(isRecordable('https://forgeai.run/')).toBe(true)
    expect(isRecordable('about:blank')).toBe(false)
    expect(isRecordable('file:///tmp/a.html')).toBe(false)
  })
})

describe('withVisit', () => {
  it('moves a known page to the top and counts the visit', () => {
    const out = withVisit(
      [page('https://a.com/'), page('https://b.com/')],
      'https://b.com/',
      'B',
      9
    )
    expect(out.map((e) => e.url)).toEqual(['https://b.com/', 'https://a.com/'])
    expect(out[0]).toMatchObject({ visits: 2, title: 'B', at: 9 })
  })

  it('keeps the old title when the new one is only an address', () => {
    const out = withVisit([page('https://a.com/', 'Home')], 'https://a.com/', 'https://a.com/', 2)
    expect(out[0].title).toBe('Home')
  })

  it('keeps only the newest pages', () => {
    const many = Array.from({ length: HISTORY_LIMIT }, (_, i) => page(`https://s${i}.com/`))
    expect(withVisit(many, 'https://new.com/', 'New', 5)).toHaveLength(HISTORY_LIMIT)
  })
})

describe('suggestPages', () => {
  const history = [
    page('https://www.forgeai.run/', 'ForgeAi: vibe code apps', 3, 5),
    page('https://docs.example.com/forge', 'Docs', 1, 9),
    page('https://news.com/', 'Forge launches today', 1, 8)
  ]

  it('offers nothing for an empty field', () => {
    expect(suggestPages(history, '  ')).toEqual([])
  })

  it('puts addresses that start with the text first, then the title matches', () => {
    expect(suggestPages(history, 'https://www.forgeai.').map((e) => e.url)).toEqual([
      'https://www.forgeai.run/'
    ])
    expect(suggestPages(history, 'forge').map((e) => e.url)).toEqual([
      'https://www.forgeai.run/',
      'https://docs.example.com/forge',
      'https://news.com/'
    ])
  })

  it('does not offer the address that was typed in full', () => {
    expect(suggestPages(history, 'forgeai.run/')).toEqual([])
  })

  it('stops at the limit', () => {
    expect(suggestPages(history, 'forge', 2)).toHaveLength(2)
  })
})
