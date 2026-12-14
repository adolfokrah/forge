import { describe, expect, it } from 'vitest'
import { run } from './process'

describe('running a program', () => {
  it('answers a prompt instead of waiting on stdin', async () => {
    const res = await run(
      process.execPath,
      [
        '-e',
        "process.stdin.once('data', (d) => { process.stdout.write('got:' + d.toString().trim()); process.exit(d.toString().trim() === 'y' ? 0 : 1) })"
      ],
      { input: 'y\n', timeoutMs: 5_000 }
    )
    expect(res.stdout).toBe('got:y')
    expect(res.code).toBe(0)
  })

  it('stops a program when the caller aborts it', async () => {
    const abort = new AbortController()
    const started = Date.now()
    const pending = run(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], {
      signal: abort.signal,
      timeoutMs: 30_000
    })
    setTimeout(() => abort.abort(), 50)
    const res = await pending
    expect(res.code).toBe(1)
    expect(Date.now() - started).toBeLessThan(5_000)
  })
})
