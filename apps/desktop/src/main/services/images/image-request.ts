// Asking an OpenRouter image model for a picture (chat completions with image output),
// and reading the picture back. Pure, so it's easy to test; make-image.ts sends it.

/** The image model used when the person hasn't picked one. */
export const DEFAULT_IMAGE_MODEL = 'google/gemini-3.1-flash-image'

/** Whether an OpenRouter model id is an image model (it makes pictures). */
export function isImageModel(id: string): boolean {
  return /(^|[/-])(image|nano-banana)([-.\d]|$)/i.test(id) || /-image-\d/.test(id)
}

/** The request body: the prompt, and any reference pictures as data URLs. */
export function imageRequest(
  model: string,
  prompt: string,
  references: { mimeType: string; data: string }[]
): Record<string, unknown> {
  return {
    model,
    modalities: ['image', 'text'],
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          ...references.map((r) => ({
            type: 'image_url',
            image_url: { url: `data:${r.mimeType};base64,${r.data}` }
          }))
        ]
      }
    ]
  }
}

/** The first picture in the reply (type and bytes as base64), or why there's none. */
export function imageFromReply(
  reply: unknown
): { mimeType: string; data: string } | { error: string } {
  const r = reply as {
    error?: { message?: string }
    choices?: { message?: { content?: unknown; images?: { image_url?: { url?: string } }[] } }[]
  }
  if (r?.error) return { error: r.error.message ?? 'OpenRouter refused.' }
  const message = r?.choices?.[0]?.message
  const url = message?.images?.find((i) => i.image_url?.url)?.image_url?.url
  const m = url?.match(/^data:(image\/[\w.+-]+);base64,(.+)$/)
  if (m) return { mimeType: m[1], data: m[2] }
  const said = typeof message?.content === 'string' ? message.content.trim() : ''
  return {
    error: said
      ? `The model answered without a picture: ${said.slice(0, 200)}`
      : 'The model made no picture.'
  }
}
