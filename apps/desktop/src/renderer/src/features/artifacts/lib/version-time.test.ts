import { describe, expect, it } from 'vitest'
import { versionTime } from './version-time'

const now = new Date(2026, 11, 15, 13, 0).getTime()

describe('versionTime', () => {
  it('says Today and Yesterday with the time', () => {
    expect(versionTime(new Date(2026, 11, 15, 12, 58).getTime(), now)).toMatch(/^Today 12:58$/)
    expect(versionTime(new Date(2026, 11, 14, 9, 10).getTime(), now)).toMatch(/^Yesterday 09:10$/)
  })
  it('gives the date for older versions, and the year when it differs', () => {
    expect(versionTime(new Date(2026, 11, 2, 8, 5).getTime(), now)).toMatch(/2.*08:05$/)
    expect(versionTime(new Date(2025, 0, 2, 8, 5).getTime(), now)).toMatch(/2025/)
  })
})
