import { readFile, realpath, stat } from 'fs/promises'
import { basename, sep } from 'path'
import { writeProjectFile } from '../../files/safe-write'
import { MEDIA_DIR, mediaKind } from './files'

// Codex saves its own generated images in ~/.codex/generated_images, which its sandbox
// can't read (that folder also holds its keys). Forge copies each one into the media
// folder for it, where the chat picks it up like any other.

const MAX_BYTES = 50 * 1024 * 1024

/** Copies one of Codex's generated images into `.forge/generated`. */
export async function importCodexImage(projectDir: string, savedPath: string): Promise<void> {
  const real = await realpath(savedPath)
  const name = basename(real)
  if (!real.includes(`${sep}generated_images${sep}`) || mediaKind(name) !== 'image') return
  if ((await stat(real)).size > MAX_BYTES) return
  await writeProjectFile(projectDir, `${MEDIA_DIR}/${name}`, await readFile(real))
}
