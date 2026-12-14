import { chmod, mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { mergePath, which } from '../shell-env'
import { shq } from '../terminal-login'

// Google's OAuth page uses the account already open in the browser. After signing out
// and back in as someone else, the browser must ask which account to use, or it simply
// signs the previous account back in. The CLI always opens Google's auth URL with
// `prompt=consent`; Forge adds `select_account` by wrapping the command it uses to open
// the browser.

const GOOGLE_AUTH = 'https://accounts.google.com/o/oauth2/'

/** The shell script that rewrites the sign-in URL, then opens it with the real opener. */
export function openerScript(real: string): string {
  return [
    '#!/bin/sh',
    '# Forge: ask which Google account to use instead of the browser’s current one.',
    'url=$1',
    'shift',
    'case "$url" in',
    `  ${GOOGLE_AUTH}*)`,
    '    case "$url" in',
    '      *select_account*) ;;',
    `      *prompt=*) url=$(printf '%s' "$url" | sed 's/\\([?&]prompt=\\)\\([^&]*\\)/\\1\\2%20select_account/') ;;`,
    '      *) url="$url&prompt=select_account" ;;',
    '    esac',
    '    ;;',
    'esac',
    `exec ${shq(real)} "$url" "$@"`,
    ''
  ].join('\n')
}

/** Commands agy may use to open the browser, by platform. */
const OPENERS: Partial<Record<NodeJS.Platform, string[]>> = {
  darwin: ['open'],
  // The CLI can try any of these when opening a browser on Linux.
  linux: ['open', 'xdg-open', 'sensible-browser', 'x-www-browser', 'www-browser']
}

/**
 * A PATH for the sign-in process whose browser opener asks Google which account to use.
 * The caller must call `cleanup` when the sign-in ends. Returns null when no opener can
 * be found (or on platforms without a browser opener in PATH).
 */
export async function accountPickerEnv(
  env: NodeJS.ProcessEnv,
  platform: NodeJS.Platform = process.platform,
  find: (name: string, env: NodeJS.ProcessEnv) => Promise<string | null> = which
): Promise<{ env: NodeJS.ProcessEnv; cleanup: () => Promise<void> } | null> {
  const names = OPENERS[platform]
  if (!names) return null
  const openers: [string, string][] = []
  for (const name of names) {
    const path = await find(name, env)
    if (path) openers.push([name, path])
  }
  if (!openers.length) return null

  const dir = await mkdtemp(join(tmpdir(), 'forge-google-account-'))
  try {
    for (const [name, path] of openers) {
      const file = join(dir, name)
      await writeFile(file, openerScript(path), { mode: 0o700 })
      await chmod(file, 0o700)
    }
  } catch (e) {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined)
    throw e
  }
  return {
    env: { ...env, PATH: mergePath(dir, env.PATH) },
    cleanup: () =>
      rm(dir, { recursive: true, force: true }).then(
        () => undefined,
        () => undefined
      )
  }
}
