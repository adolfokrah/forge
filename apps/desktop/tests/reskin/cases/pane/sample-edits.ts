import type { ElectronApplication } from '@playwright/test'

/**
 * Edits a file of the e2e Sample Shop from main: saves a version first, changes the file,
 * and (with a title) saves that change as a version too, the way an AI reply does.
 */
export async function changeSampleFile(
  app: ElectronApplication,
  path: string,
  title?: string
): Promise<void> {
  await app.evaluate(
    async (_electron, { path, title }) => {
      const hook = (
        globalThis as unknown as { __forgeE2E: { saveVersion: (t: string) => Promise<boolean> } }
      ).__forgeE2E
      // evaluate's code can't import; Node hands out its built-in modules instead.
      const { readFile, writeFile } = process.getBuiltinModule('fs/promises')
      const { join } = process.getBuiltinModule('path')
      const file = join(process.env.FORGE_E2E_HOME ?? '', 'projects', 'sample-shop', path)
      await hook.saveVersion('Started the shop')
      const text = await readFile(file, 'utf-8')
      const lines = text.split('\n')
      lines.splice(Math.min(6, lines.length), 0, '// The heading is calmer now.', '')
      await writeFile(file, lines.join('\n'))
      if (title) await hook.saveVersion(title)
    },
    { path, title }
  )
}
