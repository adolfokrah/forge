import { readFileSync, realpathSync } from 'fs'
import { createRequire } from 'module'
import { dirname, join } from 'path'
import { describe, expect, it } from 'vitest'
import { applyBrandSwaps, BRAND_SWAPS, unappliedSwapFiles } from './brand-swaps'

const require = createRequire(import.meta.url)
const studioSrc = join(
  dirname(realpathSync(require.resolve('@hyperframes/studio/package.json'))),
  'src'
)

describe('brand swaps', () => {
  it.each(BRAND_SWAPS.map((s) => [s.file, s]))('finds its spot in %s', (_file, swap) => {
    const code = readFileSync(join(studioSrc, swap.file), 'utf-8')
    expect(code).toContain(swap.find)
    expect(applyBrandSwaps(join(studioSrc, swap.file), code)).toContain(swap.replace)
  })

  it('leaves other files alone', () => {
    expect(applyBrandSwaps('/x/components/Other.tsx', 'export function QuickShare(')).toBe(
      'export function QuickShare('
    )
  })

  it('names the swapped files a build never changed', () => {
    const all = new Set(BRAND_SWAPS.map((s) => s.file))
    expect(unappliedSwapFiles(all)).toEqual([])
    all.delete('components/StudioHeader.tsx')
    expect(unappliedSwapFiles(all)).toEqual(['components/StudioHeader.tsx'])
  })
})
