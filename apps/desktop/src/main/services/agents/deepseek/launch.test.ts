import { mkdtemp, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { runPatch } from './launch'

describe('the DeepSeek profile patch', () => {
  it('bills the account and adds the skill roots', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-patch-'))
    const file = await runPatch(['/a/skills', '/b/skills'], dir)
    const text = await readFile(file, 'utf-8')
    expect(text).toContain('provider: deepseek-account')
    expect(text).toContain('customSkillDirs:')
    expect(text).toContain('"/a/skills"')
    expect(text).toContain('"/b/skills"')
  })

  it('uses one file per set of roots', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-patch-'))
    const a = await runPatch(['/a'], dir)
    const b = await runPatch(['/a'], dir)
    const c = await runPatch(['/b'], dir)
    expect(a).toBe(b)
    expect(a).not.toBe(c)
  })

  it('leaves the skill row out when there are none', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-patch-'))
    const text = await readFile(await runPatch([], dir), 'utf-8')
    expect(text).toContain('provider: deepseek-account')
    expect(text).not.toContain('customSkillDirs')
  })
})
