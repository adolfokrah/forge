import type { AttachmentMime, PickedElement } from '@shared/models'

/** Something attached to a message box before it's sent. */
export type Draft =
  | {
      id: string
      kind: 'file'
      name: string
      mime: AttachmentMime
      data: Uint8Array
      preview: string | null
    }
  | { id: string; kind: 'link'; url: string; figma: boolean }
  | ({ id: string; kind: 'element'; preview: string | null } & PickedElement)
  | {
      id: string
      kind: 'figma'
      path: string
      name: string
      screens: { id: string; name: string }[]
      preview: string | null
    }

/** Which part of the "+" menu is open. */
export type AttachMenu = null | 'menu' | 'link' | 'figma'
