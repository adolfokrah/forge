import { writeProjectFile } from '../../files/safe-write'
import { MEDIA_DIR } from './files'

// An image an AI made inside its reply (an image model through OpenCode, say) arrives as
// data, not a file: Forge saves it in the media folder, where the chat picks it up.

const MAX_BYTES = 50 * 1024 * 1024
const EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif'
}

let count = 0

/** Saves one made image as `.forge/generated/made-<time>-<n>.<ext>`; false when it can't. */
export async function saveMadeImage(
  projectDir: string,
  data: string,
  mimeType: string
): Promise<boolean> {
  const ext = EXT[mimeType]
  if (!ext) return false
  const bytes = Buffer.from(data, 'base64')
  if (!bytes.length || bytes.length > MAX_BYTES) return false
  await writeProjectFile(projectDir, `${MEDIA_DIR}/made-${Date.now()}-${++count}.${ext}`, bytes)
  return true
}
