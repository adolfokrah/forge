import { spawn } from 'child_process'
import { mkdtemp, readFile, symlink, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { projectPath, runFileTool } from './tools'

const project = async (): Promise<string> => {
  const cwd = await mkdtemp(join(tmpdir(), 'sdk-tools-'))
  await writeFile(join(cwd, 'index.html'), '<h1>Hi</h1>\n<h1>Hi</h1>\n<p>Bye</p>\n')
  return cwd
}
const ctx = (cwd: string): Parameters<typeof runFileTool>[2] => ({
  cwd,
  host: { spawn: (c, a, o) => spawn(c, a, o), dataDir: cwd },
  env: process.env,
  signal: new AbortController().signal
})

describe('the SDK kit’s tools', () => {
  it('keep every path inside the project', async () => {
    const cwd = await project()
    expect(projectPath(cwd, 'a/b.txt')).toBe(join(cwd, 'a/b.txt'))
    expect(() => projectPath(cwd, '../outside.txt')).toThrow(/inside the project/)
    expect(() => projectPath(cwd, '/etc/passwd')).toThrow(/inside the project/)
  })

  it('refuse a symlink that leads outside the project', async () => {
    const cwd = await project()
    const outside = await mkdtemp(join(tmpdir(), 'sdk-outside-'))
    await writeFile(join(outside, 'secret.txt'), 'secret')
    await symlink(outside, join(cwd, 'link'))
    await expect(runFileTool('read_file', { path: 'link/secret.txt' }, ctx(cwd))).rejects.toThrow(
      /inside the project/
    )
  })

  it('edit only text that appears exactly once', async () => {
    const cwd = await project()
    await expect(
      runFileTool('edit_file', { path: 'index.html', old: '<h1>Hi</h1>', new: 'x' }, ctx(cwd))
    ).rejects.toThrow(/more than once/)
    await runFileTool('edit_file', { path: 'index.html', old: 'Bye', new: 'Later' }, ctx(cwd))
    expect(await readFile(join(cwd, 'index.html'), 'utf-8')).toContain('<p>Later</p>')
  })

  it('write new files in new folders, and run commands in the project', async () => {
    const cwd = await project()
    await runFileTool('write_file', { path: 'src/app.js', content: 'ok' }, ctx(cwd))
    expect(await readFile(join(cwd, 'src/app.js'), 'utf-8')).toBe('ok')
    const listed = await runFileTool('list_files', {}, ctx(cwd))
    expect(listed.output.split('\n')).toEqual(['index.html', 'src/'])
    if (process.platform !== 'win32') {
      const ran = await runFileTool('run_command', { command: 'ls src' }, ctx(cwd))
      expect(ran).toEqual({ ok: true, output: 'app.js\n' })
    }
  })
})
