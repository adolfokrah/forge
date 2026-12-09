// Dev only: macOS shows the name from the app bundle's Info.plist in the Dock and
// menu bar, so `pnpm dev` would say "Electron". Rename the local Electron.app to
// Forge and re-sign it ad hoc (editing Info.plist breaks the original signature).
// Packaged builds get their name and icon from Electron Forge instead.
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

if (process.platform !== 'darwin') process.exit(0)

const require = createRequire(import.meta.url)
const binary = require('electron') // path to .../Electron.app/Contents/MacOS/Electron
const app = join(dirname(binary), '..', '..')
const plist = join(app, 'Contents', 'Info.plist')

/** @returns {string | null} */
const read = function (key) {
  try {
    return execFileSync('plutil', ['-extract', key, 'raw', plist]).toString().trim()
  } catch {
    return null
  }
}

// Its own bundle id too: every Electron app shares com.github.Electron, so the
// Dock could show another app's cached name ("Electron") for it.
const WANT = {
  CFBundleName: 'Forge',
  CFBundleDisplayName: 'Forge',
  CFBundleIdentifier: 'com.forge.app.dev'
}
if (Object.entries(WANT).every(([k, v]) => read(k) === v)) process.exit(0)

for (const [key, value] of Object.entries(WANT)) {
  const exists = read(key) !== null
  execFileSync('plutil', [exists ? '-replace' : '-insert', key, '-string', value, plist])
}
execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'ignore' })
execFileSync(
  '/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister',
  ['-f', app]
)
console.log('dev-branding: local Electron.app now shows as Forge')
