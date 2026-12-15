// Builds the Forge Motion editor (motion-editor/) into resources/motion-editor. `--if-missing`
// skips the build when it is already there for this version of the editor's source, so
// `pnpm dev` stays fast; packaging always rebuilds.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const require = createRequire(import.meta.url)
const root = join(import.meta.dirname, '..')
const out = join(root, 'resources', 'motion-editor')
const stamp = join(out, '.source-version')
const version = require('@hyperframes/studio/package.json').version

const current = existsSync(stamp) ? readFileSync(stamp, 'utf-8').trim() : null
if (process.argv.includes('--if-missing') && current === version) process.exit(0)

execFileSync('pnpm', ['exec', 'vite', 'build', '--config', 'motion-editor/vite.config.ts'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32'
})
writeFileSync(stamp, version + '\n')
