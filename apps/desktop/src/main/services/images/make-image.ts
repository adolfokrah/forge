import { readFile } from 'fs/promises'
import { extname } from 'path'
import { projectPath, writeProjectFile } from '../files/safe-write'
import { MEDIA_DIR } from '../agents/media/files'
import { DEFAULT_IMAGE_MODEL, imageFromReply, imageRequest } from './image-request'

// Makes a picture with an OpenRouter image model and saves it in the project, where the
// chat shows it. Reference pictures (a screenshot to match, a logo) go with the prompt.

const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
}
const EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp'
}
const MAX_REFERENCES = 4

/** A short file name from the prompt: "a-red-apple-on-a-table". */
export function nameFor(prompt: string): string {
  const slug = prompt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .split('-')
    .slice(0, 6)
    .join('-')
  return slug || 'image'
}

export interface MakeImage {
  projectDir: string
  prompt: string
  /** Project-relative pictures to match or use. */
  references: string[]
  /** Where to save it, project-relative; by default the media folder. */
  path?: string
  model?: string | null
  key: string
  fetchImpl?: typeof fetch
}

/** Makes the picture and saves it; resolves to where it went (project-relative). */
export async function makeImage(o: MakeImage): Promise<string> {
  const refs = await Promise.all(
    o.references.slice(0, MAX_REFERENCES).map(async (rel) => {
      const mimeType = TYPES[extname(rel).toLowerCase()]
      if (!mimeType) throw new Error(`${rel} isn't a picture Forge can send.`)
      const data = (await readFile(await projectPath(o.projectDir, rel))).toString('base64')
      return { mimeType, data }
    })
  )
  const res = await (o.fetchImpl ?? fetch)('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${o.key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://forge-app.site',
      'X-Title': 'Forge'
    },
    body: JSON.stringify(imageRequest(o.model || DEFAULT_IMAGE_MODEL, o.prompt, refs))
  })
  const reply = await res
    .json()
    .catch(() => ({ error: { message: `OpenRouter answered ${res.status}.` } }))
  const image = imageFromReply(reply)
  if ('error' in image) throw new Error(image.error)
  const ext = EXT[image.mimeType] ?? 'png'
  // The name says what the file is: a JPEG the model made is never saved as ".png".
  const asked = o.path?.trim()
  const path = asked
    ? asked.replace(/\.(png|jpe?g|webp|gif)$/i, '') + `.${ext}`
    : `${MEDIA_DIR}/${nameFor(o.prompt)}-${Date.now().toString(36)}.${ext}`
  await writeProjectFile(o.projectDir, path, Buffer.from(image.data, 'base64'))
  return path
}
