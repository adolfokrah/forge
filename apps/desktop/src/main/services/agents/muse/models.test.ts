import { describe, expect, it } from 'vitest'
import { isMuseModel, museOptions } from './models'

describe('Muse models', () => {
  it('lists Muse Spark, usable once signed in', () => {
    const ready = museOptions({
      id: 'muse',
      installed: true,
      path: '/bin/muse',
      version: '1.5.1',
      loggedIn: true,
      account: null,
      plan: null
    })
    expect(ready.map((m) => m.id)).toEqual(['muse-spark-1.3', 'muse-spark-1.2'])
    expect(ready.every((m) => m.available && m.agent === 'muse')).toBe(true)
    expect(museOptions({ id: 'muse', installed: false })[0]).toMatchObject({ available: false })
  })

  it('owns muse model ids only', () => {
    expect(isMuseModel('muse-spark-1.3')).toBe(true)
    expect(isMuseModel('grok-4.6')).toBe(false)
  })
})
