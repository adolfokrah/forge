import { afterEach, describe, expect, it, vi } from 'vitest'

const electron = vi.hoisted(() => ({ app: { isPackaged: false } }))
vi.mock('electron', () => electron)

import { e2eHome } from './e2e'

describe('e2eHome', () => {
  afterEach(() => {
    electron.app.isPackaged = false
    delete process.env.FORGE_E2E
    delete process.env.FORGE_E2E_HOME
  })

  it('is on only with both variables in an unpackaged app', () => {
    process.env.FORGE_E2E = '1'
    process.env.FORGE_E2E_HOME = '/tmp/forge-e2e-x'
    expect(e2eHome()).toBe('/tmp/forge-e2e-x')
  })

  it('is always off in a packaged app', () => {
    electron.app.isPackaged = true
    process.env.FORGE_E2E = '1'
    process.env.FORGE_E2E_HOME = '/tmp/forge-e2e-x'
    expect(e2eHome()).toBeNull()
  })

  it('is off without the switch or without a folder', () => {
    process.env.FORGE_E2E_HOME = '/tmp/forge-e2e-x'
    expect(e2eHome()).toBeNull()
    process.env.FORGE_E2E = '1'
    delete process.env.FORGE_E2E_HOME
    expect(e2eHome()).toBeNull()
  })
})
