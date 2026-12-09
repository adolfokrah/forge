import { realpath } from 'fs/promises'
import { join, relative, resolve, sep } from 'path'
import { removeFromProject } from '../files/safe-write'
import { randomUUID } from 'crypto'
import type { AttachmentInput } from '@shared/models'
import { getDb } from '../../lib/db'
import type { SavedAttachment } from '../attachments/save'

/**
 * Records what was attached to a chat. The files stay in the project's
 * .forge/attachments folder; the row keeps the name, type, link and path.
 */
export function recordAttachments(
  chatId: string,
  inputs: AttachmentInput[],
  saved: SavedAttachment[]
): void {
  const insert = getDb().prepare(
    `INSERT INTO attachments (id, chat_id, kind, name, mime, url, path, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
  const now = new Date().toISOString()
  inputs.forEach((input, i) => {
    const out = saved[i]
    if (input.kind === 'element' && out?.kind === 'element')
      insert.run(
        randomUUID(),
        chatId,
        'file',
        `Selected ${input.tag}`,
        'image/png',
        null,
        out.path,
        now
      )
    else if (input.kind === 'file' && out?.kind === 'file')
      insert.run(randomUUID(), chatId, 'file', input.name, input.mime, null, out.path, now)
    else if (input.kind === 'figma' && out?.kind === 'figma') {
      insert.run(randomUUID(), chatId, 'file', `${input.name}.fig`, null, null, out.file, now)
      insert.run(randomUUID(), chatId, 'file', `${input.name} (design)`, null, null, out.dir, now)
    } else if (input.kind === 'link' && out?.kind === 'link')
      insert.run(randomUUID(), chatId, 'link', null, null, input.url, out.screenshot, now)
  })
}

export function attachmentPaths(chatId: string): string[] {
  const rows = getDb()
    .prepare('SELECT path FROM attachments WHERE chat_id = ? AND path IS NOT NULL')
    .all(chatId) as { path: string }[]
  return rows.map((r) => r.path)
}

/** Deletes a chat's files from the folder. Rows go with the chat (ON DELETE CASCADE). */
export async function removeAttachmentFiles(projectDir: string, chatId: string): Promise<void> {
  const root = await realpath(projectDir)
  const folder = join(root, '.forge', 'attachments') + sep
  for (const rel of attachmentPaths(chatId)) {
    const abs = resolve(root, rel)
    // Paths come from our own rows, but never delete anything outside the attachments
    // folder, or through a link the AI may have put in its place.
    if (abs.startsWith(folder))
      await removeFromProject(root, relative(root, abs)).catch(() => undefined)
  }
}
