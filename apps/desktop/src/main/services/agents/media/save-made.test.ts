import { mkdtemp, readdir, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { saveMadeImage } from './save-made'

describe('an image made inside a reply', () => {
  it('is saved in the media folder, and only as an image', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'made-'))
    const png = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64')
    expect(await saveMadeImage(dir, png, 'image/png')).toBe(true)
    expect(await saveMadeImage(dir, png, 'text/html')).toBe(false)
    const files = await readdir(join(dir, '.forge', 'generated'))
    expect(files).toHaveLength(1)
    expect(files[0]).toMatch(/^made-\d+-\d+\.png$/)
    expect((await readFile(join(dir, '.forge', 'generated', files[0]))).toString('hex')).toBe(
      '89504e470d0a1a0a'
    )
  })
})
