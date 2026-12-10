import { mkdtemp, mkdir, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { snapshotChanges, snapshotRunInputs } from './run-snapshot'

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'forge-snap-'))
  await mkdir(join(dir, 'node_modules', 'react'), { recursive: true })
  await writeFile(join(dir, 'node_modules', 'react', 'index.js'), 'a')
  await writeFile(join(dir, 'package.json'), '{}')
})
afterEach(() => rm(dir, { recursive: true, force: true }))

describe('run snapshot', () => {
  it('sees a changed installed package', async () => {
    const before = await snapshotRunInputs(dir)
    await writeFile(join(dir, 'node_modules', 'react', 'index.js'), 'changed')
    expect(snapshotChanges(before, await snapshotRunInputs(dir))).toEqual([
      'node_modules/react/index.js'
    ])
  })

  it('ignores the caches the running dev server writes', async () => {
    const before = await snapshotRunInputs(dir)
    await mkdir(join(dir, 'node_modules', '.vite', 'deps'), { recursive: true })
    await writeFile(join(dir, 'node_modules', '.vite', 'deps', 'react.js'), 'x')
    await mkdir(join(dir, 'node_modules', '.vite-temp'), { recursive: true })
    await writeFile(join(dir, 'node_modules', '.vite-temp', 'vite.config.mjs'), 'x')
    expect(snapshotChanges(before, await snapshotRunInputs(dir))).toEqual([])
  })
})
