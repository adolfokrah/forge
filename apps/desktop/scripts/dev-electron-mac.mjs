#!/usr/bin/env node
// Dev only, macOS: starts the dev Electron app as its own app (through `open`) instead of
// as a child of whatever started `pnpm dev`. macOS asks for the microphone on behalf of
// the app that launched a process, so a dev app started from Forge or a terminal could
// never get the microphone prompt; started this way it asks for itself.
// electron-vite runs this in place of Electron (ELECTRON_EXEC_PATH, see electron.vite.config.ts).
import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const require = createRequire(import.meta.url)
const app = join(dirname(require('electron')), '..', '..')
const marker = `--forge-dev-launch=${process.pid}`
const logs = mkdtempSync(join(tmpdir(), 'forge-dev-'))
const out = join(logs, 'out.log')
const err = join(logs, 'err.log')

// `open` starts the app with a bare environment: pass on what the dev build relies on.
const env = Object.entries(process.env)
  .filter(([k]) => /^(ELECTRON_|VITE_|NODE_ENV|FORGE_|REMOTE_DEBUGGING)/.test(k))
  .filter(([k]) => k !== 'ELECTRON_EXEC_PATH' && k !== 'ELECTRON_RUN_AS_NODE')
  .flatMap(([k, v]) => ['--env', `${k}=${v}`])

// The entry ('.') is relative to this folder; the app starts elsewhere.
const args = process.argv.slice(2).map((a, i) => (i === 0 && !a.startsWith('-') ? resolve(a) : a))

const opened = spawn(
  'open',
  ['-n', '-W', '-a', app, '--stdout', out, '--stderr', err, ...env, '--args', ...args, marker],
  { stdio: 'inherit' }
)
// Its output, as if it were a child.
const tails = [
  spawn('tail', ['-F', '-q', out], { stdio: ['ignore', 'inherit', 'ignore'] }),
  spawn('tail', ['-F', '-q', err], { stdio: ['ignore', process.stderr, 'ignore'] })
]

const stopApp = () => spawnSync('pkill', ['-TERM', '-f', marker])
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGUSR2'])
  process.on(signal, () => {
    stopApp()
    tails.forEach((t) => t.kill())
    process.exit(0)
  })
opened.on('exit', (code) => {
  tails.forEach((t) => t.kill())
  process.exit(code ?? 0)
})
