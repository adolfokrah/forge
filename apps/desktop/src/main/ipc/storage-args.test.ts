import { describe, expect, it } from 'vitest'
import { Bucket, Key, Upload } from './storage-args'

describe('Storage section arguments', () => {
  it('accepts bucket names Forge creates and refuses others', () => {
    expect(Bucket.safeParse('my-bakery-files').success).toBe(true)
    expect(Bucket.safeParse('My Bucket').success).toBe(false)
    expect(Bucket.safeParse('../etc').success).toBe(false)
    expect(Bucket.safeParse('-x').success).toBe(false)
  })

  it('accepts ordinary file names, refuses empty, huge or control characters', () => {
    expect(Key.safeParse('uploads/public/cup photo (1).jpg').success).toBe(true)
    expect(Key.safeParse('').success).toBe(false)
    expect(Key.safeParse('a'.repeat(1025)).success).toBe(false)
    expect(Key.safeParse('bad\nname.txt').success).toBe(false)
  })

  it('limits uploads to 100 MB of bytes', () => {
    const ok = { name: 'a.png', type: 'image/png', data: new Uint8Array(10) }
    expect(Upload.safeParse(ok).success).toBe(true)
    expect(Upload.safeParse({ ...ok, data: 'not bytes' }).success).toBe(false)
    const big = { byteLength: 100 * 1024 * 1024 + 1 }
    expect(
      Upload.safeParse({ ...ok, data: Object.setPrototypeOf(big, Uint8Array.prototype) }).success
    ).toBe(false)
  })
})
