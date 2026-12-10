import { describe, expect, it } from 'vitest'
import { mkdtempSync, readFileSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import { CODEX_VERSION } from '../pins'

// scripts/codex-protocol.mjs: the check run before moving the Codex pin.
const script = join(__dirname, '../../../../../scripts/codex-protocol.mjs')
const { summarize, diff, pinnedVersion } = (await import(script)) as {
  summarize: (dir: string, version: string) => Summary
  diff: (a: Summary, b: Summary) => string[]
  pinnedVersion: () => string
}
interface Summary {
  version: string
  clientRequests: string[]
  types: Record<string, string>
}

function schemaDir(methods: string[], defs: Record<string, unknown>): string {
  const dir = mkdtempSync(join(tmpdir(), 'forge-schema-'))
  writeFileSync(
    join(dir, 'ClientRequest.json'),
    JSON.stringify({
      oneOf: methods.map((m) => ({ properties: { method: { enum: [m] } } })),
      definitions: defs
    })
  )
  return dir
}

describe('codex protocol drift', () => {
  it('reads the pinned version from pins.ts', () => {
    expect(pinnedVersion()).toBe(CODEX_VERSION)
  })

  it('has a saved snapshot for the pinned version', () => {
    const saved = JSON.parse(
      readFileSync(
        join(__dirname, `../../../../../scripts/codex-protocol/${CODEX_VERSION}.json`),
        'utf-8'
      )
    ) as Summary
    expect(saved.version).toBe(CODEX_VERSION)
    for (const m of [
      'initialize',
      'thread/start',
      'thread/resume',
      'turn/start',
      'turn/interrupt',
      'model/list'
    ])
      expect(saved.clientRequests).toContain(m)
  })

  it('lists added, removed and changed methods and types', () => {
    const a = summarize(
      schemaDir(['initialize', 'turn/start'], { X: { type: 'string' }, Y: {} }),
      '1'
    )
    const b = summarize(
      schemaDir(['initialize', 'turn/run'], { X: { type: 'number' }, Z: {} }),
      '2'
    )
    expect(diff(a, a)).toEqual([])
    const d = diff(a, b)
    expect(d).toContain('+ clientRequests: turn/run')
    expect(d).toContain('- clientRequests: turn/start')
    expect(d).toContain('~ type X')
    expect(d).toContain('- type Y')
    expect(d).toContain('+ type Z')
  })
})
