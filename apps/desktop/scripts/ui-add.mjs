// Adds shadcn/ui components: `pnpm ui:add dialog dropdown-menu`.
// The shadcn CLI reads our `@renderer/lib/cn` alias as an npm package named `cn`
// (it installs it and imports from "cn"), and appends its default colours to app.css.
// This runs the CLI, then points the new files back at our cn, puts app.css back,
// drops that package and formats what was added.
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const names = process.argv.slice(2)
if (names.length === 0) {
  console.error('Usage: pnpm ui:add <component> [...]')
  process.exit(1)
}

const ui = 'src/renderer/src/components/ui'
// The CLI also appends its own default colours to the CSS; ours are in theme.css.
const css = 'src/renderer/src/assets/app.css'
const cssBefore = readFileSync(css, 'utf8')
const before = new Map(readdirSync(ui).map((f) => [f, statSync(join(ui, f)).mtimeMs]))
const run = (cmd) => execSync(cmd, { stdio: 'inherit' })

// Existing files are kept: every "overwrite?" question gets "n".
run(`yes n | npx -y shadcn@latest add ${names.join(' ')} --yes`)

const touched = readdirSync(ui).filter((f) => before.get(f) !== statSync(join(ui, f)).mtimeMs)
for (const file of touched) {
  const path = join(ui, file)
  const text = readFileSync(path, 'utf8').replace(/from ["']cn["']/g, "from '@renderer/lib/cn'")
  writeFileSync(path, text)
}

if (readFileSync(css, 'utf8') !== cssBefore) {
  writeFileSync(css, cssBefore)
  console.log('Kept app.css as it was (the CLI had added its default colours).')
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
if (pkg.dependencies?.cn) run('pnpm remove cn')
if (touched.length) run(`npx prettier --write ${touched.map((f) => join(ui, f)).join(' ')}`)
console.log(touched.length ? `Added or updated: ${touched.join(', ')}` : 'Nothing changed.')
