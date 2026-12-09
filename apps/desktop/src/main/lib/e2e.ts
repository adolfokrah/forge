import { app } from 'electron'

// Forge's end-to-end tests (tests/e2e) launch the built app with FORGE_E2E=1 and
// FORGE_E2E_HOME=<a temp folder>. Forge then keeps everything in that folder instead of
// ~/Forge, reports a signed-in AI helper without running one, and opens with a sample
// project. A packaged app ignores both variables, so this can never change what people run.

/** The test's data folder, or null when this isn't an end-to-end test run. */
export function e2eHome(): string | null {
  if (process.env.FORGE_E2E !== '1') return null
  let packaged: boolean | undefined
  try {
    packaged = app?.isPackaged
  } catch {
    return null // a unit test's stand-in for Electron, with no app at all
  }
  if (packaged !== false) return null
  return process.env.FORGE_E2E_HOME || null
}
