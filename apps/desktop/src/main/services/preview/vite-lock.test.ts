import { describe, expect, it } from 'vitest'
import { viteLockHolder } from './dev-server'

describe('a server Vite says already runs the project', () => {
  it('reads its address and process from Vite’s message, colours and all', () => {
    expect(
      viteLockHolder(
        '\u001b[31merror when starting dev server:\u001b[39m Error: Found another Vite dev process for this project at http://127.0.0.1:5173/ (PID 12204).'
      )
    ).toEqual({ url: 'http://localhost:5173/', port: 5173, pid: 12204 })
  })

  it('ignores every other line', () => {
    expect(viteLockHolder('VITE v8.4.4  ready in 1492 ms')).toBeNull()
    expect(viteLockHolder('Found another Vite build process for this project (PID 3).')).toBeNull()
  })
})

describe('the address a server prints', () => {
  it('finds a local address in any framework’s output, as localhost', async () => {
    const { localAddressIn } = await import('./dev-server')
    expect(localAddressIn('  ➜  Local:   http://localhost:5173/')).toBe('http://localhost:5173/')
    expect(localAddressIn('ready - started server on 0.0.0.0:3000, url: http://0.0.0.0:3000')).toBe(
      'http://localhost:3000/'
    )
    expect(localAddressIn('PHP 8.3 Development Server (http://127.0.0.1:8000) started')).toBe(
      'http://localhost:8000/'
    )
    expect(localAddressIn('  ➜  Network: http://192.168.1.4:5173/')).toBeNull()
  })
})
