import { describe, expect, it, vi } from 'vitest'
import { mkdtemp, mkdir, writeFile, symlink } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
const { insideProject, fileTree, readProjectFile } = await import('./files')

async function project(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-files-'))
  await mkdir(join(dir, 'src'))
  await mkdir(join(dir, 'node_modules'))
  await mkdir(join(dir, '.pnpm-store/v3'), { recursive: true })
  await writeFile(join(dir, '.pnpm-store/v3/index'), 'store')
  await writeFile(join(dir, 'src/App.tsx'), 'export default 1')
  await writeFile(join(dir, 'package.json'), '{}')
  return dir
}

describe('project files', () => {
  it('lists files, folders first, without node_modules or the package store', async () => {
    const tree = await fileTree(await project())
    expect(tree.map((n) => n.name)).toEqual(['src', 'package.json'])
  })

  it('refuses paths that leave the project, including through symlinks', async () => {
    const dir = await project()
    await expect(insideProject(dir, '../../etc/passwd')).rejects.toThrow('outside the project')
    await symlink('/etc', join(dir, 'escape'))
    await expect(insideProject(dir, 'escape/hosts')).rejects.toThrow('outside the project')
    await expect(insideProject(dir, 'node_modules/x')).rejects.toThrow('managed by Forge')
    await expect(insideProject(dir, '.pnpm-store/v3/index')).rejects.toThrow('managed by Forge')
  })

  it('reads text files', async () => {
    expect(await readProjectFile(await project(), 'src/App.tsx')).toBe('export default 1')
  })
})
