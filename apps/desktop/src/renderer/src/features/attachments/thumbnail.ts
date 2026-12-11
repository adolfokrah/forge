/**
 * A small preview (at most 160px) saved with the chat so history shows it after
 * a restart. The full file is kept in the project's attachments folder.
 */
export async function thumbnail(blob: Blob): Promise<string | null> {
  if (!blob.type.startsWith('image/')) return null
  try {
    const bitmap = await createImageBitmap(blob)
    const scale = Math.min(1, 160 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    return canvas.toDataURL('image/webp', 0.8)
  } catch {
    return null
  }
}
