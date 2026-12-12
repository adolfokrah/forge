// Plain constants shared by main and renderer. Values only, no logic.
import type { AttachmentMime } from './models'

export const ATTACHMENT_TYPES: readonly AttachmentMime[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf'
]
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024
export const MAX_ATTACHMENTS = 6

/** Starts the error when an upload to GitHub is stopped because a file holds a secret. */
export const SECRET_UPLOAD_BLOCKED = 'Forge stopped the upload:'
