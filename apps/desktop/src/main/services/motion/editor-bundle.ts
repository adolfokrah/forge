import { cp, readFile, rm } from 'fs/promises'
import { join } from 'path'
import { FORGE_MOTION_EDITOR, MOTION_EDITOR_DIR } from './paths'

// The video tool's preview server serves its own editor page from its package. Forge puts
// its own editor there (built from the same source with Forge's look and no other brand,
// see motion-editor/), so the server serves Forge's page with every route it needs.
// The tool's timeline icons (icons/) are kept: Forge's build doesn't carry them.

const read = (p: string): Promise<string | null> => readFile(p, 'utf-8').catch(() => null)

/** Puts Forge's editor in place when the tool's copy isn't it yet (new install or new Forge). */
export async function applyEditorBundle(): Promise<void> {
  const ours = await read(join(FORGE_MOTION_EDITOR, 'index.html'))
  // Never fall back to the tool's own page: it shows another brand.
  if (!ours) throw new Error("This copy of Forge is missing Forge Motion's editor.")
  if ((await read(join(MOTION_EDITOR_DIR, 'index.html'))) === ours) return
  for (const name of ['assets', 'index.html', 'favicon.svg', 'NOTICE.txt'])
    await rm(join(MOTION_EDITOR_DIR, name), { recursive: true, force: true })
  await cp(FORGE_MOTION_EDITOR, MOTION_EDITOR_DIR, {
    recursive: true,
    filter: (src) => !src.endsWith('.source-version')
  })
}
