import { mkdir, mkdtemp, readFile, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { OWNER_FILE, ownAppData } from './project-app-data'

async function setup(pkg: object): Promise<{ dir: string; support: string }> {
  const root = await mkdtemp(join(tmpdir(), 'forge-appdata-'))
  const dir = join(root, 'project')
  const support = join(root, 'Application Support')
  await mkdir(dir)
  await mkdir(support)
  await writeFile(join(dir, 'package.json'), JSON.stringify(pkg))
  return { dir, support }
}

describe('ownAppData', () => {
  it("makes a new folder for an Electron app and marks it as the project's", async () => {
    const { dir, support } = await setup({ name: 'shop', devDependencies: { electron: '1' } })
    const got = await ownAppData('p1', dir, support)
    expect(got).toEqual([join(support, 'shop'), join(support, 'Electron')])
    expect(await readFile(join(support, 'shop', OWNER_FILE), 'utf-8')).toBe('p1')
    expect(await ownAppData('p1', dir, support)).toEqual(got)
  })

  it("never opens another app's folder or another project's", async () => {
    const { dir, support } = await setup({ name: 'Google', devDependencies: { electron: '1' } })
    await mkdir(join(support, 'Google'))
    await mkdir(join(support, 'Electron'))
    await writeFile(join(support, 'Electron', OWNER_FILE), 'p2')
    expect(await ownAppData('p1', dir, support)).toEqual([])
  })

  it('makes nothing for a project that is not an Electron app, or names that escape', async () => {
    const web = await setup({ name: 'site' })
    expect(await ownAppData('p1', web.dir, web.support)).toEqual([])
    const bad = await setup({ name: '../x', productName: '..', dependencies: { electron: '1' } })
    expect(await ownAppData('p1', bad.dir, bad.support)).toEqual([join(bad.support, 'Electron')])
  })
})
