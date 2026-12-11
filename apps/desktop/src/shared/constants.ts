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
/** The live preview's iframe name: main lets only this frame leave for other websites. */
export const PREVIEW_FRAME_NAME = 'forge-preview'
