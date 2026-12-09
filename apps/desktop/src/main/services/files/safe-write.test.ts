import { describe, expect, it } from 'vitest'
import { mkdir, mkdtemp, readFile, readdir, symlink, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { deleteSkill, readEnv, saveSkill, writeEnv, writeNotes } from '../settings/project-settings'
import { ensureIgnored } from '../projects/gitignore'

/** A project whose managed files are links to files outside it, as a cloned repo can have. */
async function linked(): Promise<{ proj: string; outside: string }> {
  const root = await mkdtemp(join(tmpdir(), 'forge-links-'))
  const outside = join(root, 'outside')
  const proj = join(root, 'proj')
  await mkdir(join(outside, 'home-skills', 'keepme'), { recursive: true })
  await mkdir(join(proj, '.claude'), { recursive: true })
  for (const f of ['env', 'notes', 'claude', 'gitignore'])
    await writeFile(join(outside, `${f}.txt`), 'ORIGINAL')
  await writeFile(join(outside, 'home-skills', 'keepme', 'SKILL.md'), 'ORIGINAL')
  await symlink(join(outside, 'env.txt'), join(proj, '.env.local'))
  await symlink(join(outside, 'notes.txt'), join(proj, 'AGENTS.md'))
  await symlink(join(outside, 'claude.txt'), join(proj, 'CLAUDE.md'))
  await symlink(join(outside, 'gitignore.txt'), join(proj, '.gitignore'))
  await symlink(join(outside, 'home-skills'), join(proj, '.claude', 'skills'))
  return { proj, outside }
}

describe('Forge never writes, deletes or reads its files through links', () => {
  it('refuses every managed write and leaves the outside files alone', async () => {
    const { proj, outside } = await linked()
    await expect(writeEnv(proj, [{ key: 'API_KEY', value: 'x' }])).rejects.toThrow(/link/)
    await expect(writeNotes(proj, 'notes')).rejects.toThrow(/link/)
    await expect(ensureIgnored(proj, '.env*')).rejects.toThrow(/link/)
    await expect(
      saveSkill(proj, { slug: 'demo', name: 'demo', description: '', body: 'x' })
    ).rejects.toThrow(/link/)
    await expect(deleteSkill(proj, 'keepme')).rejects.toThrow(/link/)
    for (const f of ['env', 'notes', 'claude', 'gitignore'])
      expect(await readFile(join(outside, `${f}.txt`), 'utf-8')).toBe('ORIGINAL')
    expect(await readdir(join(outside, 'home-skills'))).toEqual(['keepme'])
  })

  it('treats a linked .env.local as empty instead of reading the file it points to', async () => {
    const { proj } = await linked()
    expect(await readEnv(proj)).toEqual([])
  })

  it('still writes ordinary project files', async () => {
    const proj = await mkdtemp(join(tmpdir(), 'forge-plain-'))
    await writeEnv(proj, [{ key: 'API_KEY', value: 'x' }])
    expect(await readEnv(proj)).toEqual([{ key: 'API_KEY', value: 'x' }])
    expect(await readFile(join(proj, '.gitignore'), 'utf-8')).toContain('.env*')
    await saveSkill(proj, { slug: 'demo', name: 'demo', description: 'd', body: 'b' })
    await writeNotes(proj, 'hi')
    expect(await readFile(join(proj, 'CLAUDE.md'), 'utf-8')).toContain('@AGENTS.md')
    await deleteSkill(proj, 'demo')
  })
})
