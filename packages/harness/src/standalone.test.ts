import { readdir, readFile } from 'fs/promises'
import { join } from 'path'
import { describe, expect, it } from 'vitest'

// The standard stands alone: a harness author reads this package, never Forge's code.
// Only relative imports, Node's own modules and vitest (in tests) are allowed.
const ALLOWED =
  /^(\.{1,2}\/|node:|child_process$|crypto$|http$|net$|readline$|fs$|fs\/promises$|os$|path$|vitest$)/

async function sources(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map((e) =>
      e.isDirectory()
        ? sources(join(dir, e.name))
        : e.name.endsWith('.ts')
          ? [join(dir, e.name)]
          : []
    )
  )
  return files.flat()
}

describe('@forge/harness', () => {
  it('imports nothing from Forge', async () => {
    const outside: string[] = []
    for (const file of await sources(__dirname)) {
      const text = await readFile(file, 'utf-8')
      for (const [, from] of text.matchAll(/^(?:import|export|\})[^\n]*?from '([^']+)'/gm))
        if (!ALLOWED.test(from)) outside.push(`${file}: ${from}`)
    }
    expect(outside).toEqual([])
  })
})
