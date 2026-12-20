import { describe, expect, it } from 'vitest'
import { isLocalHost } from './local-host'

describe('isLocalHost', () => {
  it("accepts this computer's address on the server's port", () => {
    expect(isLocalHost('127.0.0.1:5123', 5123)).toBe(true)
    expect(isLocalHost('localhost:5123', 5123)).toBe(true)
  })

  it('refuses rebound names, other ports and a missing Host', () => {
    expect(isLocalHost('evil.example:5123', 5123)).toBe(false)
    expect(isLocalHost('127.0.0.1:5124', 5123)).toBe(false)
    expect(isLocalHost('127.0.0.1', 5123)).toBe(false)
    expect(isLocalHost(undefined, 5123)).toBe(false)
  })
})
