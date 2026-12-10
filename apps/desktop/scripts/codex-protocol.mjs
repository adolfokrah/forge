#!/usr/bin/env node
// Codex protocol check, run before moving the Codex pin (src/main/services/agents/pins.ts).
//
//   pnpm --filter forge codex:drift            compare the pinned Codex with the saved snapshot
//   pnpm --filter forge codex:drift --write    save the pinned Codex's snapshot (after reading the diff)
//
// It asks the pinned Codex for its app-server protocol (`codex app-server
// generate-json-schema`) and lists every method and type that appeared, disappeared or
// changed since scripts/codex-protocol/<version>.json. Any difference exits 1: read it,
// check codex/run.ts and app-server.ts against it, then save with --write.
//
// Codex comes from CODEX_BIN, or from Forge's own copy (~/Forge/runtime/agents); set it
// up first by opening Forge, or point CODEX_BIN at the pinned version's binary.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const SNAPSHOTS = join(here, 'codex-protocol')

export function pinnedVersion() {
  const pins = readFileSync(join(here, '../src/main/services/agents/pins.ts'), 'utf-8')
  const v = pins.match(/CODEX_VERSION = '([^']+)'/)?.[1]
  if (!v) throw new Error('No CODEX_VERSION in pins.ts')
  return v
}

function findCodex(version) {
  if (process.env.CODEX_BIN) return process.env.CODEX_BIN
  const vendor = join(homedir(), 'Forge/runtime/agents', `codex-${version}`, 'package/vendor')
  for (const target of existsSync(vendor) ? readdirSync(vendor) : []) {
    const bin = join(vendor, target, 'bin', process.platform === 'win32' ? 'codex.exe' : 'codex')
    if (existsSync(bin)) return bin
  }
  throw new Error(`Codex ${version} isn't set up. Open Forge once, or set CODEX_BIN.`)
}

/** Stable JSON: keys sorted, so a hash only changes when the content does. */
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object')
    return `{${Object.keys(value)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`)
      .join(',')}}`
  return JSON.stringify(value)
}

const hash = (v) => createHash('sha256').update(canonical(v)).digest('hex').slice(0, 16)

function methods(schema) {
  return (schema?.oneOf ?? []).flatMap((o) => o?.properties?.method?.enum ?? []).sort()
}

/** A protocol summary: method names, plus one hash per type so changes show up by name. */
export function summarize(dir, version) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
  const read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf-8'))
  const types = {}
  for (const f of files) {
    const schema = read(f)
    for (const [name, def] of Object.entries(schema.definitions ?? {})) types[name] = hash(def)
    types[f.replace(/\.json$/, '')] = hash(schema)
  }
  const pick = (name) => (files.includes(`${name}.json`) ? methods(read(`${name}.json`)) : [])
  return {
    version,
    clientRequests: pick('ClientRequest'),
    clientNotifications: pick('ClientNotification'),
    serverRequests: pick('ServerRequest'),
    serverNotifications: pick('ServerNotification'),
    types: Object.fromEntries(Object.entries(types).sort(([a], [b]) => a.localeCompare(b)))
  }
}

/** Every difference between two summaries, as readable lines. Empty when they match. */
export function diff(before, after) {
  const out = []
  for (const key of [
    'clientRequests',
    'clientNotifications',
    'serverRequests',
    'serverNotifications'
  ]) {
    const a = new Set(before[key])
    const b = new Set(after[key])
    for (const m of b) if (!a.has(m)) out.push(`+ ${key}: ${m}`)
    for (const m of a) if (!b.has(m)) out.push(`- ${key}: ${m}`)
  }
  for (const name of new Set([...Object.keys(before.types), ...Object.keys(after.types)])) {
    const [x, y] = [before.types[name], after.types[name]]
    if (x === y) continue
    out.push(
      x === undefined ? `+ type ${name}` : y === undefined ? `- type ${name}` : `~ type ${name}`
    )
  }
  return out
}

function snapshot(bin, version) {
  const scratch = mkdtempSync(join(tmpdir(), 'forge-codex-'))
  try {
    const out = join(scratch, 'schema')
    execFileSync(bin, ['app-server', 'generate-json-schema', '--out', out], {
      env: { ...process.env, CODEX_HOME: join(scratch, 'home') },
      stdio: 'ignore'
    })
    return summarize(out, version)
  } finally {
    rmSync(scratch, { recursive: true, force: true })
  }
}

function main() {
  const version = pinnedVersion()
  const current = snapshot(findCodex(version), version)
  const saved = readdirSync(SNAPSHOTS).filter((f) => f.endsWith('.json'))
  const previous = saved.length
    ? JSON.parse(readFileSync(join(SNAPSHOTS, saved.sort().at(-1)), 'utf-8'))
    : null
  const changes = previous ? diff(previous, current) : ['(no saved snapshot yet)']
  if (process.argv.includes('--write')) {
    for (const f of saved) rmSync(join(SNAPSHOTS, f))
    writeFileSync(join(SNAPSHOTS, `${version}.json`), JSON.stringify(current, null, 1) + '\n')
    console.log(`Saved the Codex ${version} protocol snapshot (${changes.length} changes).`)
    return
  }
  if (!changes.length) {
    console.log(`Codex ${version}: protocol matches ${previous.version}.`)
    return
  }
  console.log(`Codex ${previous?.version ?? '?'} -> ${version}: ${changes.length} changes`)
  for (const line of changes) console.log(line)
  process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main()
